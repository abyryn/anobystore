<?php

namespace Database\Seeders;

use App\Models\Node;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create roles
        foreach (['admin', 'staff', 'customer'] as $role) {
            Role::firstOrCreate(['name' => $role]);
        }

        // Create admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@minecrafthosting.com'],
            [
                'name'              => 'Administrator',
                'username'          => 'admin',
                'password'          => Hash::make('Admin@123456'),
                'email_verified_at' => now(),
            ]
        );
        $admin->assignRole('admin');

        // Create demo node
        $node = Node::firstOrCreate(
            ['pterodactyl_node_id' => 1],
            [
                'name'                => 'Jakarta Node 1',
                'location'            => 'Jakarta, Indonesia',
                'fqdn'                => 'node1.minecrafthosting.com',
                'is_active'           => true,
                'ram'                 => 32768,
                'disk'                => 500000,
                'cpu'                 => 800,
                'memory_overallocate' => 0,
                'disk_overallocate'   => 0,
            ]
        );

        // Create products
        $packages = [
            [
                'name'             => 'Starter',
                'slug'             => 'starter',
                'description'      => 'Perfect for small friend groups. Get started with a lightweight 2GB Minecraft server.',
                'price'            => 15000,
                'billing_period'   => 'monthly',
                'ram'              => 2,
                'cpu'              => 100,
                'disk'             => 10,
                'backup_limit'     => 1,
                'database_limit'   => 1,
                'allocation_limit' => 1,
                'features'         => ['1-5 Players', 'Paper/Vanilla', 'DDoS Protection', '24/7 Uptime'],
                'sort_order'       => 1,
                'is_featured'      => false,
            ],
            [
                'name'             => 'Basic',
                'slug'             => 'basic',
                'description'      => 'Great for small communities. Supports plugins and mods with 4GB RAM.',
                'price'            => 25000,
                'billing_period'   => 'monthly',
                'ram'              => 4,
                'cpu'              => 150,
                'disk'             => 20,
                'backup_limit'     => 2,
                'database_limit'   => 2,
                'allocation_limit' => 1,
                'features'         => ['5-15 Players', 'Paper/Purpur/Fabric', 'Plugin Support', 'DDoS Protection'],
                'sort_order'       => 2,
                'is_featured'      => false,
            ],
            [
                'name'             => 'Pro',
                'slug'             => 'pro',
                'description'      => 'For growing servers. 6GB RAM with modpack support.',
                'price'            => 40000,
                'billing_period'   => 'monthly',
                'ram'              => 6,
                'cpu'              => 200,
                'disk'             => 40,
                'backup_limit'     => 3,
                'database_limit'   => 3,
                'allocation_limit' => 2,
                'features'         => ['15-30 Players', 'All Software', 'Modpack Support', 'Priority Support'],
                'sort_order'       => 3,
                'is_featured'      => true,
            ],
            [
                'name'             => 'Advanced',
                'slug'             => 'advanced',
                'description'      => 'High-performance hosting for serious communities.',
                'price'            => 55000,
                'billing_period'   => 'monthly',
                'ram'              => 8,
                'cpu'              => 300,
                'disk'             => 60,
                'backup_limit'     => 5,
                'database_limit'   => 5,
                'allocation_limit' => 3,
                'features'         => ['30-60 Players', 'All Software', 'Advanced Backups', 'Priority Support'],
                'sort_order'       => 4,
                'is_featured'      => false,
            ],
            [
                'name'             => 'Premium',
                'slug'             => 'premium',
                'description'      => 'Maximum power for large public servers and heavy modpacks.',
                'price'            => 80000,
                'billing_period'   => 'monthly',
                'ram'              => 12,
                'cpu'              => 400,
                'disk'             => 100,
                'backup_limit'     => 10,
                'database_limit'   => 10,
                'allocation_limit' => 5,
                'features'         => ['60+ Players', 'All Software', 'NVMe Storage', 'VIP Support'],
                'sort_order'       => 5,
                'is_featured'      => false,
            ],
        ];

        foreach ($packages as $pkg) {
            Product::firstOrCreate(
                ['slug' => $pkg['slug']],
                array_merge($pkg, ['node_id' => $node->id, 'is_active' => true])
            );
        }

        // Default settings
        $settings = [
            ['key' => 'site_name',        'value' => 'Minecraft Hosting',     'group' => 'general'],
            ['key' => 'site_tagline',     'value' => 'Fast. Affordable. Instant.', 'group' => 'general'],
            ['key' => 'server_grace_period_days', 'value' => '3', 'type' => 'integer', 'group' => 'billing'],
            ['key' => 'payment_provider', 'value' => 'midtrans',              'group' => 'payment'],
            ['key' => 'payment_environment', 'value' => 'sandbox',            'group' => 'payment'],
        ];

        foreach ($settings as $s) {
            Setting::firstOrCreate(['key' => $s['key']], $s);
        }
    }
}
