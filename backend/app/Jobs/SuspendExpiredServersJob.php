<?php

namespace App\Jobs;

use App\Models\ActivityLog;
use App\Models\Notification;
use App\Models\Server;
use App\Services\PterodactylService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SuspendExpiredServersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function handle(PterodactylService $pterodactyl): void
    {
        $servers = Server::where('status', Server::STATUS_ACTIVE)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<', now())
            ->with('user')
            ->get();

        foreach ($servers as $server) {
            try {
                if ($server->pterodactyl_server_id) {
                    $pterodactyl->suspendServer($server->pterodactyl_server_id);
                }

                $server->update([
                    'status'       => Server::STATUS_SUSPENDED,
                    'suspended_at' => now(),
                ]);

                Notification::create([
                    'user_id' => $server->user_id,
                    'type'    => 'server_suspended',
                    'title'   => 'Server Suspended',
                    'message' => "Your server \"{$server->name}\" has been suspended due to expiration. Renew to reactivate.",
                    'data'    => ['server_id' => $server->id],
                ]);

                ActivityLog::record(null, 'server_suspended_auto', 'server', $server->id);
            } catch (\Throwable $e) {
                Log::error("Failed to suspend server {$server->id}", ['error' => $e->getMessage()]);
            }
        }
    }
}
