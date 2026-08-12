<?php

namespace App\Services;

use App\Models\Order;
use App\Models\ProvisioningLog;
use App\Models\Server;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProvisioningService
{
    public function __construct(
        private readonly PterodactylService $pterodactyl
    ) {}

    /**
     * Main provisioning entry point. Idempotent.
     */
    public function provision(Order $order): Server
    {
        // Idempotency: if already provisioned, return existing server
        if ($server = $order->server) {
            if ($server->provisioning_status === Server::PROV_SUCCESS) {
                return $server;
            }
        }

        $order->loadMissing(['user', 'items.product']);
        $item    = $order->items->first();
        $product = $item?->product;
        $user    = $order->user;

        if (!$product) {
            throw new \RuntimeException("No product found for order {$order->id}");
        }

        // Create or retrieve server record
        $server = $order->server ?? Server::create([
            'user_id'              => $user->id,
            'order_id'             => $order->id,
            'product_id'           => $product->id,
            'name'                 => $item->configuration_json['server_name'] ?? "Server-{$order->order_number}",
            'minecraft_version'    => $item->configuration_json['minecraft_version'] ?? null,
            'software'             => $item->configuration_json['software'] ?? null,
            'status'               => Server::STATUS_PENDING,
            'provisioning_status'  => Server::PROV_PROCESSING,
        ]);

        try {
            // Step 1: Create Pterodactyl user (idempotent)
            $pterodactylUserId = $this->ensurePterodactylUser($user, $server);

            // Step 2: Get free allocation
            $this->log($server, 'get_allocation', 'started', 'Getting free allocation');
            $node       = $product->node;
            $allocation = $this->pterodactyl->getFreeAllocation($node->pterodactyl_node_id);

            if (!$allocation) {
                throw new \RuntimeException("No free allocation available on node {$node->id}");
            }
            $this->log($server, 'get_allocation', 'success', "Allocation {$allocation['id']} assigned");

            // Step 3: Create server
            $this->log($server, 'create_server', 'started', 'Creating Pterodactyl server');

            $egg = $this->pterodactyl->getEgg($product->nest_id, $product->egg_id);
            if (!$egg) {
                throw new \RuntimeException("Egg {$product->egg_id} not found in nest {$product->nest_id}");
            }

            $environment = $this->buildEnvironment($egg, $item->configuration_json ?? []);

            $serverAttrs = $this->pterodactyl->createServer([
                'name'              => $server->name,
                'pterodactyl_user_id' => $pterodactylUserId,
                'egg_id'            => $product->egg_id,
                'docker_image'      => $product->docker_image ?? $egg['docker_image'],
                'startup_command'   => $product->startup_command ?? $egg['startup'],
                'environment'       => $environment,
                'ram'               => $product->ram,
                'cpu'               => $product->cpu,
                'disk'              => $product->disk,
                'database_limit'    => $product->database_limit,
                'backup_limit'      => $product->backup_limit,
                'allocation_limit'  => $product->allocation_limit,
                'allocation_id'     => $allocation['id'],
            ]);

            $this->log($server, 'create_server', 'success', "Server ID {$serverAttrs['id']} created");

            // Step 4: Save server info
            DB::transaction(function () use ($server, $serverAttrs, $allocation, $pterodactylUserId, $product, $order) {
                $expiresAt = $this->calculateExpiry($product->billing_period);
                $server->update([
                    'pterodactyl_user_id'   => $pterodactylUserId,
                    'pterodactyl_server_id' => $serverAttrs['id'],
                    'identifier'            => $serverAttrs['identifier'],
                    'node_id'               => $product->node_id,
                    'allocation_id'         => $allocation['id'],
                    'ip'                    => $allocation['ip'],
                    'port'                  => $allocation['port'],
                    'status'                => Server::STATUS_ACTIVE,
                    'provisioning_status'   => Server::PROV_SUCCESS,
                    'expires_at'            => $expiresAt,
                ]);

                $order->update([
                    'status'    => Order::STATUS_ACTIVE,
                    'paid_at'   => $order->paid_at ?? now(),
                    'expires_at'=> $expiresAt,
                ]);
            });

            $this->log($server, 'provisioning_complete', 'success', 'Server is ready');

            return $server->fresh();
        } catch (\Throwable $e) {
            Log::error("Provisioning failed for order {$order->id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            $server->update([
                'status'             => Server::STATUS_FAILED,
                'provisioning_status'=> Server::PROV_FAILED,
            ]);

            $this->log($server, 'provisioning_failed', 'failed', $e->getMessage());

            throw $e;
        }
    }

    private function ensurePterodactylUser(User $user, Server $server): int
    {
        // Already created in a previous attempt
        if ($user->pterodactyl_user_id) {
            return $user->pterodactyl_user_id;
        }

        $this->log($server, 'create_pterodactyl_user', 'started', 'Creating Pterodactyl user');

        // Check if user already exists on panel
        $existing = $this->pterodactyl->getUserByEmail($user->email);
        if ($existing) {
            $id = $existing['id'];
        } else {
            $id = $this->pterodactyl->createUser(
                email:     $user->email,
                username:  $user->username,
                firstName: explode(' ', $user->name)[0],
                lastName:  explode(' ', $user->name)[1] ?? $user->username,
                password:  Str::random(20),
            );
        }

        $user->update(['pterodactyl_user_id' => $id]);
        $this->log($server, 'create_pterodactyl_user', 'success', "Pterodactyl user ID: {$id}");

        return $id;
    }

    private function buildEnvironment(array $egg, array $config): array
    {
        $env = [];

        foreach ($egg['relationships']['variables']['data'] ?? [] as $varData) {
            $var  = $varData['attributes'];
            $key  = $var['env_variable'];
            $env[$key] = $config[$key] ?? $var['default_value'] ?? '';
        }

        // Minecraft-specific overrides
        if (isset($config['minecraft_version'])) {
            $env['MC_VERSION'] = $config['minecraft_version'];
            $env['VERSION']    = $config['minecraft_version'];
        }

        return $env;
    }

    private function calculateExpiry(string $billingPeriod): \Carbon\Carbon
    {
        return match ($billingPeriod) {
            'quarterly' => now()->addMonths(3),
            'yearly'    => now()->addYear(),
            default     => now()->addMonth(),
        };
    }

    private function log(Server $server, string $step, string $status, string $message, array $metadata = []): void
    {
        ProvisioningLog::create([
            'server_id'  => $server->id,
            'step'       => $step,
            'status'     => $status,
            'message'    => $message,
            'metadata'   => $metadata,
            'created_at' => now(),
        ]);
    }
}
