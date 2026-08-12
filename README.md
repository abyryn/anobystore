# Minecraft Hosting Platform

Automated Minecraft server hosting platform — customers order a plan, pay via Midtrans, and their server is provisioned on Pterodactyl automatically.

## Stack

| Layer     | Technology                                  |
|-----------|---------------------------------------------|
| Backend   | Laravel 11, PHP 8.2, MySQL 8, Redis         |
| Frontend  | React 18, TypeScript, Tailwind CSS, Vite    |
| Infra     | Docker, Nginx, Pterodactyl Panel            |
| Queue     | Laravel Queue (Redis driver)                |
| Payments  | Midtrans (extensible to Xendit/Tripay)      |

## Quick Start (Docker)

`ash
# 1. Clone and configure
cp backend/.env.example backend/.env

# 2. Fill in your .env values (DB, Redis, Pterodactyl, Payment)
nano backend/.env

# 3. Start services
docker compose up -d

# 4. Run migrations + seed
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed

# 5. Build frontend
docker compose run --rm frontend
# Copy dist/ to backend/public/ or serve via separate static host
`

## Manual Setup (VPS)

`ash
# Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link

# Frontend
cd ../frontend
npm install
npm run build
# Serve dist/ via Nginx

# Queue worker (use Supervisor)
php artisan queue:work --queue=provisioning,default --tries=4

# Scheduler (cron)
# * * * * * cd /path-to-project && php artisan schedule:run
`

## Architecture

`
INTERNET → Nginx → Laravel API → MySQL + Redis
                              ↓
                    Payment Gateway (Midtrans)
                              ↓
                    Pterodactyl API → Panel → Wings → Minecraft
`

## Admin Setup

1. Log in at /login with admin@minecrafthosting.com / Admin@123456
2. Go to /admin/settings → Configure Pterodactyl URL + API key
3. Test connection
4. Configure payment provider credentials
5. Update products with correct Nest/Egg IDs from your Pterodactyl panel

## Environment Variables

Key variables to set in backend/.env:

- APP_KEY — generate with php artisan key:generate
- DB_* — MySQL connection
- REDIS_* — Redis connection
- PTERODACTYL_URL — your panel URL
- PTERODACTYL_API_KEY — application API key (ptla_...)
- PAYMENT_PROVIDER — midtrans | xendit | tripay
- PAYMENT_SECRET_KEY — server/secret key
- PAYMENT_API_KEY — client/public key
- MAIL_* — SMTP credentials

## Security Notes

- Never commit .env to Git
- Pterodactyl API keys are never exposed to the frontend
- Webhooks are signature-verified before processing
- All provisioning is idempotent — duplicate webhooks are safe
- Passwords hashed with bcrypt, never logged