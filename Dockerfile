# ------------------------
# Stage 1: Node / Vite
# ------------------------
FROM node:24-alpine AS node-builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

# Copy full source 
COPY . .

# Build assets
RUN npm run build


# ------------------------
# Stage 2: PHP / Laravel
# ------------------------
FROM php:8.4-fpm


RUN apt-get update && apt-get install -y \
    zip unzip git curl ghostscript \
    librdkafka-dev \
    libpng-dev \
    libjpeg-dev \
    libwebp-dev \
    libfreetype6-dev \
    libonig-dev \
    libxml2-dev \
    libmagickwand-dev \
    libicu-dev \
    libzip-dev \
    zlib1g-dev \
    libpq-dev \
    && docker-php-ext-configure gd \
        --with-freetype \
        --with-jpeg \
        --with-webp \
    && docker-php-ext-configure zip --with-zip \
    && docker-php-ext-install \
        zip \
        pdo \
        pdo_mysql \
        pdo_pgsql \
        pgsql \
        mbstring \
        exif \
        pcntl \
        bcmath \
        gd \
        intl \
    && pecl install imagick \
    && docker-php-ext-enable imagick \
    && apt-get clean \
    && pecl install rdkafka-6.0.5 \
    && docker-php-ext-enable rdkafka \
    && rm -rf /var/lib/apt/lists/*

RUN apt-get update && apt-get install -y libssl-dev \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install Node 24 inside PHP container
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y nodejs


COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

# Install PHP dependencies
COPY composer.json composer.lock ./
RUN composer install --optimize-autoloader --no-scripts

# Copy full application (owned by www-data right away, avoids a slow second chown pass)
COPY --chown=www-data:www-data . .

# Node modules + built assets from node stage
COPY --from=node-builder /app/node_modules /var/www/node_modules
COPY --from=node-builder /app/public/build /var/www/public/build


RUN mkdir -p storage/framework/{cache,sessions,views} \
    storage/logs \
    bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# PHP memory & large upload limits (500MB+)
RUN printf "memory_limit=512M\nfile_uploads=On\nupload_max_filesize=512M\npost_max_size=550M\nmax_execution_time=600\nmax_input_time=600\n" > /usr/local/etc/php/conf.d/uploads.ini

CMD ["php-fpm"]