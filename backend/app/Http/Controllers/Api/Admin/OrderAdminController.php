<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionServerJob;
use App\Models\ActivityLog;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['user', 'items', 'latestPayment', 'server'])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('order_number', 'like', '%' . $request->search . '%')
                  ->orWhereHas('user', fn ($u) => $u->where('email', 'like', '%' . $request->search . '%'));
            });
        }

        return response()->json($query->paginate(20));
    }

    public function show(int $id): JsonResponse
    {
        $order = Order::with(['user', 'items.product', 'payments', 'server.provisioningLogs'])->findOrFail($id);
        return response()->json(['data' => $order]);
    }

    public function retryProvisioning(Request $request, int $id): JsonResponse
    {
        $order = Order::with('server')->findOrFail($id);

        if (!in_array($order->status, [Order::STATUS_PAID, Order::STATUS_PROCESSING, Order::STATUS_PROVISIONING, Order::STATUS_ACTIVE])) {
            return response()->json(['message' => 'Order is not in a provisionable state.'], 422);
        }

        if ($order->server && $order->server->provisioning_status === 'SUCCESS') {
            return response()->json(['message' => 'Server already provisioned.'], 422);
        }

        // Reset failed status to allow re-attempt
        if ($order->server) {
            $order->server->update(['provisioning_status' => 'RETRYING']);
        }

        ProvisionServerJob::dispatch($order->id)->onQueue('provisioning');

        ActivityLog::record($request->user()->id, 'admin_retry_provisioning', 'order', $order->id);

        return response()->json(['message' => 'Provisioning job dispatched.']);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        if (!in_array($order->status, [Order::STATUS_PENDING, Order::STATUS_WAITING_PAYMENT])) {
            return response()->json(['message' => 'Only pending orders can be cancelled.'], 422);
        }

        $order->update(['status' => Order::STATUS_CANCELLED]);

        ActivityLog::record($request->user()->id, 'admin_order_cancelled', 'order', $order->id);

        return response()->json(['message' => 'Order cancelled.']);
    }
}
