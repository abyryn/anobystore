<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; background:#0f0f0f; color:#e0e0e0; margin:0; padding:0; }
        .container { max-width:600px; margin:40px auto; background:#1a1a2e; border-radius:12px; overflow:hidden; }
        .header { background:linear-gradient(135deg,#d97706,#b45309); padding:32px; text-align:center; }
        .header h1 { color:#fff; margin:0; font-size:24px; }
        .body { padding:32px; }
        .amount { font-size:32px; color:#fbbf24; font-weight:bold; text-align:center; padding:16px; }
        .btn { display:inline-block; background:#d97706; color:#fff; padding:12px 28px; border-radius:8px; text-decoration:none; font-weight:bold; }
        .footer { padding:20px 32px; font-size:12px; color:#666; border-top:1px solid #2a2a4a; }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>💳 Complete Your Payment</h1>
    </div>
    <div class="body">
        <p>Your order <strong>#{{ $order->order_number }}</strong> is waiting for payment.</p>
        <div class="amount">Rp{{ number_format($order->total, 0, ',', '.') }}</div>
        <p>Payment link expires: <strong>{{ $payment->expired_at?->format('d M Y H:i') }}</strong></p>
        <a href="{{ $payment->payment_url }}" class="btn">Pay Now</a>
    </div>
    <div class="footer">&copy; {{ date('Y') }} Minecraft Hosting</div>
</div>
</body>
</html>
