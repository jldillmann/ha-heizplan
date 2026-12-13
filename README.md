# Heizplan für Home Assistant

Dynamischer Wochenplan für alle Thermostate von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat), mit eigener Dashboard-Karte, Abwesenheitserkennung, Vorheizen, Urlaubsplanung, Feiertagen, Boost und Fensterhinweisen.

> **Status:** in Entwicklung, noch keine veröffentlichte Version.

## Voraussetzungen

- Home Assistant 2026.12 oder neuer
- Better Thermostat

## Installation

Solange das Repository privat ist:

1. In Home Assistant unter **Einstellungen → Marketplace** GitHub verbinden (Konto mit Zugriff auf dieses Repository).
2. **Add from link** wählen und die Adresse dieses Repositorys eintragen.
3. Solange es nur Beta-Versionen gibt, beim Herunterladen die Beta- bzw. Vorabversionen einblenden (Schalter im Download-Dialog bzw. im ⋮-Menü des Repositorys) und die neueste Version wählen.
4. Die gewünschte Release-Version auswählen und installieren.
5. **Home Assistant neu starten** (**Einstellungen → System → Neu starten**). Das gilt nach der Installation und nach jedem Update.
6. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Heizplan**. Heizplan steuert danach die Thermostate nach den Plänen, die du in der Karte anlegst.

## Dashboard-Karte

Die Karte `custom:heizplan-card` wird mit der Integration ausgeliefert und beim Einrichten automatisch als Dashboard-Ressource eingetragen; nach einem Update zieht die Adresse von selbst mit. Kein Kopieren nach `/config/www`, kein Loader, keine Ressource von Hand. Nach dem ersten Einrichten einmal die Seite neu laden.

### Dashboard „Heizung“ ohne YAML (empfohlen)

**Einstellungen → Dashboards → Dashboard hinzufügen → Heizplan** (unter den Community-Dashboards). „Heizplan“ erscheint dort erst, wenn die Integration eingerichtet ist und die Seite danach einmal neu geladen wurde. Heizplan baut das Dashboard selbst: Überschrift mit den Badges „Aktiv“, „Abwesend“, „Fenster offen“ und „Offline“ (die beiden letzten nur, wenn etwas zu melden ist), die Heizplan-Karte und je Raum mit Plan eine Thermostat-Kachel mit Solltemperatur, Heizplan-Zeitstrahl und Presets – in der Raumreihenfolge aus den Heizplan-Einstellungen. Neue Räume erscheinen beim nächsten Öffnen von selbst; Entitäts-IDs musst du nirgends eintragen.

Im Raw-Konfigurationseditor eines Dashboards geht dasselbe mit:

```yaml
strategy:
  type: custom:heizplan
  # show_rooms: false   # ohne die Raumkacheln
```

Wer das Dashboard selbst gestalten will, nimmt die Vorlage in [`examples/dashboard.yaml`](examples/dashboard.yaml) (Raum-Entitäten an den mit „ANPASSEN“ markierten Stellen ersetzen).

### Karte

- Karte hinzufügen: Dashboard bearbeiten → **Karte hinzufügen** → **Heizplan** (mit visuellem Editor).
- Manuell steuern: −/+ neben der Temperatur eines Raums (auf schmalen Karten oben im aufgeklappten Raum) stellt den Sollwert des Thermostats; Heizplan behandelt das wie eine Änderung am Gerät (manuelle Änderung mit der eingestellten Dauer). Schrittweite: Option `step` der Karte (Standard 0,5 K).
- Ein Raum ohne Plan zeigt die Standardvorlage gedimmt („Vorlage – nicht aktiv“). Der Schalter „Plan aktiv“ übernimmt sie als Plan; anpassen mit **Wochenplan bearbeiten**.
- Werden die Dashboard-Ressourcen im YAML-Modus verwaltet (`lovelace: resource_mode: yaml`), kann Heizplan sie nicht selbst eintragen. Ein Reparaturhinweis nennt dann die Adresse `/heizplan_static/heizplan-card.js`, die unter `resources:` als `type: module` eingetragen werden muss; sie bleibt bei Updates gleich.
- Beim Entfernen der Integration wird die Ressource wieder gelöscht.

