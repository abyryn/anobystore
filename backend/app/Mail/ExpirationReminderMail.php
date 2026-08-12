<?php

namespace App\Mail;

use App\Models\Server;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ExpirationReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Server $server,
        public int    $daysLeft
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "Your Minecraft Server Expires in {$this->daysLeft} Day(s)");
    }

    public function content(): Content
    {
        return new Content(view: 'emails.expiration-reminder');
    }
}
