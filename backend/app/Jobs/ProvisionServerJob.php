<?php

namespace App\Jobs;

use App\Mail\ServerReadyMail;
use App\Models\Notification;
use App\Models\Order;
use App\Services\ProvisioningService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ProvisionServerJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 4;
    public int $timeout = 120;

    public function __construct(private readonly int $orderId) {}

    public function handle(ProvisioningService $provisioningService): void
    {
        $order = Order::with(['user', 'items.product', 'server'])->findOrFail($this->orderId);

        // Idempotency guard
        if ($order->server && $order->server->provisioning_status === 'SUCCESS') {
            Log::info("Order {$order->id} already provisioned — skipping.");
            return;
        }

        $order->update(['status' => Order::STATUS_PROVISIONING]);

        $server = $provisioningService->provision($order);

        // Notify customer
        Notification::create([
            'user_id' => $order->user_id,
            'type'    => 'server_ready',
            'title'   => 'Server Ready',
            'message' => "Your Minecraft server \"{$server->name}\" is ready! Address: {$server->address}",
            'data'    => ['server_id' => $server->id],
        ]);

        Mail::to($order->user->email)->queue(new ServerReadyMail($server));
    }

    public function backoff(): array
    {
        return [60, 300, 900, 1800]; // 1m, 5m, 15m, 30m
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("ProvisionServerJob permanently failed for order {$this->orderId}", [
            'error' => $exception->getMessage(),
        ]);

        $order = Order::find($this->orderId);
        if ($order) {
            Notification::create([
                'user_id' => $order->user_id,
                'type'    => 'provisioning_failed',
                'title'   => 'Server Creation Failed',
                'message' => 'We were unable to create your server automatically. Our team has been notified. Please contact support.',
            ]);
        }
    }
}
