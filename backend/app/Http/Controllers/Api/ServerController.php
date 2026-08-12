<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionServerJob;
use App\Mail\PaymentPendingMail;
use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Server;
use App\Services\Payment\PaymentGatewayFactory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ServerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $servers = $request->user()
            ->servers()
            ->with(['product', 'node'])
            ->whereNotIn('status', [Server::STATUS_DELETED])
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($servers->through(fn ($s) => $this->serverResource($s)));
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $server = $request->user()
            ->servers()
            ->with(['product', 'node', 'provisioningLogs'])
            ->findOrFail($id);

        return response()->json(['data' => $this->serverResource($server, detailed: true)]);
    }

    public function renew(Request $request, int $id): JsonResponse
    {
        $server = $request->user()
            ->servers()
            ->whereIn('status', [Server::STATUS_ACTIVE, Server::STATUS_SUSPENDED, Server::STATUS_EXPIRED])
            ->with(['product', 'order'])
            ->findOrFail($id);

        $product = $server->product;
        if (!$product) {
            return response()->json(['message' => 'Product no longer available.'], 422);
        }

        // Prevent duplicate renewal orders
        $pending = Order::where('user_id', $request->user()->id)
            ->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_WAITING_PAYMENT])
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
            ->exists();

        if ($pending) {
            return response()->json(['message' => 'You already have a pending renewal order.'], 422);
        }

        $renewOrder = Order::create([
            'order_number' => Order::generateOrderNumber(),
            'user_id'      => $request->user()->id,
            'status'       => Order::STATUS_PENDING,
            'subtotal'     => $product->price,
            'discount'     => 0,
            'total'        => $product->price,
            'notes'        => "Renewal for server #{$server->id}",
        ]);

        $renewOrder->items()->create([
            'product_id'         => $product->id,
            'product_name'       => $product->name . ' (Renewal)',
            'price'              => $product->price,
            'quantity'           => 1,
            'configuration_json' => ['renewal_server_id' => $server->id],
        ]);

        $gateway = PaymentGatewayFactory::make();
        $result  = $gateway->createPayment($renewOrder);

        if (!$result->success) {
            $renewOrder->delete();
            return response()->json(['message' => 'Payment creation failed.'], 500);
        }

        Payment::create([
            'order_id'       => $renewOrder->id,
            'provider'       => config('payment.provider'),
            'transaction_id' => $result->transactionId,
            'amount'         => $renewOrder->total,
            'status'         => Payment::STATUS_PENDING,
            'payment_url'    => $result->paymentUrl,
            'expired_at'     => now()->addHours(24),
            'metadata'       => $result->metadata,
        ]);

        $renewOrder->update(['status' => Order::STATUS_WAITING_PAYMENT]);

        ActivityLog::record($request->user()->id, 'server_renewal_initiated', 'server', $server->id);

        return response()->json([
            'data' => [
                'order_number' => $renewOrder->order_number,
                'payment_url'  => $result->paymentUrl,
                'amount'       => $renewOrder->total,
            ],
        ]);
    }

    private function serverResource(Server $server, bool $detailed = false): array
    {
        $data = [
            'id'                  => $server->id,
            'name'                => $server->name,
            'status'              => $server->status,
            'provisioning_status' => $server->provisioning_status,
            'address'             => $server->address,
            'ip'                  => $server->ip,
            'port'                => $server->port,
            'software'            => $server->software,
            'minecraft_version'   => $server->minecraft_version,
            'expires_at'          => $server->expires_at,
            'panel_url'           => $server->pterodactyl_panel_url,
            'product'             => $server->product ? [
                'name' => $server->product->name,
                'ram'  => $server->product->ram,
                'cpu'  => $server->product->cpu,
                'disk' => $server->product->disk,
            ] : null,
            'node' => $server->node ? [
                'location' => $server->node->location,
                'fqdn'     => $server->node->fqdn,
            ] : null,
        ];

        if ($detailed && $server->relationLoaded('provisioningLogs')) {
            $data['provisioning_logs'] = $server->provisioningLogs->map(fn ($l) => [
                'step'       => $l->step,
                'status'     => $l->status,
                'message'    => $l->message,
                'created_at' => $l->created_at,
            ]);
        }

        return $data;
    }
}
