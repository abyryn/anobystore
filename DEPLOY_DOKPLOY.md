# Panduan Deployment Minecraft Hosting Platform di Dokploy

Panduan ini menjelaskan langkah demi langkah untuk mempublikasikan (*deploy*) aplikasi **Minecraft Hosting & Auto Provisioning Platform** ke VPS menggunakan **Dokploy** (PaaS berbasis Docker & Traefik).

---

## 📋 Persyaratan Sebelum Deploy

1. **VPS Linux**: Ubuntu 20.04 / 22.04 / 24.04 LTS (Minimal RAM 2 GB, direkomendasikan 4 GB).
2. **Dokploy Terinstall**: Dokploy sudah berjalan di VPS Anda (Install via `curl -sSL https://dokploy.com/install.sh | sh`).
3. **Domain & DNS**:
   - Subdomain/Domain utama diarahkan (*A Record*) ke IP VPS Anda.
   - Contoh: `hosting.domainanda.com` -> `103.xxx.xxx.xxx`
4. **Repository Git**: Kode proyek sudah di-push ke GitHub / GitLab.

---

## 🚀 Langkah 1: Buat Project & Service di Dokploy

1. Login ke Dashboard **Dokploy** Anda.
2. Klik tombol **Projects** di menu navigasi sebelah kiri -> Klik **Create Project**.
   - **Project Name**: `Minecraft Hosting`
3. Di dalam project yang baru dibuat, klik **Create Service** -> Pilih **Compose**.
   - **Service Name**: `mc-hosting-stack`

---

## ⚙️ Langkah 2: Konfigurasi Provider & Repository Git

1. Pilih Provider: **GitHub / GitLab** (atau Git Repository publik/privat Anda).
2. Masukkan URL Repository, Branch (misal: `main`), dan Path Docker Compose:
   - **Compose Path**: `minecraft-hosting/docker-compose.yml` (atau `./docker-compose.yml` jika root repo berada di folder `minecraft-hosting`).

---

## 🔑 Langkah 3: Konfigurasi Environment Variables (.env)

Masuk ke tab **Environment** pada service Compose di Dokploy, lalu masukkan konfigurasi variabel berikut:

```env
# ─── APP CONFIG ───
APP_NAME="Minecraft Hosting"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://hosting.domainanda.com

# ─── DATABASE (MySQL Container) ───
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=minecraft_hosting
DB_USERNAME=mcuser
DB_PASSWORD=GantiPasswordDbYangKuat123!
MYSQL_ROOT_PASSWORD=GantiRootPasswordKuat123!

# ─── REDIS ───
REDIS_HOST=redis
REDIS_PASSWORD=GantiPasswordRedisKuat123!
REDIS_PORT=6379

# ─── QUEUE & CACHE ───
BROADCAST_DRIVER=log
CACHE_DRIVER=redis
FILESYSTEM_DISK=local
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
SESSION_LIFETIME=120

# ─── PTERODACTYL INTEGRATION ───
PTERODACTYL_URL=https://panel.pteroanda.com
PTERODACTYL_API_KEY=ptla_ganti_dengan_api_key_aplikasi_pterodactyl_anda

# ─── PAYMENT GATEWAY (MIDTRANS) ───
PAYMENT_PROVIDER=midtrans
PAYMENT_MERCHANT_ID=GantiMerchantID
PAYMENT_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxx
PAYMENT_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxx
PAYMENT_IS_PRODUCTION=false

# ─── MAIL SMTP ───
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailgun.org
MAIL_PORT=587
MAIL_USERNAME=postmaster@domainanda.com
MAIL_PASSWORD=gantipasswordmail
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@domainanda.com"
MAIL_FROM_NAME="${APP_NAME}"

# ─── FRONTEND CONFIG ───
VITE_API_TARGET=http://nginx:80
```

---

## 🌐 Langkah 4: Pengaturan Domain & Port Traefik Dokploy

Dokploy menggunakan **Traefik** secara bawaan untuk mengelola SSL (HTTPS) dan Routing Domain.

1. Di tab **Domains** pada Service Compose Dokploy:
2. Klik **Add Domain**:
   - **Host**: `hosting.domainanda.com`
   - **Service Name**: Pilih container Frontend (`mc_frontend` atau `frontend`)
   - **Container Port**: `80`
   - **HTTPS / SSL**: Centang **Enable HTTPS / LetsEncrypt** untuk SSL Otomatis.

---

## 🔨 Langkah 5: Deploy & Migrasi Database Pertama Kali

1. Klik tombol **Deploy** di bagian atas kanan Dokploy.
2. Tunggu proses build & pull container selesai sampai status berubah menjadi **Running**.
3. Buka tab **Terminal** (atau SSH ke VPS) untuk container `mc_app` (Laravel Backend) dan jalankan command inisialisasi:

```bash
# 1. Generate App Key Laravel
docker exec -it mc_app php artisan key:generate

# 2. Migrasi Database Produksi
docker exec -it mc_app php artisan migrate --force

# 3. Seed Data Awal (Role, Admin & Paket Default)
docker exec -it mc_app php artisan db:seed --force

# 4. Cache Konfigurasi & Route untuk Performa Produksi
docker exec -it mc_app php artisan config:cache
docker exec -it mc_app php artisan route:cache
docker exec -it mc_app php artisan view:cache
```

---

## 👤 Akun Admin Default & Penyesuaian Pterodactyl

Setelah `db:seed` selesai dijalankan:
* **URL Login Admin**: `https://hosting.domainanda.com/login`
* **Email Admin**: `admin@minecrafthosting.com`
* **Password**: `Admin@123456` *(Wajib segera diganti setelah login pertama)*

### Pengaturan Pterodactyl di Admin Panel:
1. Masuk ke menu `/admin/settings`.
2. Isi **Pterodactyl Panel URL** & **Application API Key** (`ptla_...`).
3. Tekan **Test Connection** untuk memastikan Laravel terhubung ke Pterodactyl.
4. Sesuaikan ID Nest / Egg / Node di menu **Admin -> Products** agar sesuai dengan ID di Pterodactyl Panel Anda.

---

## 🔄 Otomatisasi Auto-Deploy (CI/CD Webhook)

Untuk mengaktifkan auto-deploy saat Anda melakukan `git push`:
1. Masuk ke tab **Deployments / Webhook** di Dokploy.
2. Salin URL **Webhook Deployment**.
3. Di repository GitHub Anda -> **Settings** -> **Webhooks** -> **Add webhook**:
   - **Payload URL**: Tempel Webhook Dokploy.
   - **Content type**: `application/json`
   - **Events**: `Just the push event`.

Setiap kali Anda melakukan update kode ke repository, Dokploy akan otomatis melakukan re-deploy aplikasi secara aman tanpa downtime!
