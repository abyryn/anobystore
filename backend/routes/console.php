<?php

use App\Jobs\DeleteExpiredServersJob;
use App\Jobs\SendExpirationRemindersJob;
use App\Jobs\SuspendExpiredServersJob;
use Illuminate\Support\Facades\Schedule;

Schedule::job(new SuspendExpiredServersJob())->hourly()->name('suspend-expired-servers')->withoutOverlapping();
Schedule::job(new DeleteExpiredServersJob())->daily()->name('delete-expired-servers')->withoutOverlapping();
Schedule::job(new SendExpirationRemindersJob())->dailyAt('09:00')->name('expiration-reminders')->withoutOverlapping();

// Clean up old expired unprocessed payment webhooks
Schedule::command('model:prune')->daily();
