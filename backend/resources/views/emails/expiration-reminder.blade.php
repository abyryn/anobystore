<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; background:#0f0f0f; color:#e0e0e0; margin:0; padding:0; }
        .container { max-width:600px; margin:40px auto; background:#1a1a2e; border-radius:12px; overflow:hidden; }
        .header { background:linear-gradient(135deg,#dc2626,#b91c1c); padding:32px; text-align:center; }
        .header h1 { color:#fff; margin:0; font-size:24px; }
        .body { padding:32px; }
        .days { font-size:48px; color:#f87171; font-weight:bold; text-align:center; padding:8px; }
        .btn { display:inline-block; background:#7c3aed; color:#fff; padding:12px 28px; border-radius:8px; text-decoration:none; font-weight:bold; }
        .footer { padding:20px 32px; font-size:12px; color:#666; border-top:1px solid #2a2a4a; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>⚠️ Server Expiring Soon</h1>
    </div>
    <div class="body">
        <p>Your Minecraft server <strong>"{{ $server->name }}"</strong> is expiring in:</p>
        <div class="days">{{ $daysLeft }} Day(s)</div>
        <p>Expiration date: <strong>{{ $server->expires_at?->format('d M Y') }}</strong></p>
        <p>Renew now to keep your server running without interruption.</p>
        <a href="{{ config('app.frontend_url') }}/dashboard/servers/{{ $server->id }}" class="btn">Renew Now</a>
    </div>
    <div class="footer">&copy; {{ date('Y') }} Minecraft Hosting</div>
</div>
</body>
</html>
