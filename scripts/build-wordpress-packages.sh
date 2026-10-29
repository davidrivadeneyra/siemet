#!/bin/sh

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
DIST_DIR="$PROJECT_ROOT/wordpress/dist"
TEMP_DIR=$(mktemp -d "${TMPDIR:-/tmp}/siemet-wordpress.XXXXXX")

cleanup() {
  rm -rf "$TEMP_DIR"
}
trap cleanup EXIT INT TERM

mkdir -p "$DIST_DIR" "$TEMP_DIR/theme" "$TEMP_DIR/plugin" "$TEMP_DIR/content/siemet-content"

rsync -a --exclude='.DS_Store' "$PROJECT_ROOT/wordpress/wp-content/themes/siemet" "$TEMP_DIR/theme/"
rsync -a --exclude='.DS_Store' "$PROJECT_ROOT/wordpress/wp-content/plugins/siemet-core" "$TEMP_DIR/plugin/"
rsync -a --exclude='.DS_Store' "$PROJECT_ROOT/assets/images" "$TEMP_DIR/content/siemet-content/assets/"
rsync -a --exclude='.DS_Store' "$PROJECT_ROOT/assets/videos" "$TEMP_DIR/content/siemet-content/assets/"
mkdir -p "$TEMP_DIR/content/siemet-content/wordpress/migration"
cp "$PROJECT_ROOT/wordpress/migration/content-manifest.json" "$TEMP_DIR/content/siemet-content/wordpress/migration/"
cp "$PROJECT_ROOT/wordpress/PORTABLE-INSTALL.md" "$TEMP_DIR/content/siemet-content/LEEME.md"

(cd "$TEMP_DIR/theme" && zip -qr "$TEMP_DIR/siemet-theme.zip" siemet)
(cd "$TEMP_DIR/plugin" && zip -qr "$TEMP_DIR/siemet-core.zip" siemet-core)
(cd "$TEMP_DIR/content" && zip -qr "$TEMP_DIR/siemet-content.zip" siemet-content)

mv "$TEMP_DIR/siemet-theme.zip" "$DIST_DIR/siemet-theme.zip"
mv "$TEMP_DIR/siemet-core.zip" "$DIST_DIR/siemet-core.zip"
mv "$TEMP_DIR/siemet-content.zip" "$DIST_DIR/siemet-content.zip"

printf '%s\n' "Paquetes creados en $DIST_DIR"

