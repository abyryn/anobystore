<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Support\Facades\Log;

class PterodactylService
{
    private Client $client;
    private string $baseUrl;
    private string $apiKey;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('pterodactyl.url', ''), '/');
        $this->apiKey  = config('pterodactyl.api_key', '');
        $this->client  = new Client([
            'base_uri' => $this->baseUrl . '/api/application/',
            'headers'  => [
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Accept'        => 'application/json',
                'Content-Type'  => 'application/json',
            ],
            'timeout'  => 30,
        ]);
    }

    // ─── Users ────────────────────────────────────────────────────────────────

    /**
     * Create a Pterodactyl user and return their user ID.
     */
    public function createUser(string $email, string $username, string $firstName, string $lastName, string $password): int
    {
        $response = $this->post('users', [
            'email'      => $email,
            'username'   => $username,
            'first_name' => $firstName,
            'last_name'  => $lastName,
            'password'   => $password,
        ]);

        return $response['attributes']['id'];
    }

    /**
     * Get a Pterodactyl user by email.
     */
    public function getUserByEmail(string $email): ?array
    {
        $response = $this->get('users', ['filter[email]' => $email]);
        $data     = $response['data'] ?? [];
        return !empty($data) ? $data[0]['attributes'] : null;
    }

    /**
     * Delete a Pterodactyl user by ID.
     */
    public function deleteUser(int $pterodactylUserId): void
    {
        $this->delete("users/{$pterodactylUserId}");
    }

    // ─── Servers ──────────────────────────────────────────────────────────────

    /**
     * Create a server on Pterodactyl and return the server attributes.
     */
    public function createServer(array $params): array
    {
        $response = $this->post('servers', [
            'name'         => $params['name'],
            'user'         => $params['pterodactyl_user_id'],
            'egg'          => $params['egg_id'],
            'docker_image' => $params['docker_image'],
            'startup'      => $params['startup_command'],
            'environment'  => $params['environment'] ?? [],
            'limits'       => [
                'memory'  => $params['ram'] * 1024,   // GB → MB
                'swap'    => 0,
                'disk'    => $params['disk'] * 1024,  // GB → MB
                'io'      => 500,
                'cpu'     => $params['cpu'],
            ],
            'feature_limits' => [
                'databases'  => $params['database_limit'] ?? 1,
                'backups'    => $params['backup_limit'] ?? 1,
                'allocations'=> $params['allocation_limit'] ?? 1,
            ],
            'allocation' => [
                'default' => $params['allocation_id'],
            ],
        ]);

        return $response['attributes'];
    }

    /**
     * Get server details from Pterodactyl by server ID.
     */
    public function getServer(int $pterodactylServerId): ?array
    {
        try {
            $response = $this->get("servers/{$pterodactylServerId}");
            return $response['attributes'] ?? null;
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * Suspend a server.
     */
    public function suspendServer(int $pterodactylServerId): void
    {
        $this->post("servers/{$pterodactylServerId}/suspend", []);
    }

    /**
     * Unsuspend a server.
     */
    public function unsuspendServer(int $pterodactylServerId): void
    {
        $this->post("servers/{$pterodactylServerId}/unsuspend", []);
    }

    /**
     * Delete a server.
     */
    public function deleteServer(int $pterodactylServerId, bool $force = false): void
    {
        $url = "servers/{$pterodactylServerId}";
        if ($force) {
            $url .= '/force';
        }
        $this->delete($url);
    }

    // ─── Nodes ────────────────────────────────────────────────────────────────

    /**
     * List all nodes.
     */
    public function listNodes(): array
    {
        $response = $this->get('nodes');
        return $response['data'] ?? [];
    }

    /**
     * Get allocations for a node, filtering free ones.
     */
    public function getFreeAllocation(int $pterodactylNodeId): ?array
    {
        $page = 1;
        do {
            $response    = $this->get("nodes/{$pterodactylNodeId}/allocations", ['page' => $page]);
            $allocations = $response['data'] ?? [];
            foreach ($allocations as $allocation) {
                $attr = $allocation['attributes'];
                if (!$attr['assigned']) {
                    return $attr;
                }
            }
            $lastPage = $response['meta']['pagination']['total_pages'] ?? 1;
            $page++;
        } while ($page <= $lastPage);

        return null;
    }

    // ─── Nests & Eggs ─────────────────────────────────────────────────────────

    public function listNests(): array
    {
        $response = $this->get('nests');
        return $response['data'] ?? [];
    }

    public function listEggs(int $nestId): array
    {
        $response = $this->get("nests/{$nestId}/eggs", ['include' => 'variables']);
        return $response['data'] ?? [];
    }

    public function getEgg(int $nestId, int $eggId): ?array
    {
        try {
            $response = $this->get("nests/{$nestId}/eggs/{$eggId}", ['include' => 'variables']);
            return $response['attributes'] ?? null;
        } catch (\Throwable) {
            return null;
        }
    }

    // ─── Connection test ──────────────────────────────────────────────────────

    public function testConnection(): bool
    {
        try {
            $this->get('nodes');
            return true;
        } catch (\Throwable) {
            return false;
        }
    }

    // ─── HTTP helpers ─────────────────────────────────────────────────────────

    private function get(string $path, array $query = []): array
    {
        try {
            $response = $this->client->get($path, ['query' => $query]);
            return json_decode($response->getBody()->getContents(), true);
        } catch (GuzzleException $e) {
            Log::error("Pterodactyl GET {$path} failed", ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    private function post(string $path, array $body): array
    {
        try {
            $response = $this->client->post($path, ['json' => $body]);
            $content  = $response->getBody()->getContents();
            return $content ? json_decode($content, true) : [];
        } catch (GuzzleException $e) {
            Log::error("Pterodactyl POST {$path} failed", [
                'error'  => $e->getMessage(),
                'body'   => $body,
                'response' => method_exists($e, 'getResponse') && $e->getResponse()
                    ? $e->getResponse()->getBody()->getContents()
                    : null,
            ]);
            throw $e;
        }
    }

    private function delete(string $path): void
    {
        try {
            $this->client->delete($path);
        } catch (GuzzleException $e) {
            Log::error("Pterodactyl DELETE {$path} failed", ['error' => $e->getMessage()]);
            throw $e;
        }
    }
}
