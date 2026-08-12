<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\ProvisionServerJob;
use App\Models\ActivityLog;
use App\Models\Notification;
use App\Models\Server;
use App\Services\PterodactylService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServerAdminController extends Controller
{
    public function __construct(private readonly PterodactylService $pterodactyl) {}

    public function index(Request $request): JsonResponse
    {
        $query = Server::with(['user', 'product', 'node'])
            ->whereNotIn('status', [Server::STATUS_DELETED])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhereHas('user', fn ($u) => $u->where('email', 'like', '%' . $request->search . '%'));
            });
        }

        return response()->json($query->paginate(20));
    }

    public function show(int $id): JsonResponse
    {
        $server = Server::with(['user', 'product', 'node', 'order', 'provisioningLogs'])->findOrFail($id);
        return response()->json(['data' => $server]);
    }

    public function suspend(Request $request, int $id): JsonResponse
    {
        $server = Server::findOrFail($id);

        if ($server->pterodactyl_server_id) {
            $this->pterodactyl->suspendServer($server->pterodactyl_server_id);
        }

        $server->update([
            'status'       => Server::STATUS_SUSPENDED,
            'suspended_at' => now(),
        ]);

        Notification::create([
            'user_id' => $server->user_id,
            'type'    => 'server_suspended',
            'title'   => 'Server Suspended',
            'message' => "Your server \"{$server->name}\" has been suspended by an administrator.",
            'data'    => ['server_id' => $server->id],
        ]);

        ActivityLog::record($request->user()->id, 'admin_server_suspended', 'server', $server->id);

        return response()->json(['message' => 'Server suspended.']);
    }

    public function unsuspend(Request $request, int $id): JsonResponse
    {
        $server = Server::findOrFail($id);

        if ($server->pterodactyl_server_id) {
            $this->pterodactyl->unsuspendServer($server->pterodactyl_server_id);
        }

        $server->update([
            'status'       => Server::STATUS_ACTIVE,
            'suspended_at' => null,
        ]);

        Notification::create([
            'user_id' => $server->user_id,
            'type'    => 'server_unsuspended',
            'title'   => 'Server Unsuspended',
            'message' => "Your server \"{$server->name}\" has been reactivated.",
            'data'    => ['server_id' => $server->id],
        ]);

        ActivityLog::record($request->user()->id, 'admin_server_unsuspended', 'server', $server->id);

        return response()->json(['message' => 'Server unsuspended.']);
    }

    public function delete(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'confirm' => ['required', 'boolean', 'accepted'],
        ]);

        $server = Server::findOrFail($id);

        if ($server->pterodactyl_server_id) {
            $this->pterodactyl->deleteServer($server->pterodactyl_server_id, force: true);
        }

        $server->update(['status' => Server::STATUS_DELETED]);

        ActivityLog::record($request->user()->id, 'admin_server_deleted', 'server', $server->id);

        return response()->json(['message' => 'Server deleted.']);
    }

    public function reprovision(Request $request, int $id): JsonResponse
    {
        $server = Server::with('order')->findOrFail($id);

        // Reset provisioning state
        $server->update([
            'pterodactyl_server_id' => null,
            'identifier'            => null,
            'ip'                    => null,
            'port'                  => null,
            'status'                => Server::STATUS_PENDING,
            'provisioning_status'   => Server::PROV_WAITING,
        ]);

        ProvisionServerJob::dispatch($server->order_id)->onQueue('provisioning');

        ActivityLog::record($request->user()->id, 'admin_server_reprovision', 'server', $server->id);

        return response()->json(['message' => 'Reprovisioning job dispatched.']);
    }
}
