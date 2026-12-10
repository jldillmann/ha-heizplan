# Heizplan 5.5 für Better Thermostat

Wochenplan mit Dashboard-Editor: Zeitfenster mit Temperatur oder Better-Thermostat-Preset, einmalige Ausnahmen (heute, morgen, beliebiges Datum), Feiertage, geplante Abwesenheit (Urlaub), automatische Abwesenheit, Vorheizen bei Heimkehr, Fenster-Hinweis mit Erinnerung, Boost, Sicherung. Läuft auf Desktop und Handy, in hellem und dunklem Design.

Voraussetzungen: Home Assistant 2024.10 oder neuer (entwickelt für 2026.12), Better Thermostat, HACS mit **Mushroom**.

---

## Erstinstallation (ca. 10 Minuten)

### 1. `configuration.yaml` ergänzen

Unter `homeassistant:` (falls der Block schon existiert, nur die fehlenden Zeilen ergänzen):

```yaml
homeassistant:
  packages: !include_dir_named packages
  allowlist_external_dirs:      # nur für die automatische Sicherung nötig
    - /config
```

### 2. Dateien kopieren

**Variante A – Terminal-Add-on („Terminal & SSH“)**
`Heizplan.zip` per Samba / Studio Code Server / File editor in den Konfigurationsordner (dort, wo `configuration.yaml` liegt) hochladen, dann im Terminal:

```bash
cd /homeassistant 2>/dev/null || cd /config      # Konfigurationsordner – heißt im Add-on je nach Version so oder so
unzip -o Heizplan.zip heizplan-update.sh         # falls "unzip" fehlt: busybox unzip -o …
bash heizplan-update.sh
```

**Variante B – von Hand** (File editor, Samba, Studio Code Server)

| aus der ZIP | nach |
|---|---|
| `packages/heizplan.yaml` | `/config/packages/heizplan.yaml` |
| Ordner `www/heizplan/` (4 Dateien) | `/config/www/heizplan/` |
| `heizplan-update.sh` | `/config/heizplan-update.sh` (für spätere Updates) |

### 3. Home Assistant neu starten

*Einstellungen → System → Neu starten.* Vorher unter *Entwicklerwerkzeuge → YAML → Konfiguration prüfen* testen.
(Nur bei der Erstinstallation ist ein Neustart nötig, damit `/config/www` und Packages geladen werden.)

### 4. Ressource einmalig anlegen

*Einstellungen → Dashboards → ⋮ (oben rechts) → Ressourcen → Ressource hinzufügen*
- URL: `/local/heizplan/heizplan-loader.js`
- Typ: **JavaScript-Modul**

Diese Ressource musst du nie wieder ändern – der Loader holt nach Updates automatisch die neue Kartenversion.

### 5. Mushroom installieren

HACS → Frontend → „Mushroom“ → Herunterladen (wird für Titel und Statuschips genutzt).

### 6. Dashboard anlegen

*Einstellungen → Dashboards → Dashboard hinzufügen → „Neues Dashboard von Grund auf“* → öffnen → ✏ → ⋮ → **Raw-Konfigurationseditor** → kompletten Inhalt von `dashboards/heizplan-dashboard.yaml` einfügen → Speichern.
In der Companion App ggf. einmal *Einstellungen → Companion App → Frontend-Cache zurücksetzen*.

### 7. Pläne anlegen

Jeden Raum aufklappen → Zeitfenster anpassen → **„Plan anlegen“**. Ab dann steuert der Heizplan dieses Thermostat.

### 8. Einstellungen (⚙ oben in der Karte)

| Gruppe | Was du einstellen solltest |
|---|---|
| Abwesenheit | Welche Personen zählen, Verzögerung, Preset *Abwesend* / *Eco* / Absenktemperatur |
| Manuelle Änderungen | Wie lange eine Änderung am Thermostat gilt |
| Vorheizen | Erst Integration **Proximity** (Zone „Zuhause“, Toleranz z. B. 100 m) einrichten, dann Sensor `…_nearest_distance` wählen |
| Benachrichtigungen | Handy (`📱 …`) auswählen; Fenster-Hinweis (Minuten, optional Außentemperatur) und Ausfall-Warnung (Minuten) |
| Feiertage | Erst Integration **Holiday** (Deutschland + Bundesland) hinzufügen, dann Kalender wählen |
| Boost | Dauer und Temperatur |
| Sicherung | Integration **File** → „Benachrichtigungsdienst einrichten“, Pfad `/config/heizplan_sicherung.log`, Zeitstempel **aus** → hier auswählen und einschalten, einmal „Jetzt sichern“ |

