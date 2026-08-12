<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\PaymentPendingMail;
use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Services\Payment\PaymentGatewayFactory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()
            ->orders()
            ->with(['items', 'latestPayment', 'server'])
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($orders);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $order = $request->user()
            ->orders()
            ->with(['items.product', 'payments', 'server'])
            ->findOrFail($id);

        return response()->json(['data' => $this->orderResource($order)]);
    }

    public function store(Request $request): JsonResponse
    {
        // Rate limit checkout
        $key = 'checkout:' . $request->user()->id;
        if (RateLimiter::tooManyAttempts($key, 3)) {
            return response()->json(['message' => 'Too many checkout attempts. Please wait.'], 429);
        }
        RateLimiter::hit($key, 60);

        $request->validate([
            'product_id'        => ['required', 'integer', 'exists:products,id'],
            'server_name'       => ['required', 'string', 'max:100'],
            'minecraft_version' => ['required', 'string', 'max:20'],
            'software'          => ['required', 'string', 'in:paper,purpur,vanilla,fabric,forge'],
        ]);

        $product = Product::active()->findOrFail($request->product_id);
        $user    = $request->user();

        // Prevent duplicate pending orders for same product
        $existingPending = Order::where('user_id', $user->id)
            ->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_WAITING_PAYMENT])
            ->whereHas('items', fn ($q) => $q->where('product_id', $product->id))
            ->exists();

        if ($existingPending) {
            return response()->json(['message' => 'You already have a pending order for this product.'], 422);
        }

        $order = DB::transaction(function () use ($product, $user, $request) {
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id'      => $user->id,
                'status'       => Order::STATUS_PENDING,
                'subtotal'     => $product->price,
                'discount'     => 0,
                'total'        => $product->price,
            ]);

            $order->items()->create([
                'product_id'         => $product->id,
                'product_name'       => $product->name,
                'price'              => $product->price,
                'quantity'           => 1,
                'configuration_json' => [
                    'server_name'       => $request->server_name,
                    'minecraft_version' => $request->minecraft_version,
                    'software'          => $request->software,
                    'ram'               => $product->ram,
                    'cpu'               => $product->cpu,
                    'disk'              => $product->disk,
                ],
            ]);

            return $order;
        });

        ActivityLog::record($user->id, 'order_created', 'order', $order->id);

        return response()->json(['data' => $this->orderResource($order->load('items'))], 201);
    }

    public function createPayment(Request $request, int $id): JsonResponse
    {
        $order = $request->user()
            ->orders()
            ->with(['items.product', 'user'])
            ->findOrFail($id);

        if (!in_array($order->status, [Order::STATUS_PENDING, Order::STATUS_WAITING_PAYMENT])) {
            return response()->json(['message' => 'Order is not in a payable state.'], 422);
        }

        $gateway = PaymentGatewayFactory::make();
        $result  = $gateway->createPayment($order);

        if (!$result->success) {
            return response()->json(['message' => 'Failed to create payment: ' . $result->errorMessage], 500);
        }

        $payment = Payment::create([
            'order_id'       => $order->id,
            'provider'       => config('payment.provider'),
            'transaction_id' => $result->transactionId,
            'amount'         => $order->total,
            'status'         => Payment::STATUS_PENDING,
            'payment_url'    => $result->paymentUrl,
            'expired_at'     => now()->addHours(24),
            'metadata'       => $result->metadata,
        ]);

        $order->update(['status' => Order::STATUS_WAITING_PAYMENT]);

        Mail::to($order->user->email)->queue(new PaymentPendingMail($order, $payment));

        return response()->json([
            'data' => [
                'payment_url'    => $result->paymentUrl,
                'transaction_id' => $result->transactionId,
                'amount'         => $order->total,
                'expires_at'     => $payment->expired_at,
            ],
        ]);
    }

    private function orderResource(Order $order): array
    {
        return [
            'id'           => $order->id,
            'order_number' => $order->order_number,
            'status'       => $order->status,
            'subtotal'     => (float) $order->subtotal,
            'discount'     => (float) $order->discount,
            'total'        => (float) $order->total,
            'paid_at'      => $order->paid_at,
            'created_at'   => $order->created_at,
            'items'        => $order->items->map(fn ($i) => [
                'product_name'       => $i->product_name,
                'price'              => (float) $i->price,
                'quantity'           => $i->quantity,
                'configuration_json' => $i->configuration_json,
            ]),
            'latest_payment' => $order->latestPayment ? [
                'status'      => $order->latestPayment->status,
                'payment_url' => $order->latestPayment->payment_url,
                'expired_at'  => $order->latestPayment->expired_at,
            ] : null,
            'server' => $order->server ? [
                'id'     => $order->server->id,
                'status' => $order->server->status,
            ] : null,
        ];
    }
}
