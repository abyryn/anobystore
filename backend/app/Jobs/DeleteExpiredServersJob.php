<?php

namespace App\Jobs;

use App\Models\ActivityLog;
use App\Models\Server;
use App\Services\PterodactylService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class DeleteExpiredServersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function handle(PterodactylService $pterodactyl): void
    {
        // Grace period in days (default 3)
        $graceDays = (int) config('app.server_grace_period_days', 3);

        $servers = Server::where('status', Server::STATUS_SUSPENDED)
            ->where('suspended_at', '<', now()->subDays($graceDays))
            ->get();

        foreach ($servers as $server) {
            try {
                if ($server->pterodactyl_server_id) {
                    $pterodactyl->deleteServer($server->pterodactyl_server_id, force: true);
                }

                $server->update(['status' => Server::STATUS_DELETED]);

                ActivityLog::record(null, 'server_deleted_auto', 'server', $server->id, [
                    'grace_days' => $graceDays,
                ]);
            } catch (\Throwable $e) {
                Log::error("Failed to delete server {$server->id}", ['error' => $e->getMessage()]);
            }
        }
    }
}