---

## Updates

1. Neue `Heizplan.zip` in den Konfigurationsordner hochladen.
2. Terminal: `cd /homeassistant 2>/dev/null || cd /config` und dann `bash heizplan-update.sh`
   (sichert die alte Version nach `heizplan_alt/…`, kopiert, prüft die Konfiguration)
3. *Entwicklerwerkzeuge → YAML → „Alle YAML-Konfigurationen neu laden“*
4. Dashboard neu laden. Passen Karte und Paket nicht zusammen, sagt die Karte oben, was zu tun ist.

Pläne und Einstellungen bleiben bei Updates erhalten.

---

## So funktioniert es

| Funktion | Verhalten |
|---|---|
| Wochenplan | Pro Raum und Wochentag beliebig viele Zeitfenster (24-h-Format), Temperatur oder BT-Preset. Kopieren auf andere Tage oder aus anderen Räumen. Presets werden mit ihrer Temperatur angezeigt (z. B. „Eco 18,0°“) – gelesen aus Better Thermostat (Attribut `bt_preset_temperatures` bzw. die Preset-Number-Entitäten des Geräts). Zeitleiste mit 3-Stunden-Raster und Startzeiten; Beschriftungen passen sich der Breite an (Handy: Kurzform). |
| Einmalige Ausnahmen | „Nur heute“, „Nur morgen“, Wochenzeile → „Nur Di, 08.12.“ oder „+ Datum wählen“ (bis 60 Tage). ★-Liste, verfallen automatisch, haben immer Vorrang. |
| Feiertage | Plan von Samstag oder Sonntag, Markierung 🎉. |
| Geplante Abwesenheit 🧳 | Knopf 🧳 oben in der Karte: Zeitraum (Datum + Uhrzeit) und eine Temperatur – für alle Räume oder pro Raum abweichend. Hat Vorrang vor Wochenplan, Ausnahmen, Feiertagen und automatischer Abwesenheit; manuelle Änderungen/Boost gelten weiterhin. Mehrere Zeiträume planbar, laufende vorzeitig beendbar. Optional automatisches Ende bei früherer Heimkehr (mit Vorheizen schon auf dem Heimweg). In der Wochenansicht schraffiert mit 🧳. |
| Manuelle Änderung | Drehrad, App, „Jetzt manuell“, andere Automationen → gilt bis zum nächsten Zeitfenster / feste Dauer / bis „Zurück zum Plan“. |
| Abwesenheit | Ausgewählte Personen unterwegs → nach Verzögerung abgesenkt. Kommt jemand heim, gilt sofort wieder der Plan. Auch manuell (z. B. Urlaub) über „🏠 Zuhause / 🚪 Abwesend“. |
| Vorheizen | Einfahren in den Radius (Ampelstopps egal, 45 s Haltezeit) oder 2 min Fahrt Richtung Zuhause innerhalb des Radius. Erneutes Absenken erst ab doppelter Entfernung. |
| Fenster-Hinweis | Nach X Minuten offen, optional nur unter X °C. Companion App: Tasten „In X min erinnern“ / „Ignorieren“, Meldung verschwindet beim Schließen. |
| Ausfall-Warnung ⚠ | Thermostate mit Plan, die nicht erreichbar sind, zeigt die Karte rot an (seit wann). Optional Push-Meldung nach X Minuten (⚙ → Benachrichtigungen). Kommt das Thermostat zurück, verschwindet die Meldung und der Heizplan setzt sofort die aktuell gültige Vorgabe (verpasste Schaltzeiten werden nachgeholt). |
| Heizstatistik 🔥 | Im aufgeklappten Raum: Heizdauer heute, letzte 7 Tage, Ø pro Tag und Tagesbalken – aus dem Verlauf von Home Assistant (`hvac_action = heating`). |
| Zeitzone | Die Karte rechnet immer in der Zeitzone von Home Assistant – auch wenn das Handy (z. B. im Urlaub) in einer anderen Zeitzone ist. |
| Boost 🚀 | Pro Raum; BT-Preset *Boost* oder Boost-Temperatur, danach automatisch wieder Plan. |
| Better Thermostat | Fenster, Tür, Außentemperatur und HVAC-Modus regelt weiterhin BT. Der Heizplan setzt nur Solltemperatur/Preset und wertet BT-eigene Wechsel nie als manuelle Änderung. |
| Reihenfolge der Räume | ⚙ → „Reihenfolge der Räume“: mit ⤒ ↑ ↓ sortieren, gilt auf allen Geräten; neue Thermostate erscheinen am Ende; „Alphabetisch sortieren“ setzt zurück. |
| Farbschema | Karten-Option `farbschema:` – Standard `nord` (inaktive Phasen sanft, aktive kräftig); außerdem `nord_kraeftig`, `nord_sanft`, `regenbogen`, `glut`, `ozean`, `pastell`, `mono`. |

