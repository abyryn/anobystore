<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Server extends Model
{
    const STATUS_PENDING    = 'PENDING';
    const STATUS_ACTIVE     = 'ACTIVE';
    const STATUS_SUSPENDED  = 'SUSPENDED';
    const STATUS_EXPIRED    = 'EXPIRED';
    const STATUS_DELETED    = 'DELETED';
    const STATUS_FAILED     = 'FAILED';

    const PROV_WAITING    = 'WAITING';
    const PROV_PROCESSING = 'PROCESSING';
    const PROV_SUCCESS    = 'SUCCESS';
    const PROV_FAILED     = 'FAILED';
    const PROV_RETRYING   = 'RETRYING';

    protected $fillable = [
        'user_id',
        'order_id',
        'product_id',
        'name',
        'minecraft_version',
        'software',
        'pterodactyl_user_id',
        'pterodactyl_server_id',
        'identifier',
        'node_id',
        'allocation_id',
        'ip',
        'port',
        'status',
        'provisioning_status',
        'expires_at',
        'suspended_at',
    ];

    protected function casts(): array
    {
        return [
            'expires_at'    => 'datetime',
            'suspended_at'  => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function node(): BelongsTo
    {
        return $this->belongsTo(Node::class);
    }

    public function provisioningLogs(): HasMany
    {
        return $this->hasMany(ProvisioningLog::class);
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public function getAddressAttribute(): string
    {
        if (!$this->ip || !$this->port) {
            return 'Provisioning...';
        }
        return $this->ip . ':' . $this->port;
    }

    public function getPterodactylPanelUrlAttribute(): string
    {
        $panelUrl = rtrim(config('pterodactyl.url'), '/');
        return $this->identifier ? $panelUrl . '/server/' . $this->identifier : $panelUrl;
    }
}
