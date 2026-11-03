FROM php:8.3-apache

# PostgreSQL driver for PDO
RUN apt-get update \
 && apt-get install -y --no-install-recommends libpq-dev \
 && docker-php-ext-install pdo_pgsql \
 && rm -rf /var/lib/apt/lists/*

# Production PHP settings: errors go to the log, never to visitors
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/apache.conf /etc/apache2/conf-available/anime-world.conf
RUN a2enmod headers && a2enconf anime-world

# Copy only what the site serves (not Dockerfile, sql, docs)
COPY index.php login.php register.php watch.php profile.php logout.php save_progress.php get_progress.php /var/www/html/
COPY includes /var/www/html/includes
COPY assets /var/www/html/assets
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
