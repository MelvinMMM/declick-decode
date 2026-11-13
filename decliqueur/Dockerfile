FROM php:8.2-apache
RUN apt-get update && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*
RUN a2enmod rewrite headers
RUN echo 'ServerName localhost' >> /etc/apache2/apache2.conf
COPY . /var/www/html/decliqueur/
RUN chown -R www-data:www-data /var/www/html/decliqueur
