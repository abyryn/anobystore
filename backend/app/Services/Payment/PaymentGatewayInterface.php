<?php

namespace App\Services\Payment;

use App\Models\Order;

interface PaymentGatewayInterface
{
    /**
     * Create a payment transaction and return the payment URL / data.
     */
    public function createPayment(Order $order): PaymentResult;

    /**
     * Get the current status of a payment by provider transaction ID.
     */
    public function getPaymentStatus(string $transactionId): string;

    /**
     * Verify incoming webhook signature. Returns true if valid.
     */
    public function verifyWebhook(array $payload, string $signature): bool;

    /**
     * Extract a normalized transaction status from webhook payload.
     * Returns one of: PAID, FAILED, EXPIRED, PENDING
     */
    public function resolveWebhookStatus(array $payload): string;

    /**
     * Extract transaction ID from webhook payload.
     */
    public function resolveWebhookTransactionId(array $payload): string;

    /**
     * Request a refund for a paid transaction.
     */
    public function refundPayment(string $transactionId, float $amount, string $reason = ''): bool;
}
