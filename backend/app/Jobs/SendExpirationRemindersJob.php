<?php

namespace App\Jobs;

use App\Mail\ExpirationReminderMail;
use App\Models\Notification;
use App\Models\Server;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendExpirationRemindersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    // Days before expiry to send reminders
    private array $remindDays = [7, 3, 1];

    public function handle(): void
    {
        foreach ($this->remindDays as $days) {
            $servers = Server::where('status', Server::STATUS_ACTIVE)
                ->whereDate('expires_at', now()->addDays($days)->toDateString())
                ->with('user')
                ->get();

            foreach ($servers as $server) {
                // Avoid duplicate notifications per day per server
                $exists = Notification::where('user_id', $server->user_id)
                    ->where('type', "expiry_reminder_{$days}d")
                    ->where('data->server_id', $server->id)
                    ->whereDate('created_at', today())
                    ->exists();

                if ($exists) {
                    continue;
                }

                Notification::create([
                    'user_id' => $server->user_id,
                    'type'    => "expiry_reminder_{$days}d",
                    'title'   => "Server Expiring in {$days} Day(s)",
                    'message' => "Your server \"{$server->name}\" will expire in {$days} day(s). Renew now to keep it running.",
                    'data'    => ['server_id' => $server->id, 'days' => $days],
                ]);

                Mail::to($server->user->email)->queue(new ExpirationReminderMail($server, $days));
            }
        }
    }
}
