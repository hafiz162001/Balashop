FROM php:8.4-fpm-alpine

# Install system dependencies & PostgreSQL dev libraries
RUN apk update && apk add --no-cache \
    postgresql-dev \
    libzip-dev \
    icu-dev \
    git \
    curl \
    unzip \
    libpng-dev \
    oniguruma-dev

# Install PHP extensions
RUN docker-php-ext-install \
    pdo_pgsql \
    pgsql \
    bcmath \
    intl \
    opcache \
    pcntl

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /var/www/html

# Copy php configuration
COPY ./docker/php.ini /usr/local/etc/php/conf.d/custom.ini

# Copy application source code
COPY . .

# Set permissions
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

EXPOSE 9000

CMD ["php-fpm"]
