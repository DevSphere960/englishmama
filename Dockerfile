# ==============================================================================
# Multi-Stage Production Dockerfile for English Mama (Laravel + Inertia/Vue SSR)
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build Frontend Assets (Vite Client + Inertia SSR)
# ------------------------------------------------------------------------------
FROM node:20-alpine AS node-builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

# Build both client bundle and SSR bundle
RUN npm run build:ssr

# ------------------------------------------------------------------------------
# Stage 2: Production PHP 8.3 FPM Application Container
# ------------------------------------------------------------------------------
FROM php:8.3-fpm-alpine

# Set working directory
WORKDIR /var/www/html

# Install system dependencies, PostgreSQL client, Node.js for SSR, Supervisor, and tools
RUN apk add --no-cache \
    bash \
    curl \
    git \
    supervisor \
    postgresql-client \
    nodejs \
    npm \
    icu-data-full

# Install PHP Extension Installer helper
ADD --chmod=0755 https://github.com/mlocati/docker-php-extension-installer/releases/latest/download/install-php-extensions /usr/local/bin/

# Install required PHP extensions for Laravel + PostgreSQL + Inertia
RUN install-php-extensions \
    pdo_pgsql \
    pgsql \
    intl \
    bcmath \
    zip \
    opcache \
    gd \
    exif \
    pcntl

# Install Composer
COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer

# Copy application source code
COPY . /var/www/html

# Copy built frontend assets from Stage 1
COPY --from=node-builder /app/public/build /var/www/html/public/build
COPY --from=node-builder /app/bootstrap/ssr /var/www/html/bootstrap/ssr

# Install Composer production dependencies
RUN composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist

# Copy Docker configurations
COPY docker/php/local.ini /usr/local/etc/php/conf.d/local.ini
COPY docker/supervisor/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Set ownership and permissions for Laravel storage & cache
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Expose PHP-FPM (9000) and Inertia SSR (13714)
EXPOSE 9000 13714

# Run entrypoint script
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
