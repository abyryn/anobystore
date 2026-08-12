<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Server;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        $totalRevenue = Payment::where('status', Payment::STATUS_PAID)->sum('amount');

        $stats = [
            'total_customers'     => User::role('customer')->count(),
            'total_orders'        => Order::count(),
            'total_revenue'       => (float) $totalRevenue,
            'active_servers'      => Server::where('status', Server::STATUS_ACTIVE)->count(),
            'pending_payments'    => Payment::where('status', Payment::STATUS_PENDING)->count(),
            'failed_provisioning' => Server::where('provisioning_status', Server::PROV_FAILED)->count(),
            'expired_servers'     => Server::where('status', Server::STATUS_EXPIRED)->count(),
            'suspended_servers'   => Server::where('status', Server::STATUS_SUSPENDED)->count(),
        ];

        // Revenue per month (last 12 months)
        $revenueChart = Payment::where('status', Payment::STATUS_PAID)
            ->where('paid_at', '>=', now()->subMonths(12))
            ->selectRaw('DATE_FORMAT(paid_at, "%Y-%m") as month, SUM(amount) as revenue')
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn ($r) => ['month' => $r->month, 'revenue' => (float) $r->revenue]);

        // Orders per month (last 12 months)
        $ordersChart = Order::where('created_at', '>=', now()->subMonths(12))
            ->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, COUNT(*) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(fn ($r) => ['month' => $r->month, 'total' => (int) $r->total]);

        return response()->json([
            'stats'          => $stats,
            'revenue_chart'  => $revenueChart,
            'orders_chart'   => $ordersChart,
        ]);
    }
}
