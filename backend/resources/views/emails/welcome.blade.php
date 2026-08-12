<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; background:#0f0f0f; color:#e0e0e0; margin:0; padding:0; }
        .container { max-width:600px; margin:40px auto; background:#1a1a2e; border-radius:12px; overflow:hidden; }
        .header { background:linear-gradient(135deg,#7c3aed,#2563eb); padding:32px; text-align:center; }
        .header h1 { color:#fff; margin:0; font-size:24px; }
        .body { padding:32px; }
        .btn { display:inline-block; background:#7c3aed; color:#fff; padding:12px 28px; border-radius:8px; text-decoration:none; font-weight:bold; margin-top:16px; }
        .footer { padding:20px 32px; font-size:12px; color:#666; border-top:1px solid #2a2a4a; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>⚡ Welcome to Minecraft Hosting</h1>
    </div>
    <div class="body">
        <h2>Hi {{ $user->name }},</h2>
        <p>Welcome! Your account has been created successfully.</p>
        <p>You can now browse our hosting packages, order your Minecraft server, and manage everything from your dashboard.</p>
        <p>Username: <strong>{{ $user->username }}</strong></p>
        <a href="{{ config('app.frontend_url') }}/pricing" class="btn">Browse Packages</a>
    </div>
    <div class="footer">
        &copy; {{ date('Y') }} Minecraft Hosting. All rights reserved.
    </div>
</div>
</body>
</html>
