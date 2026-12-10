#!/bin/bash
# Heizplan installieren / aktualisieren
# Aufruf im Add-on "Terminal & SSH" (oder "Advanced SSH & Web Terminal"):
#   bash heizplan-update.sh               (im HA-Konfigurationsordner, ZIP liegt daneben)
#   bash heizplan-update.sh /pfad/Heizplan.zip
# Der Konfigurationsordner heißt je nach Add-on /homeassistant oder /config –
# das Script findet ihn selbst.
set -euo pipefail

# Konfigurationsordner finden (/homeassistant bei neueren Add-ons, sonst /config)
if [ -n "${HEIZPLAN_CONFIG:-}" ]; then
  CONFIG="$HEIZPLAN_CONFIG"
elif [ -f /homeassistant/configuration.yaml ]; then
  CONFIG=/homeassistant
elif [ -f /config/configuration.yaml ]; then
  CONFIG=/config
else
  echo "HA-Konfigurationsordner nicht gefunden (weder /homeassistant noch /config mit configuration.yaml)."
  echo "Ordner angeben mit: HEIZPLAN_CONFIG=/pfad bash heizplan-update.sh"
  exit 1
fi
echo "→ Konfigurationsordner: $CONFIG"
ZIP="${1:-$CONFIG/Heizplan.zip}"
if command -v unzip >/dev/null 2>&1; then UNZIP="unzip"; else UNZIP="busybox unzip"; fi
BACKUP="$CONFIG/heizplan_alt/$(date +%Y%m%d-%H%M%S)"

[ -f "$ZIP" ] || { echo "ZIP nicht gefunden: $ZIP"; exit 1; }

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
$UNZIP -q -o "$ZIP" -d "$TMP"
[ -f "$TMP/packages/heizplan.yaml" ] || { echo "Keine Heizplan-ZIP (packages/heizplan.yaml fehlt)"; exit 1; }

echo "→ Sichere bisherige Version nach $BACKUP"
mkdir -p "$BACKUP"
[ -f "$CONFIG/packages/heizplan.yaml" ] && cp "$CONFIG/packages/heizplan.yaml" "$BACKUP/"
[ -d "$CONFIG/www/heizplan" ] && cp -r "$CONFIG/www/heizplan" "$BACKUP/www_heizplan"

echo "→ Kopiere neue Dateien"
mkdir -p "$CONFIG/packages" "$CONFIG/www/heizplan"
cp "$TMP/packages/heizplan.yaml" "$CONFIG/packages/heizplan.yaml"
cp "$TMP/www/heizplan/"* "$CONFIG/www/heizplan/"
cp "$TMP/heizplan-update.sh" "$CONFIG/heizplan-update.sh" 2>/dev/null || true

NEU=$(grep -o '"version": *"[^"]*"' "$CONFIG/www/heizplan/version.json" | cut -d'"' -f4)
echo "→ Version $NEU installiert"

if command -v ha >/dev/null 2>&1; then
  echo "→ Prüfe Konfiguration (ha core check) …"
  if ha core check; then
    echo "✔ Konfiguration ok."
    echo "  Jetzt: Entwicklerwerkzeuge → YAML → 'Alle YAML-Konfigurationen neu laden'"
    echo "  (nur bei der Erstinstallation ist ein Neustart nötig: ha core restart)"
  else
    echo "✖ Konfigurationsfehler – alte Version zurückholen mit:"
    echo "  cp $BACKUP/heizplan.yaml $CONFIG/packages/heizplan.yaml"
    exit 1
  fi
else
  echo "Hinweis: 'ha'-Befehl nicht gefunden – Konfiguration bitte in HA prüfen und YAML neu laden."
fi
