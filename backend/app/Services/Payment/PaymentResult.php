<?php

namespace App\Services\Payment;

class PaymentResult
{
    public function __construct(
        public readonly bool   $success,
        public readonly string $transactionId,
        public readonly string $paymentUrl,
        public readonly string $status,
        public readonly array  $metadata = [],
        public readonly ?string $errorMessage = null,
    ) {}

    public static function success(
        string $transactionId,
        string $paymentUrl,
        string $status = 'PENDING',
        array $metadata = []
    ): self {
        return new self(
            success:       true,
            transactionId: $transactionId,
            paymentUrl:    $paymentUrl,
            status:        $status,
            metadata:      $metadata,
        );
    }

    public static function failure(string $errorMessage): self
    {
        return new self(
            success:       false,
            transactionId: '',
            paymentUrl:    '',
            status:        'FAILED',
            errorMessage:  $errorMessage,
        );
    }
}
