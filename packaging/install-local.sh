#!/bin/sh
# Instala o reemplaza WhatsArch para el usuario actual (sin sudo). Volver a ejecutarlo tras cada cambio.
# --uninstall lo quita.
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
id=io.github.axlstd.WhatsArch
app="$HOME/Applications/whatsarch"
bin="$HOME/.local/bin/whatsarch"
icon="$HOME/.local/share/icons/hicolor/scalable/apps/$id.svg"
desktop="$HOME/.local/share/applications/$id.desktop"

rm -rf "$app"
if [ "${1:-}" = --uninstall ]; then
  rm -f "$bin" "$icon" "$desktop"
  echo "WhatsArch desinstalado (la sesión sigue en ~/.config/WhatsArch)"
  exit 0
fi
install -Dm644 -t "$app" "$root/package.json"
install -Dm644 -t "$app/src" "$root"/src/*.js "$root"/src/*.css "$root"/src/*.html
install -Dm644 -t "$app/assets" "$root"/assets/*
install -Dm644 "$root/assets/icon.svg" "$icon"
install -d "$(dirname "$bin")"
printf '#!/bin/sh\nexec electron43 "%s" "$@"\n' "$app" > "$bin"
chmod 755 "$bin"
sed -e "s|^Exec=.*|Exec=$bin|" -e "s|^Icon=.*|Icon=$icon|" \
  "$root/packaging/$id.desktop" | install -Dm644 /dev/stdin "$desktop"
update-desktop-database -q "$HOME/.local/share/applications" 2>/dev/null || true
echo "WhatsArch instalado en $app"
