#!/bin/bash
set -e

echo "==> [English Mama] Starting container initialization..."

# 1. Wait for PostgreSQL to be healthy and ready
echo "==> Waiting for PostgreSQL at $DB_HOST:$DB_PORT..."
until pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USERNAME" -d "$DB_DATABASE" > /dev/null 2>&1; do
    echo "    PostgreSQL is unavailable - sleeping 1s..."
    sleep 1
done
echo "==> PostgreSQL is ready!"

# 2. Fix permissions on storage and bootstrap/cache
echo "==> Ensuring correct file permissions..."
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# 3. Run database migrations
echo "==> Running database migrations..."
php artisan migrate --force --no-interaction

# 4. Check if heavy seeder should run (if stories table is empty)
STORY_COUNT=$(php artisan tinker --execute="echo \App\Models\Story::count();" 2>/dev/null || echo "0")
if [ "$STORY_COUNT" = "0" ]; then
    echo "==> Empty database detected. Seeding initial English Mama content..."
    php artisan db:seed --class=EnglishMamaSeeder --force --no-interaction
fi

# 5. Optimize Laravel caches for production
echo "==> Caching Laravel configurations, routes, and views..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> [English Mama] Initialization complete! Starting Supervisor (PHP-FPM + Inertia SSR)..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
