FROM php:8.3-cli-alpine AS node-builder

WORKDIR /app

RUN apk add --no-cache nodejs npm git unzip
COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer

# PHP dependencies first (wayfinder needs artisan + vendor)
COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-scripts --no-autoloader --ignore-platform-reqs

# JS dependencies
COPY package*.json ./
RUN npm ci --legacy-peer-deps

# Full source, then finish composer
COPY . .
RUN composer dump-autoload --no-interaction --ignore-platform-reqs

# Dummy env so artisan can boot during the build
ENV APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=
ENV APP_ENV=production

# Build both client bundle and SSR bundle
RUN npm run build:ssr