<?php

namespace App\Services\Payment;

use InvalidArgumentException;

class PaymentGatewayFactory
{
    private static array $registry = [];

    public static function register(string $provider, string $class): void
    {
        static::$registry[$provider] = $class;
    }

    public static function make(string $provider = null): PaymentGatewayInterface
    {
        $provider = $provider ?? config('payment.provider', 'midtrans');

        // Built-in providers
        $builtIn = [
            'midtrans' => MidtransGateway::class,
        ];

        $map = array_merge($builtIn, static::$registry);

        if (!isset($map[$provider])) {
            throw new InvalidArgumentException("Payment provider [{$provider}] is not supported.");
        }

        return app($map[$provider]);
    }
}
