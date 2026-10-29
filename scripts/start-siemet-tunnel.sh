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

fail() {
  printf '%s\n' "Error: $*" >&2
  exit 1
}

container_exists() {
  docker inspect "$1" >/dev/null 2>&1
}

container_is_running() {
  [ "$(docker inspect --format '{{.State.Running}}' "$1" 2>/dev/null || true)" = "true" ]
}

command -v docker >/dev/null 2>&1 || fail "Docker no está instalado o no está disponible."
command -v cloudflared >/dev/null 2>&1 || fail "cloudflared no está instalado. Instálalo con: brew install cloudflared"
command -v curl >/dev/null 2>&1 || fail "curl no está disponible."

docker info >/dev/null 2>&1 || fail "Docker Desktop no está iniciado."
container_exists "$DATABASE_CONTAINER" || fail "No existe el contenedor $DATABASE_CONTAINER."
container_exists "$WORDPRESS_CONTAINER" || fail "No existe el contenedor $WORDPRESS_CONTAINER."

mkdir -p "$STATE_DIR"

if [ -f "$PID_FILE" ]; then
  existing_pid=$(sed -n '1p' "$PID_FILE")
  if [ -n "$existing_pid" ] && kill -0 "$existing_pid" 2>/dev/null; then
    printf '%s\n' "El túnel de SIEMET ya está activo."
    if [ -f "$URL_FILE" ]; then
      printf 'URL pública: %s\n' "$(sed -n '1p' "$URL_FILE")"
    fi
    exit 0
  fi
fi

# Evita crear un segundo túnel si existe uno iniciado manualmente para SIEMET.
if pgrep -f "cloudflared tunnel.*--url ${LOCAL_URL}" >/dev/null 2>&1; then
  fail "Ya existe un túnel manual para $LOCAL_URL. Ciérralo con Control + C antes de usar este script."
fi

rm -f "$PID_FILE" "$URL_FILE" "$LOG_FILE" "$HOME_FILE" "$SITEURL_FILE" \
  "$WORDPRESS_STARTED_FILE" "$DATABASE_STARTED_FILE"

if ! container_is_running "$DATABASE_CONTAINER"; then
  printf '%s\n' "Iniciando MariaDB de SIEMET..."
  docker start "$DATABASE_CONTAINER" >/dev/null
  : > "$DATABASE_STARTED_FILE"
else
  printf '%s\n' "MariaDB de SIEMET ya estaba iniciada."
fi

printf '%s\n' "Esperando a que MariaDB esté disponible..."
database_ready=false
attempt=0
while [ "$attempt" -lt 60 ]; do
  database_health=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$DATABASE_CONTAINER" 2>/dev/null || true)
  if [ "$database_health" = "healthy" ] || [ "$database_health" = "none" ]; then
    database_ready=true
    break
  fi
  if ! container_is_running "$DATABASE_CONTAINER"; then
    break
  fi
  attempt=$((attempt + 1))
  sleep 2
done

[ "$database_ready" = "true" ] || fail "MariaDB no llegó a estar disponible. Revisa: docker logs --tail 100 $DATABASE_CONTAINER"

if ! container_is_running "$WORDPRESS_CONTAINER"; then
  printf '%s\n' "Iniciando WordPress de SIEMET en el puerto 8081..."
  docker start "$WORDPRESS_CONTAINER" >/dev/null
  : > "$WORDPRESS_STARTED_FILE"
else
  printf '%s\n' "WordPress de SIEMET ya estaba iniciado."
fi

printf '%s\n' "Esperando a que responda $LOCAL_URL..."
wordpress_ready=false
attempt=0
while [ "$attempt" -lt 60 ]; do
  if curl -fsS --max-time 5 "$LOCAL_URL/" >/dev/null 2>&1; then
    wordpress_ready=true
    break
  fi
  if ! container_is_running "$WORDPRESS_CONTAINER"; then
    break
  fi
  attempt=$((attempt + 1))
  sleep 2
done

[ "$wordpress_ready" = "true" ] || fail "WordPress no respondió en $LOCAL_URL. Revisa: docker logs --tail 100 $WORDPRESS_CONTAINER"

docker exec "$WORDPRESS_CONTAINER" php -r '
require "/var/www/html/wp-load.php";
echo get_option("home"), PHP_EOL;
' > "$HOME_FILE"

docker exec "$WORDPRESS_CONTAINER" php -r '
require "/var/www/html/wp-load.php";
echo get_option("siteurl"), PHP_EOL;
' > "$SITEURL_FILE"

printf '%s\n' "Creando el túnel público de Cloudflare..."
nohup cloudflared tunnel --url "$LOCAL_URL" > "$LOG_FILE" 2>&1 &
cloudflared_pid=$!
printf '%s\n' "$cloudflared_pid" > "$PID_FILE"

public_url=""
attempt=0
while [ "$attempt" -lt 60 ]; do
  if ! kill -0 "$cloudflared_pid" 2>/dev/null; then
    printf '%s\n' "Cloudflare Tunnel terminó inesperadamente:" >&2
    tail -n 30 "$LOG_FILE" >&2 || true
    exit 1
  fi

  public_url=$(sed -nE 's#.*(https://[a-zA-Z0-9-]+\.trycloudflare\.com).*#\1#p' "$LOG_FILE" | head -n 1)
  if [ -n "$public_url" ]; then
    break
  fi

  attempt=$((attempt + 1))
  sleep 1
done

if [ -z "$public_url" ]; then
  kill "$cloudflared_pid" 2>/dev/null || true
  fail "No se pudo obtener la URL pública. Revisa $LOG_FILE"
fi

printf '%s\n' "$public_url" > "$URL_FILE"

printf '%s\n' "Actualizando temporalmente las URLs de WordPress..."
if ! docker exec -e SIEMET_TUNNEL_URL="$public_url" "$WORDPRESS_CONTAINER" php -r '
require "/var/www/html/wp-load.php";
$url = getenv("SIEMET_TUNNEL_URL");
if (! filter_var($url, FILTER_VALIDATE_URL)) {
    fwrite(STDERR, "URL pública inválida.\n");
    exit(1);
}
update_option("home", $url);
update_option("siteurl", $url);
'; then
  kill "$cloudflared_pid" 2>/dev/null || true
  fail "No se pudieron actualizar las URLs de WordPress."
fi

printf '\n%s\n' "Túnel de SIEMET iniciado correctamente."
printf 'URL pública: %s\n' "$public_url"
printf 'URL local:   %s\n' "$LOCAL_URL"
printf '%s\n' "Registro:    $LOG_FILE"
printf '\n%s\n' "Para apagarlo y restaurar localhost, ejecuta:"
printf '%s\n' "./scripts/stop-siemet-tunnel.sh"

