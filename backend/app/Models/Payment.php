<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    const STATUS_PENDING  = 'PENDING';
    const STATUS_PAID     = 'PAID';
    const STATUS_FAILED   = 'FAILED';
    const STATUS_EXPIRED  = 'EXPIRED';
    const STATUS_REFUNDED = 'REFUNDED';

    protected $fillable = [
        'order_id',
        'provider',
        'transaction_id',
        'amount',
        'status',
        'payment_url',
        'paid_at',
        'expired_at',
        'metadata',
    ];

    protected function casts(): array
    {
        return [
            'amount'     => 'decimal:2',
            'paid_at'    => 'datetime',
            'expired_at' => 'datetime',
            'metadata'   => 'array',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function isPaid(): bool
    {
        return $this->status === self::STATUS_PAID;
    }
}
