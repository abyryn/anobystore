<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Node extends Model
{
    protected $fillable = [
        'name',
        'pterodactyl_node_id',
        'location',
        'fqdn',
        'is_active',
        'ram',
        'disk',
        'cpu',
        'memory_overallocate',
        'disk_overallocate',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'is_active'           => 'boolean',
            'ram'                 => 'integer',
            'disk'                => 'integer',
            'cpu'                 => 'integer',
            'memory_overallocate' => 'integer',
            'disk_overallocate'   => 'integer',
        ];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function servers(): HasMany
    {
        return $this->hasMany(Server::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
