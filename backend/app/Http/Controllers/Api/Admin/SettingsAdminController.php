<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Setting;
use App\Services\PterodactylService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;

class SettingsAdminController extends Controller
{
    // ─── Pterodactyl ──────────────────────────────────────────────────────────

    public function getPterodactylConfig(): JsonResponse
    {
        return response()->json([
            'data' => [
                'url'           => Setting::get('pterodactyl_url', ''),
                'api_key_set'   => (bool) Setting::get('pterodactyl_api_key', ''),
                'default_node'  => Setting::get('pterodactyl_default_node', ''),
                'default_nest'  => Setting::get('pterodactyl_default_nest', ''),
                'default_egg'   => Setting::get('pterodactyl_default_egg', ''),
            ],
        ]);
    }

    public function savePterodactylConfig(Request $request): JsonResponse
    {
        $request->validate([
            'url'         => ['required', 'url'],
            'api_key'     => ['nullable', 'string', 'min:10'],
            'default_node'=> ['nullable', 'integer'],
            'default_nest'=> ['nullable', 'integer'],
            'default_egg' => ['nullable', 'integer'],
        ]);

        Setting::set('pterodactyl_url', $request->url);
        if ($request->filled('api_key')) {
            Setting::set('pterodactyl_api_key', $request->api_key);
        }
        Setting::set('pterodactyl_default_node', $request->default_node ?? '');
        Setting::set('pterodactyl_default_nest', $request->default_nest ?? '');
        Setting::set('pterodactyl_default_egg', $request->default_egg ?? '');

        ActivityLog::record($request->user()->id, 'admin_pterodactyl_config_updated', 'setting', null);

        return response()->json(['message' => 'Pterodactyl configuration saved.']);
    }

    public function testPterodactylConnection(): JsonResponse
    {
        $service = app(PterodactylService::class);
        $ok      = $service->testConnection();

        return response()->json([
            'connected' => $ok,
            'message'   => $ok ? 'Connection successful.' : 'Connection failed. Check URL and API key.',
        ]);
    }

    // ─── Payment ──────────────────────────────────────────────────────────────

    public function getPaymentConfig(): JsonResponse
    {
        return response()->json([
            'data' => [
                'provider'       => Setting::get('payment_provider', 'midtrans'),
                'environment'    => Setting::get('payment_environment', 'sandbox'),
                'api_key_set'    => (bool) Setting::get('payment_api_key', ''),
                'secret_key_set' => (bool) Setting::get('payment_secret_key', ''),
                'merchant_id'    => Setting::get('payment_merchant_id', ''),
            ],
        ]);
    }

    public function savePaymentConfig(Request $request): JsonResponse
    {
        $request->validate([
            'provider'        => ['required', 'in:midtrans,xendit,tripay,duitku'],
            'environment'     => ['required', 'in:sandbox,production'],
            'api_key'         => ['nullable', 'string'],
            'secret_key'      => ['nullable', 'string'],
            'merchant_id'     => ['nullable', 'string'],
            'webhook_secret'  => ['nullable', 'string'],
        ]);

        Setting::set('payment_provider', $request->provider);
        Setting::set('payment_environment', $request->environment);
        if ($request->filled('api_key')) {
            Setting::set('payment_api_key', $request->api_key);
        }
        if ($request->filled('secret_key')) {
            Setting::set('payment_secret_key', $request->secret_key);
        }
        if ($request->filled('merchant_id')) {
            Setting::set('payment_merchant_id', $request->merchant_id);
        }
        if ($request->filled('webhook_secret')) {
            Setting::set('payment_webhook_secret', $request->webhook_secret);
        }

        ActivityLog::record($request->user()->id, 'admin_payment_config_updated', 'setting', null);

        return response()->json(['message' => 'Payment configuration saved.']);
    }

    // ─── Activity Logs ────────────────────────────────────────────────────────

    public function activityLogs(Request $request): JsonResponse
    {
        $logs = \App\Models\ActivityLog::with('user')
            ->when($request->filled('action'), fn ($q) => $q->where('action', 'like', '%' . $request->action . '%'))
            ->orderByDesc('created_at')
            ->paginate(50);

        return response()->json($logs);
    }
}
