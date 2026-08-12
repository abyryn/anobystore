<?php

namespace App\Services\Payment;

use App\Models\Order;
use Illuminate\Support\Facades\Log;

class MidtransGateway implements PaymentGatewayInterface
{
    private string $serverKey;
    private string $clientKey;
    private bool   $isProduction;
    private string $baseUrl;
    private string $snapUrl;

    public function __construct()
    {
        $this->serverKey    = config('payment.midtrans.server_key', '');
        $this->clientKey    = config('payment.midtrans.client_key', '');
        $this->isProduction = config('payment.midtrans.production', false);
        $this->baseUrl      = $this->isProduction
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
        $this->snapUrl      = $this->isProduction
            ? 'https://app.midtrans.com/snap/v1'
            : 'https://app.sandbox.midtrans.com/snap/v1';
    }

    public function createPayment(Order $order): PaymentResult
    {
        try {
            $payload = [
                'transaction_details' => [
                    'order_id'     => $order->order_number,
                    'gross_amount' => (int) $order->total,
                ],
                'customer_details' => [
                    'first_name' => $order->user->name,
                    'email'      => $order->user->email,
                ],
                'item_details' => $order->items->map(fn ($item) => [
                    'id'       => (string) $item->product_id,
                    'price'    => (int) $item->price,
                    'quantity' => $item->quantity,
                    'name'     => mb_substr($item->product_name, 0, 50),
                ])->toArray(),
                'expiry' => [
                    'unit'     => 'hours',
                    'duration' => 24,
                ],
            ];

            $response = $this->post('/transactions', $payload);

            return PaymentResult::success(
                transactionId: $order->order_number,
                paymentUrl:    $response['redirect_url'],
                status:        'PENDING',
                metadata:      ['token' => $response['token'], 'snap_url' => $response['redirect_url']],
            );
        } catch (\Throwable $e) {
            Log::error('Midtrans createPayment failed', [
                'order_id' => $order->id,
                'error'    => $e->getMessage(),
            ]);
            return PaymentResult::failure($e->getMessage());
        }
    }

    public function getPaymentStatus(string $transactionId): string
    {
        try {
            $response = $this->get("/v2/{$transactionId}/status");
            return $this->mapStatus($response['transaction_status'] ?? 'pending');
        } catch (\Throwable $e) {
            Log::error('Midtrans getPaymentStatus failed', ['transaction_id' => $transactionId, 'error' => $e->getMessage()]);
            return 'FAILED';
        }
    }

    public function verifyWebhook(array $payload, string $signature): bool
    {
        $orderId           = $payload['order_id'] ?? '';
        $statusCode        = $payload['status_code'] ?? '';
        $grossAmount       = $payload['gross_amount'] ?? '';
        $expectedSignature = hash('sha512', $orderId . $statusCode . $grossAmount . $this->serverKey);

        return hash_equals($expectedSignature, $signature);
    }

    public function resolveWebhookStatus(array $payload): string
    {
        $transactionStatus = $payload['transaction_status'] ?? '';
        $fraudStatus       = $payload['fraud_status'] ?? 'accept';

        if ($transactionStatus === 'capture' && $fraudStatus === 'accept') {
            return 'PAID';
        }
        if ($transactionStatus === 'settlement') {
            return 'PAID';
        }
        if (in_array($transactionStatus, ['cancel', 'deny', 'failure'])) {
            return 'FAILED';
        }
        if ($transactionStatus === 'expire') {
            return 'EXPIRED';
        }
        if ($transactionStatus === 'refund') {
            return 'REFUNDED';
        }
        return 'PENDING';
    }

    public function resolveWebhookTransactionId(array $payload): string
    {
        return $payload['order_id'] ?? '';
    }

    public function refundPayment(string $transactionId, float $amount, string $reason = ''): bool
    {
        try {
            $this->post("/v2/{$transactionId}/refund", [
                'amount' => (int) $amount,
                'reason' => $reason,
            ]);
            return true;
        } catch (\Throwable $e) {
            Log::error('Midtrans refund failed', ['transaction_id' => $transactionId, 'error' => $e->getMessage()]);
            return false;
        }
    }

    private function post(string $path, array $body): array
    {
        $url      = str_starts_with($path, '/v2') ? $this->baseUrl . $path : $this->snapUrl . $path;
        $client   = new \GuzzleHttp\Client();
        $response = $client->post($url, [
            'auth'    => [$this->serverKey, ''],
            'json'    => $body,
            'headers' => ['Accept' => 'application/json'],
        ]);
        return json_decode($response->getBody()->getContents(), true);
    }

    private function get(string $path): array
    {
        $url      = $this->baseUrl . $path;
        $client   = new \GuzzleHttp\Client();
        $response = $client->get($url, [
            'auth'    => [$this->serverKey, ''],
            'headers' => ['Accept' => 'application/json'],
        ]);
        return json_decode($response->getBody()->getContents(), true);
    }

    private function mapStatus(string $midtransStatus): string
    {
        return match ($midtransStatus) {
            'settlement', 'capture' => 'PAID',
            'cancel', 'deny', 'failure' => 'FAILED',
            'expire' => 'EXPIRED',
            default => 'PENDING',
        };
    }
}
