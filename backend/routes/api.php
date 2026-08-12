<?php

use App\Http\Controllers\Api\Admin\CustomerAdminController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\OrderAdminController;
use App\Http\Controllers\Api\Admin\ProductAdminController;
use App\Http\Controllers\Api\Admin\ServerAdminController;
use App\Http\Controllers\Api\Admin\SettingsAdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ServerController;
use App\Http\Controllers\Api\WebhookController;
use Illuminate\Support\Facades\Route;

// ─── Public ───────────────────────────────────────────────────────────────────

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])
        ->middleware('throttle:10,1');
    Route::post('login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1');
    Route::post('forgot-password', [AuthController::class, 'forgotPassword'])
        ->middleware('throttle:5,5');
    Route::post('reset-password', [AuthController::class, 'resetPassword'])
        ->middleware('throttle:5,5');
});

// Products — public
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{slug}', [ProductController::class, 'show']);

// Payment webhooks — public but signature-verified
Route::post('webhooks/payment/{provider}', [WebhookController::class, 'handle'])
    ->middleware('throttle:100,1');

// ─── Authenticated ────────────────────────────────────────────────────────────

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Orders
    Route::get('orders', [OrderController::class, 'index']);
    Route::post('orders', [OrderController::class, 'store'])
        ->middleware('throttle:5,1');
    Route::get('orders/{id}', [OrderController::class, 'show']);
    Route::post('orders/{id}/payment', [OrderController::class, 'createPayment']);

    // Servers
    Route::get('servers', [ServerController::class, 'index']);
    Route::get('servers/{id}', [ServerController::class, 'show']);
    Route::post('servers/{id}/renew', [ServerController::class, 'renew']);

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index']);
    Route::patch('notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::post('notifications/read-all', [NotificationController::class, 'markAllRead']);

    // ─── Admin ────────────────────────────────────────────────────────────────

    Route::middleware('admin')->prefix('admin')->group(function () {
        // Dashboard
        Route::get('dashboard', [DashboardController::class, 'stats']);

        // Products
        Route::get('products', [ProductAdminController::class, 'index']);
        Route::post('products', [ProductAdminController::class, 'store']);
        Route::put('products/{id}', [ProductAdminController::class, 'update']);
        Route::delete('products/{id}', [ProductAdminController::class, 'destroy']);
        Route::patch('products/{id}/toggle', [ProductAdminController::class, 'toggle']);

        // Orders
        Route::get('orders', [OrderAdminController::class, 'index']);
        Route::get('orders/{id}', [OrderAdminController::class, 'show']);
        Route::post('orders/{id}/retry-provisioning', [OrderAdminController::class, 'retryProvisioning']);
        Route::post('orders/{id}/cancel', [OrderAdminController::class, 'cancel']);

        // Customers
        Route::get('customers', [CustomerAdminController::class, 'index']);
        Route::get('customers/{id}', [CustomerAdminController::class, 'show']);

        // Servers
        Route::get('servers', [ServerAdminController::class, 'index']);
        Route::get('servers/{id}', [ServerAdminController::class, 'show']);
        Route::post('servers/{id}/suspend', [ServerAdminController::class, 'suspend']);
        Route::post('servers/{id}/unsuspend', [ServerAdminController::class, 'unsuspend']);
        Route::delete('servers/{id}', [ServerAdminController::class, 'delete']);
        Route::post('servers/{id}/reprovision', [ServerAdminController::class, 'reprovision']);

        // Settings
        Route::get('settings/pterodactyl', [SettingsAdminController::class, 'getPterodactylConfig']);
        Route::post('settings/pterodactyl', [SettingsAdminController::class, 'savePterodactylConfig']);
        Route::post('settings/pterodactyl/test', [SettingsAdminController::class, 'testPterodactylConnection']);
        Route::get('settings/payment', [SettingsAdminController::class, 'getPaymentConfig']);
        Route::post('settings/payment', [SettingsAdminController::class, 'savePaymentConfig']);

        // Logs
        Route::get('logs/activity', [SettingsAdminController::class, 'activityLogs']);
    });
});
