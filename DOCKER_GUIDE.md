# 🐳 English Mama — Production Docker & PostgreSQL Deployment Guide

This guide explains how to deploy the entire **English Mama** stack on any live Linux server (Ubuntu, Debian, CentOS, AWS EC2, DigitalOcean, Hetzner, etc.) using Docker Compose.

---

## 🏗️ Architecture Stack Overview

```
                         Internet (HTTPS / HTTP)
                                   │
                                   ▼
                      ┌─────────────────────────┐
                      │    Nginx 1.27 Alpine    │ (Port 80 / 443)
                      └────────────┬────────────┘
                                   │ FastCGI (port 9000)
                                   ▼
          ┌─────────────────────────────────────────────────┐
          │      PHP 8.3 FPM + Inertia SSR (Supervisor)     │
          │  ├── PHP-FPM (FastCGI :9000)                    │
          │  ├── Inertia SSR Server (Node.js :13714)        │
          │  └── Laravel Queue Worker (Database Queue)      │
          └────────────┬────────────────────────┬───────────┘
                       │                        │
       PostgreSQL      │                        │
       Connection      ▼                        ▼
  ┌─────────────────────────┐         ┌─────────────────────────┐
  │   PostgreSQL 16 Alpine  │◄────────┤        pgAdmin 4        │
  │   (Port 5432 - Internal)│         │       (Port 5050)       │
  └─────────────────────────┘         └─────────────────────────┘
```

---

## 🚀 Quick Start Deployment (3 Steps)

### Step 1: Copy Project to Server & Setup Environment File

On your server terminal:

```bash
# Clone or upload your repository
git clone <your-repo-url> englishmama
cd englishmama

# Copy the docker environment template
cp .env.docker.example .env
```

Review or customize your passwords in `.env`:

- `DB_PASSWORD`: Set a strong PostgreSQL password (e.g. `MySuperSecretPass2026!`).
- `PGADMIN_PASSWORD`: Password to log in to pgAdmin GUI.
- `APP_URL`: Your live domain (e.g. `https://englishmama.co.uk` or `http://your-server-ip`).

---

### Step 2: Build & Start All Containers

Run:

```bash
docker compose up -d --build
```

**What happens automatically:**

1. **Node builder stage** compiles both client assets (`public/build`) and SSR bundle (`bootstrap/ssr`).
2. **PHP container** installs all PostgreSQL extensions (`pdo_pgsql`, `pgsql`, `intl`, `bcmath`, `zip`, `opcache`).
3. **Database container** starts PostgreSQL 16 and initializes database `englishmama`.
4. **Auto-entrypoint script**:
    - Waits for PostgreSQL to become fully ready.
    - Automatically runs `php artisan migrate --force`.
    - Automatically seeds the database if empty (`EnglishMamaSeeder`).
    - Caches configuration, routes, and views for maximum performance.
    - Starts Supervisor which runs PHP-FPM, Inertia SSR, and Queue Workers.
5. **Nginx container** starts serving on Port 80.
6. **pgAdmin container** starts on Port 5050.

---

### Step 3: Access Your Services

| Service             | URL                                 | Credentials                                                                                |
| :------------------ | :---------------------------------- | :----------------------------------------------------------------------------------------- |
| **Main Website**    | `http://<your-server-ip>`           | Public                                                                                     |
| **Admin Dashboard** | `http://<your-server-ip>/dashboard` | Log in via Google or register                                                              |
| **pgAdmin 4 GUI**   | `http://<your-server-ip>:5050`      | Email: `support@englishmama.network`<br>Password: the `PGADMIN_PASSWORD` you set in `.env` |

> 💡 **Tip:** When you open pgAdmin, **"English Mama Production PostgreSQL"** is already pre-configured in the server list! Just enter your `DB_PASSWORD` to connect and view all tables (`stories`, `packages`, `learning_materials`, `orders`, `bookings`).

---

## 🛠️ Useful Day-to-Day Docker Commands

### View Live Logs

```bash
# View all container logs
docker compose logs -f

# View application and SSR logs only
docker compose logs -f app

# View database logs
docker compose logs -f postgres
```

### Run Artisan Commands Inside Container

```bash
# Run seeder manually
docker compose exec app php artisan db:seed --class=EnglishMamaSeeder

# Clear / Rebuild caches
docker compose exec app php artisan optimize:clear
docker compose exec app php artisan optimize

# Open Laravel Tinker
docker compose exec app php artisan tinker
```

### Direct PostgreSQL CLI Access

```bash
docker compose exec postgres psql -U englishmama -d englishmama
```

### Backup Database (SQL Dump)

```bash
docker compose exec -T postgres pg_dump -U englishmama englishmama > backup_$(date +%F).sql
```

### Restore Database

```bash
cat backup_2026-11-23.sql | docker compose exec -T postgres psql -U englishmama englishmama
```

### Restart All Services

```bash
docker compose restart
```

### Stop All Services

```bash
docker compose down
```

---

## 🔒 Free HTTPS / SSL with Let's Encrypt (Certbot)

To add free SSL certificates for your custom domain (e.g. `englishmama.co.uk`):

1. Install Certbot on host:
    ```bash
    sudo apt update && sudo apt install -y certbot
    ```
2. Generate certificate in standalone mode:
    ```bash
    # Temporarily stop nginx container
    docker compose stop web

    # Issue certificate
    sudo certbot certonly --standalone -d englishmama.co.uk -d www.englishmama.co.uk

    # Restart containers
    docker compose start web
    ```
3. Mount the certificate folder into Nginx by updating `docker-compose.yml`:
    ```yaml
    web:
        volumes:
            - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
            - storage_data:/var/www/html/storage:ro
            - /etc/letsencrypt:/etc/letsencrypt:ro
    ```
4. In `docker/nginx/default.conf`, add the SSL server block:
    ```nginx
    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/englishmama.co.uk/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/englishmama.co.uk/privkey.pem;
    ```
