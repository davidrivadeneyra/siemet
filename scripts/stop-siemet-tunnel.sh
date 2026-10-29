#!/bin/sh

set -eu

# Este script administra exclusivamente el WordPress de SIEMET en el puerto 8081.
# No utiliza ni modifica el puerto 8080 ni contenedores de otros proyectos.
LOCAL_URL="http://localhost:8081"
WORDPRESS_CONTAINER="wordpress-wordpress-1"
DATABASE_CONTAINER="wordpress-database-1"
STATE_DIR="${TMPDIR:-/tmp}/siemet-cloudflare-tunnel"
PID_FILE="$STATE_DIR/cloudflared.pid"
URL_FILE="$STATE_DIR/public-url"
LOG_FILE="$STATE_DIR/cloudflared.log"
HOME_FILE="$STATE_DIR/original-home"
SITEURL_FILE="$STATE_DIR/original-siteurl"
WORDPRESS_STARTED_FILE="$STATE_DIR/wordpress-started"
DATABASE_STARTED_FILE="$STATE_DIR/database-started"

container_is_running() {
  [ "$(docker inspect --format '{{.State.Running}}' "$1" 2>/dev/null || true)" = "true" ]
}

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1 && container_is_running "$WORDPRESS_CONTAINER"; then
  original_home="$LOCAL_URL"
  original_siteurl="$LOCAL_URL"

  if [ -f "$HOME_FILE" ]; then
    saved_home=$(sed -n '1p' "$HOME_FILE")
    case "$saved_home" in
      http://localhost:8081|https://localhost:8081)
        original_home="$LOCAL_URL"
        ;;
      https://*.trycloudflare.com)
        original_home="$LOCAL_URL"
        ;;
      http://*|https://*)
        original_home="$saved_home"
        ;;
    esac
  fi

  if [ -f "$SITEURL_FILE" ]; then
    saved_siteurl=$(sed -n '1p' "$SITEURL_FILE")
    case "$saved_siteurl" in
      http://localhost:8081|https://localhost:8081)
        original_siteurl="$LOCAL_URL"
        ;;
      https://*.trycloudflare.com)
        original_siteurl="$LOCAL_URL"
        ;;
      http://*|https://*)
        original_siteurl="$saved_siteurl"
        ;;
    esac
  fi

  printf '%s\n' "Restaurando las URLs locales de WordPress..."
  docker exec \
    -e SIEMET_HOME_URL="$original_home" \
    -e SIEMET_SITE_URL="$original_siteurl" \
    "$WORDPRESS_CONTAINER" php -r '
require "/var/www/html/wp-load.php";
$home = getenv("SIEMET_HOME_URL");
$siteurl = getenv("SIEMET_SITE_URL");
update_option("home", $home);
update_option("siteurl", $siteurl);
' || printf '%s\n' "Advertencia: no se pudieron restaurar las URLs de WordPress." >&2
else
  printf '%s\n' "WordPress de SIEMET no está iniciado; no fue necesario restaurar URLs en ejecución."
fi

if [ -f "$PID_FILE" ]; then
  cloudflared_pid=$(sed -n '1p' "$PID_FILE")
  if [ -n "$cloudflared_pid" ] && kill -0 "$cloudflared_pid" 2>/dev/null; then
    printf '%s\n' "Cerrando el túnel de Cloudflare..."
    kill "$cloudflared_pid"

    attempt=0
    while kill -0 "$cloudflared_pid" 2>/dev/null && [ "$attempt" -lt 20 ]; do
      attempt=$((attempt + 1))
      sleep 1
    done

    if kill -0 "$cloudflared_pid" 2>/dev/null; then
      printf '%s\n' "Advertencia: el túnel no terminó automáticamente. PID: $cloudflared_pid" >&2
    fi
  else
    printf '%s\n' "El proceso del túnel ya estaba detenido."
  fi
else
  printf '%s\n' "No se encontró un túnel iniciado por el script."
fi

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  if [ -f "$WORDPRESS_STARTED_FILE" ] && container_is_running "$WORDPRESS_CONTAINER"; then
    printf '%s\n' "Deteniendo WordPress de SIEMET..."
    docker stop "$WORDPRESS_CONTAINER" >/dev/null
  fi

  if [ -f "$DATABASE_STARTED_FILE" ] && container_is_running "$DATABASE_CONTAINER"; then
    printf '%s\n' "Deteniendo MariaDB de SIEMET..."
    docker stop "$DATABASE_CONTAINER" >/dev/null
  fi
fi

rm -f "$PID_FILE" "$URL_FILE" "$LOG_FILE" "$HOME_FILE" "$SITEURL_FILE" \
  "$WORDPRESS_STARTED_FILE" "$DATABASE_STARTED_FILE"
rmdir "$STATE_DIR" 2>/dev/null || true

printf '\n%s\n' "Túnel de SIEMET apagado."
printf 'WordPress restaurado en: %s\n' "$LOCAL_URL"

