<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; background:#0f0f0f; color:#e0e0e0; margin:0; padding:0; }
        .container { max-width:600px; margin:40px auto; background:#1a1a2e; border-radius:12px; overflow:hidden; }
        .header { background:linear-gradient(135deg,#16a34a,#15803d); padding:32px; text-align:center; }
        .header h1 { color:#fff; margin:0; font-size:24px; }
        .body { padding:32px; }
        .info-box { background:#0f3460; border-radius:8px; padding:20px; margin:16px 0; }
        .info-row { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #1a4a7a; }
        .info-row:last-child { border-bottom:none; }
        .info-label { color:#94a3b8; font-size:13px; }
        .info-value { color:#e2e8f0; font-weight:bold; }
        .address { font-size:20px; color:#4ade80; font-family:monospace; text-align:center; padding:16px; background:#0a2a1a; border-radius:8px; margin:16px 0; }
        .btn { display:inline-block; background:#7c3aed; color:#fff; padding:12px 28px; border-radius:8px; text-decoration:none; font-weight:bold; }
        .footer { padding:20px 32px; font-size:12px; color:#666; border-top:1px solid #2a2a4a; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>✅ Your Minecraft Server is Ready!</h1>
    </div>
    <div class="body">
        <h2>Server Ready!</h2>
        <p>Great news — your Minecraft server has been created and is ready to play!</p>

        <div class="address">{{ $server->address }}</div>

        <div class="info-box">
            <div class="info-row">
                <span class="info-label">Server Name</span>
                <span class="info-value">{{ $server->name }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Software</span>
                <span class="info-value">{{ ucfirst($server->software) }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Version</span>
                <span class="info-value">{{ $server->minecraft_version }}</span>
            </div>
            @if($server->product)
            <div class="info-row">
                <span class="info-label">RAM</span>
                <span class="info-value">{{ $server->product->ram }} GB</span>
            </div>
            <div class="info-row">
                <span class="info-label">CPU</span>
                <span class="info-value">{{ $server->product->cpu }}%</span>
            </div>
            <div class="info-row">
                <span class="info-label">Storage</span>
                <span class="info-value">{{ $server->product->disk }} GB</span>
            </div>
            @endif
            <div class="info-row">
                <span class="info-label">Expires</span>
                <span class="info-value">{{ $server->expires_at?->format('d M Y') }}</span>
            </div>
        </div>

        <a href="{{ $server->pterodactyl_panel_url }}" class="btn">Open Panel</a>
    </div>
    <div class="footer">
        &copy; {{ date('Y') }} Minecraft Hosting. Manage your server at
        <a href="{{ config('app.frontend_url') }}/dashboard" style="color:#7c3aed;">your dashboard</a>.
    </div>
</div>
</body>
</html>
