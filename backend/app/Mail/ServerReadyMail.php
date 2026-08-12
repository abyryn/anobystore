<?php

namespace App\Mail;

use App\Models\Server;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ServerReadyMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Server $server) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your Minecraft Server is Ready!');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.server-ready');
    }
}