## Entitäten

| Entität | Zweck |
|---|---|
| `input_boolean.heizplan_aktiv` | Hauptschalter |
| `input_boolean.heizplan_abwesend` | Abwesend (auch für eigene Automationen / Sprachassistent) |
| `sensor.heizplan_speicher` | Pläne, Überschreibungen, Einstellungen, Feiertage |
| `sensor.heizplan_fenster` | Anzahl offener Fenster |
| `sensor.heizplan_offline` | Anzahl nicht erreichbarer Thermostate mit Plan |
| `sensor.heizplan_version` | Paketversion |
| `script.heizplan_boost` | Boost, z. B. per Taster: `thermostat: climate.xyz` (optional `minuten`) |
| `script.heizplan_urlaub_beenden` | Laufende geplante Abwesenheit sofort beenden |
| `script.heizplan_zuruecksetzen` | Manuelle Änderungen/Boost aufheben (ohne Thermostat = alle) |
| `script.heizplan_einstellungen` | Einstellungen per Automation, z. B. `werte: {vorheizen: true}` |

## Hinweise

- Die Automation „Heizplan – Steuerung“ nicht umbenennen (Entity-ID `automation.heizplan_steuerung` wird intern genutzt).
- Recorder entlasten (optional):
  ```yaml
  recorder:
    exclude:
      entities:
        - sensor.heizplan_speicher
        - sensor.heizplan_fenster
        - sensor.heizplan_offline
  ```
  Die Thermostate selbst (`climate.…`) bitte **nicht** ausschließen – die Heizstatistik liest deren Verlauf.
- **Pfade:** Home Assistant selbst sieht seinen Konfigurationsordner immer als `/config` – deshalb stehen in `configuration.yaml` (`allowlist_external_dirs`) und in der File-Integration `/config/…`. In Add-ons (Terminal, Studio Code Server) heißt derselbe Ordner oft `/homeassistant`, in Samba `config`.
- Die Sicherungsdatei nicht unter `/config/www` ablegen – Dateien dort sind ohne Anmeldung abrufbar.
- `www/heizplan/heizplan-card.src.js` ist der lesbare Quelltext der Karte; geladen wird `heizplan-card.js`.

## Geprüft

- Konfiguration mit `hass --script check_config` (Home Assistant Core 2026.2) – fehlerfrei.
- Integrationstest im echten Home-Assistant-Kern: Plan speichern, Schaltzeiten, Presets, manuelle Änderung inkl. Ablauf, Fenster-Schutz, Ausnahme für heute, Boost, Abwesenheit, Absenktemperatur, Vorheizen mit Ampelstopp, Fenster-Hinweis mit Erinnern-Taste, Feiertag, feste Override-Dauer, Sicherung, geplante Abwesenheit (Beginn/Ende zur Uhrzeit, Temperatur pro Raum, manuelle Änderung während der Abwesenheit, vorzeitiges Ende bei Heimkehr), Ausfall eines Thermostats (Warnung, verpasste Schaltzeit wird nach Rückkehr nachgeholt), Thermostat ohne Plan bleibt unberührt.
- Karte mit Browser in anderer Zeitzone (Tokio, New York) – Anzeige folgt der Zeitzone von Home Assistant.
- Karte in Chromium auf Desktop (1650 px) und Handy (390 px), hell und dunkel.
