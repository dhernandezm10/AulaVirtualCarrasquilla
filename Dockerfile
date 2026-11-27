FROM php:8.3-fpm-bookworm AS moodle

ARG MOODLE_BRANCH=MOODLE_405_STABLE

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates curl git gosu libcurl4-openssl-dev libfreetype6-dev \
        libicu-dev libjpeg62-turbo-dev libonig-dev libpng-dev libxml2-dev \
        libzip-dev unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j"$(nproc)" curl exif gd intl mbstring mysqli opcache soap zip \
    && rm -rf /var/lib/apt/lists/*

RUN git clone --depth 1 --branch "${MOODLE_BRANCH}" \
        https://github.com/moodle/moodle.git /var/www/html \
    && curl --fail --location --silent --show-error \
        https://download.moodle.org/download.php/direct/langpack/4.5/es.zip \
        --output /tmp/es.zip \
    && mkdir -p /opt/moodle-lang \
    && unzip -q /tmp/es.zip -d /opt/moodle-lang \
    && rm /tmp/es.zip

COPY --chown=www-data:www-data theme/carrasquilla /var/www/html/theme/carrasquilla
COPY --chown=www-data:www-data local/carrasquilla /var/www/html/local/carrasquilla
COPY --chown=www-data:www-data assets/photos /var/www/html/theme/carrasquilla/pix/photos
COPY --chown=www-data:www-data assets/logos /var/www/html/theme/carrasquilla/pix/logos
COPY --chown=www-data:www-data assets/fonts /var/www/html/theme/carrasquilla/pix/fonts
COPY docker/prepare-moodle.php /usr/local/bin/prepare-moodle.php
COPY docker/seed-courses.php /usr/local/bin/seed-courses.php
COPY docker/entrypoint.sh /usr/local/bin/carrasquilla-entrypoint

RUN chmod 0755 /usr/local/bin/carrasquilla-entrypoint \
    && mkdir -p /var/moodledata \
    && chown -R www-data:www-data /var/www/html /var/moodledata

EXPOSE 9000
ENTRYPOINT ["/usr/local/bin/carrasquilla-entrypoint"]
CMD ["php-fpm"]

FROM nginx:stable-alpine AS nginx

COPY --from=moodle /var/www/html /var/www/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
