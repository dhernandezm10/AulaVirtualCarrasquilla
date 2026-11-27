#!/bin/sh
set -eu

mkdir -p /var/moodledata
chown www-data:www-data /var/moodledata
MOODLE_WWWROOT="${MOODLE_WWWROOT%/}"
if [ ! -f /var/moodledata/lang/es/langconfig.php ]; then
    mkdir -p /var/moodledata/lang/es
    cp -R /opt/moodle-lang/es/. /var/moodledata/lang/es/
    chown -R www-data:www-data /var/moodledata/lang
fi
gosu www-data php /usr/local/bin/prepare-moodle.php

if [ ! -f /var/moodledata/.moodle-installed ]; then
    gosu www-data php /var/www/html/admin/cli/install.php \
        --lang=en \
        --wwwroot="$MOODLE_WWWROOT" \
        --dataroot=/var/moodledata \
        --dbtype=mariadb \
        --dbhost="$MOODLE_DB_HOST" \
        --dbport="$MOODLE_DB_PORT" \
        --dbname="$MOODLE_DB_NAME" \
        --dbuser="$MOODLE_DB_USER" \
        --dbpass="$MOODLE_DB_PASSWORD" \
        --fullname="Aula Virtual Carrasquilla" \
        --shortname="Aula Carrasquilla" \
        --adminuser="$MOODLE_ADMIN_USER" \
        --adminpass="$MOODLE_ADMIN_PASSWORD" \
        --adminemail="$MOODLE_ADMIN_EMAIL" \
        --supportemail="$MOODLE_ADMIN_EMAIL" \
        --agree-license \
        --non-interactive
    touch /var/moodledata/.moodle-installed
fi

gosu www-data php /var/www/html/admin/cli/upgrade.php --non-interactive

if [ ! -f /var/moodledata/.carrasquilla-seeded ]; then
    gosu www-data php /usr/local/bin/seed-courses.php
    touch /var/moodledata/.carrasquilla-seeded
fi

if [ "${MOODLE_CRON:-0}" = "1" ]; then
    while true; do
        gosu www-data php /var/www/html/admin/cli/cron.php
        sleep 60
    done
fi

exec "$@"
