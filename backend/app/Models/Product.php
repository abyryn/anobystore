<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'price',
        'billing_period',
        'ram',
        'cpu',
        'disk',
        'backup_limit',
        'database_limit',
        'allocation_limit',
        'node_id',
        'nest_id',
        'egg_id',
        'docker_image',
        'startup_command',
        'environment_variables',
        'features',
        'is_active',
        'sort_order',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'price'                 => 'decimal:2',
            'ram'                   => 'integer',
            'cpu'                   => 'integer',
            'disk'                  => 'integer',
            'backup_limit'          => 'integer',
            'database_limit'        => 'integer',
            'allocation_limit'      => 'integer',
            'environment_variables' => 'array',
            'features'              => 'array',
            'is_active'             => 'boolean',
            'is_featured'           => 'boolean',
        ];
    }

    public function node(): BelongsTo
    {
        return $this->belongsTo(Node::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function getPriceFormattedAttribute(): string
    {
        return 'Rp' . number_format($this->price, 0, ',', '.');
    }

    public function getRamGbAttribute(): string
    {
        return $this->ram . ' GB';
    }
}
