<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerAdminController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::role('customer')
            ->withCount(['orders', 'servers'])
            ->orderByDesc('created_at');

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhere('username', 'like', '%' . $request->search . '%');
            });
        }

        $customers = $query->paginate(20)->through(fn ($user) => [
            'id'                => $user->id,
            'name'              => $user->name,
            'email'             => $user->email,
            'username'          => $user->username,
            'orders_count'      => $user->orders_count,
            'servers_count'     => $user->servers_count,
            'email_verified_at' => $user->email_verified_at,
            'created_at'        => $user->created_at,
        ]);

        return response()->json($customers);
    }

    public function show(int $id): JsonResponse
    {
        $user = User::with([
            'orders.items',
            'servers.product',
        ])->findOrFail($id);

        // Never expose password
        return response()->json([
            'data' => [
                'id'                    => $user->id,
                'name'                  => $user->name,
                'email'                 => $user->email,
                'username'              => $user->username,
                'pterodactyl_user_id'   => $user->pterodactyl_user_id,
                'email_verified_at'     => $user->email_verified_at,
                'created_at'            => $user->created_at,
                'orders'                => $user->orders,
                'servers'               => $user->servers,
            ],
        ]);
    }
}
