<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionServerJob;
use App\Models\ActivityLog;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentWebhook;
use App\Services\Payment\PaymentGatewayFactory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request, string $provider): JsonResponse
    {
        $payload   = $request->all();
        $signature = $request->header('X-Signature')
            ?? $request->header('X-Midtrans-Signature-Key')
            ?? $request->header('X-Xendit-Signature')
            ?? '';

        // Log incoming webhook
        $webhook = PaymentWebhook::create([
            'provider'    => $provider,
            'event_id'    => $this->extractEventId($provider, $payload),
            'payload'     => $payload,
            'signature'   => $signature,
            'received_at' => now(),
            'status'      => 'received',
        ]);

        try {
            $gateway = PaymentGatewayFactory::make($provider);

            // 1. Verify signature
            if (!$gateway->verifyWebhook($payload, $signature)) {
                $webhook->update(['status' => 'invalid_signature']);
                Log::warning("Invalid webhook signature from provider {$provider}", ['payload' => $payload]);
                return response()->json(['message' => 'Invalid signature.'], 401);
            }

            // 2. Idempotency — skip already processed events
            if ($webhook->event_id) {
                $alreadyProcessed = PaymentWebhook::where('event_id', $webhook->event_id)
                    ->where('id', '!=', $webhook->id)
                    ->where('status', 'processed')
                    ->exists();

                if ($alreadyProcessed) {
                    $webhook->update(['status' => 'duplicate', 'processed_at' => now()]);
                    return response()->json(['message' => 'Already processed.']);
                }
            }

            // 3. Resolve status and transaction ID
            $status        = $gateway->resolveWebhookStatus($payload);
            $transactionId = $gateway->resolveWebhookTransactionId($payload);

            // 4. Find payment
            $payment = Payment::where('transaction_id', $transactionId)->first();
            if (!$payment) {
                $webhook->update(['status' => 'not_found']);
                Log::warning("Webhook: payment not found for transaction {$transactionId}");
                return response()->json(['message' => 'Transaction not found.'], 404);
            }

            // 5. Process based on status
            if ($status === 'PAID' && $payment->status !== Payment::STATUS_PAID) {
                DB::transaction(function () use ($payment, $webhook) {
                    $payment->update([
                        'status'  => Payment::STATUS_PAID,
                        'paid_at' => now(),
                    ]);

                    $order = $payment->order;
                    $order->update([
                        'status'  => Order::STATUS_PAID,
                        'paid_at' => now(),
                    ]);

                    ActivityLog::record(null, 'payment_received', 'order', $order->id, [
                        'provider'       => $payment->provider,
                        'transaction_id' => $payment->transaction_id,
                        'amount'         => $payment->amount,
                    ]);
                });

                // Dispatch provisioning job
                ProvisionServerJob::dispatch($payment->order_id)->onQueue('provisioning');
            } elseif (in_array($status, ['FAILED', 'EXPIRED'])) {
                $payment->update(['status' => $status === 'FAILED' ? Payment::STATUS_FAILED : Payment::STATUS_EXPIRED]);

                $order = $payment->order;
                if ($order->status === Order::STATUS_WAITING_PAYMENT) {
                    $order->update(['status' => $status === 'EXPIRED' ? Order::STATUS_EXPIRED : Order::STATUS_CANCELLED]);
                }
            }

            $webhook->update(['status' => 'processed', 'processed_at' => now()]);

            return response()->json(['message' => 'OK']);
        } catch (\Throwable $e) {
            $webhook->update(['status' => 'error', 'error' => $e->getMessage()]);
            Log::error("Webhook processing error [{$provider}]", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json(['message' => 'Internal error.'], 500);
        }
    }

    private function extractEventId(string $provider, array $payload): ?string
    {
        return match ($provider) {
            'midtrans' => $payload['transaction_id'] ?? null,
            'xendit'   => $payload['id'] ?? null,
            'tripay'   => $payload['reference'] ?? null,
            default    => $payload['event_id'] ?? $payload['id'] ?? null,
        };
    }
}
