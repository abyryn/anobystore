<?php

return [
    'provider'    => env('PAYMENT_PROVIDER', 'midtrans'),
    'environment' => env('PAYMENT_ENV', 'sandbox'),

    'midtrans' => [
        'server_key' => env('PAYMENT_SECRET_KEY', ''),
        'client_key' => env('PAYMENT_API_KEY', ''),
        'production' => env('PAYMENT_ENV', 'sandbox') === 'production',
    ],

    'xendit' => [
        'api_key'         => env('PAYMENT_API_KEY', ''),
        'webhook_token'   => env('PAYMENT_WEBHOOK_SECRET', ''),
        'production'      => env('PAYMENT_ENV', 'sandbox') === 'production',
    ],
];
