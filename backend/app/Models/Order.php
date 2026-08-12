<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    // Order statuses
    const STATUS_PENDING         = 'PENDING';
    const STATUS_WAITING_PAYMENT = 'WAITING_PAYMENT';
    const STATUS_PAID            = 'PAID';
    const STATUS_PROCESSING      = 'PROCESSING';
    const STATUS_PROVISIONING    = 'PROVISIONING';
    const STATUS_ACTIVE          = 'ACTIVE';
    const STATUS_FAILED          = 'FAILED';
    const STATUS_CANCELLED       = 'CANCELLED';
    const STATUS_EXPIRED         = 'EXPIRED';
    const STATUS_REFUNDED        = 'REFUNDED';

    protected $fillable = [
        'order_number',
        'user_id',
        'status',
        'subtotal',
        'discount',
        'total',
        'notes',
        'paid_at',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal'  => 'decimal:2',
            'discount'  => 'decimal:2',
            'total'     => 'decimal:2',
            'paid_at'   => 'datetime',
            'expires_at'=> 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function server(): HasOne
    {
        return $this->hasOne(Server::class);
    }

    public function latestPayment(): HasOne
    {
        return $this->hasOne(Payment::class)->latestOfMany();
    }

    public function isPaid(): bool
    {
        return $this->status === self::STATUS_PAID;
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public static function generateOrderNumber(): string
    {
        do {
            $number = 'MCH-' . strtoupper(substr(md5(uniqid(mt_rand(), true)), 0, 10));
        } while (static::where('order_number', $number)->exists());

        return $number;
    }
}