Die Karte liest ihre Daten über die WebSocket-Befehle `heizplan/state` und `heizplan/subscribe` und schreibt über die Aktionen der Integration. Lesen dürfen alle angemeldeten Benutzer, wie bei den Zuständen der Entitäten: Pläne, Abwesenheiten und Einstellungen (darin auch die ausgewählten Personen, Sensoren und Benachrichtigungsziele) sind für alle sichtbar, die das Dashboard sehen. Einstellungen ändern, Pläne löschen und Importieren können nur Administratoren.

## Entitäten je Raum

Für jeden Raum mit Plan legt Heizplan Entitäten am Gerät des Better Thermostats an: „Heizplan Soll“, „Heizplan Status“, „Heizplan Wärmebedarf“ und den Schalter „Heizplan aktiv“ (bei neuen Installationen z. B. `sensor.<thermostat>_heizplan_soll`; bestehende Installationen behalten ihre Entitäts-IDs). **Löschst du den Plan eines Raums, werden diese Entitäten entfernt**; Dashboards und Automationen, die sie verwenden, laufen dann ins Leere. Hausweit gibt es Wärmebedarf, Räume heizen, Heizbedarf und den nächsten geplanten Temperaturanstieg (`sensor.heizplan_nachster_anstieg`, mit Raum, Zieltemperatur und Anstieg in K; für Wärmeerzeuger), dazu Logbuch-Einträge und die Aktionen `set_today` und `set_tomorrow`.

## Sicherung und Wiederherstellung

- **Einrichten (einmalig):** In `configuration.yaml` unter `homeassistant:` den eigenen Ordner freigeben (`allowlist_external_dirs: [/config/heizplan_backup]`) und Home Assistant neu starten. Dann die Integration **File** hinzufügen → **Einrichten eines Benachrichtigungsdienstes**, Dateipfad `/config/heizplan_backup/heizplan_sicherung.log`, Zeitstempel **aus**. Nie ein Verzeichnis unter `/config/www` verwenden, es wäre öffentlich erreichbar. Die Karte zeigt diese Anleitung in den Einstellungen unter **Sicherung**, solange noch keine Datei eingerichtet ist.
- **Sichern:** Die Datei in den Heizplan-Einstellungen wählen. Mit **Automatisch in Datei sichern** schreibt Heizplan 2 Minuten nach der letzten Änderung von Plänen, Ausnahmen, Urlauben oder Einstellungen und täglich um 03:17 Uhr eine Zeile (nur, wenn sich der Inhalt geändert hat). Sofort sichern geht mit **Jetzt sichern** in der Karte oder der Aktion `heizplan.backup` (nur Administratoren). Eine Zeile ist ein Export mit Schemaversion (`version`, `minor_version`, `data`), ohne Schalter und Überschreibungen. Fehlt die Datei, erscheint ein Reparaturhinweis.
- **Wiederherstellen:** In der Karte die Datei importieren (die neueste Zeile gilt) oder die Aktion `heizplan.import` mit einer Zeile bzw. der Antwort von `heizplan.export` im Feld `data` aufrufen. Ältere Schemaversionen werden beim Import auf den aktuellen Stand gebracht, neuere abgelehnt.

## Entfernen

Beim Entfernen der Integration bleiben Pläne, Ausnahmen, Urlaube und Einstellungen in der Speicherdatei erhalten. Wird Heizplan später wieder hinzugefügt, ist alles wieder da.

## Entwicklung

Siehe [CLAUDE.md](CLAUDE.md) für Konventionen und Befehle. Die Karte liegt als TypeScript-Quelltext in [`frontend/`](frontend/) und wird mit `npm run build` nach `custom_components/heizplan/www/heizplan-card.js` gebaut; die gebaute Datei gehört mit in den Commit, weil der Marketplace die Quellen installiert.

## Lizenz

[MIT](LICENSE)
