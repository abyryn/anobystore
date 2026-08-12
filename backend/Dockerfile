FROM php:8.2-fpm-alpine

WORKDIR /var/www/html

RUN apk add --no-cache \
    git curl zip unzip libzip-dev libpng-dev oniguruma-dev \
    mysql-client supervisor redis && \
    docker-php-ext-install pdo_mysql mbstring zip bcmath pcntl exif

COPY --from=composer:2.7 /usr/bin/composer /usr/bin/composer

COPY composer.json composer.lock* ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

COPY . .
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache && \
    chmod -R 775 storage bootstrap/cache && \
    chown -R www-data:www-data storage bootstrap/cache && \
    composer dump-autoload --no-dev --optimize

EXPOSE 9000
CMD ["php-fpm"]