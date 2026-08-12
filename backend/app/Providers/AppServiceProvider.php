<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(\App\Services\PterodactylService::class);
        $this->app->singleton(\App\Services\ProvisioningService::class);
    }

    public function boot(): void
    {
        //
    }
}
