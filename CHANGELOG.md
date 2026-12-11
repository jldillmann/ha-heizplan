# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Hinzugefügt

- Dashboard-Karte neu in TypeScript mit Lit (Phase 2): Aussehen und Bedienung wie
  die Karte 5.5 des YAML-Pakets (Farbschema Nordisch, 24-Stunden-Zeitstrahl mit
  3-Stunden-Raster, Handyansicht, Bearbeiten je Tag, Ausnahmen für heute, morgen
  und beliebige Tage, geplante Abwesenheiten mit Temperatur je Raum, Boost,
  Heizdauer der letzten 7 Tage, Einstellungen, Reihenfolge, Sicherung und Import),
  dazu ein visueller Karteneditor und ein Eintrag in der Kartenauswahl.
- Die Integration liefert die Karte selbst aus
  (`/heizplan_static/<version>/heizplan-card.js`) und trägt sie automatisch als
  Dashboard-Ressource ein; nach Updates wird die Adresse angepasst. Im YAML-Modus
  der Ressourcen erklärt ein Reparaturhinweis, was einzutragen ist. Loader und
  `version.json` entfallen.
- WebSocket-Befehle `heizplan/state` und `heizplan/subscribe` für die Karte, mit
  Versionsnummer der Schnittstelle, Art der Änderung und betroffenen Räumen.
- Aktionen `set_absence` und `end_absence` (geplante Abwesenheiten anlegen,
  ändern, beenden oder löschen) und `set_order` (Reihenfolge der Räume).
- Beispiel-Dashboard `examples/dashboard.yaml` mit eingebauter Überschriftenkarte
  und Badges statt Mushroom.
- Grundgerüst der Integration: Einrichtung über die Oberfläche (genau eine Instanz),
  Betriebsart „Beobachten“ oder „Steuern“, Erkennung des YAML-Pakets, eigene
  Speicherdatei mit Versionsnummer, Diagnose mit geschwärzten persönlichen Daten.
- Metadaten für den Marketplace, CI mit ruff, mypy und pytest, Validierung mit
  hassfest und der Marketplace-Prüfung.
- Kern (Phase 1): Zeitplaner mit genau einem Timer zum nächsten Schaltzeitpunkt
  statt Minutentakt, Vorrang-Logik (manuell/Boost → Urlaub → abwesend → Ausnahme →
  Feiertag → Wochentag), Setzen von Preset und Solltemperatur mit eigenem Kontext.
- Erkennung manueller Änderungen wie im Paket; Wechsel durch Better Thermostat
  (Fenster, `call_for_heat`, Heizmodus) und Schaltungen des YAML-Pakets zählen
  nie als manuell, ebenso Änderungen in den ersten 90 Sekunden nach dem Start
  von Home Assistant oder dem Neuladen der Integration.
- Im Modus „Steuern“ schaltet die Integration nichts, solange die Automation
  `automation.heizplan_steuerung` des YAML-Pakets eingeschaltet ist; ein
  Reparaturhinweis erklärt das.
- Ein Fehler oder ein hängendes Thermostat (30 Sekunden) hält die übrigen Räume
  und den nächsten Schaltzeitpunkt nicht auf.
- Beobachtungsmodus: Die Integration rechnet und protokolliert, schaltet aber
  nichts. Sie rechnet dabei mit den Daten des YAML-Pakets (Pläne,
  Überschreibungen, Einstellungen und Feiertage aus `sensor.heizplan_speicher`,
  Hauptschalter und Abwesend aus dessen `input_boolean`), damit Gleiches mit
  Gleichem verglichen wird; die eigenen Daten bleiben unberührt. Fehlt der
  Sensor des Pakets, gelten die eigenen Daten (sichtbar in der Diagnose).
  Manuelle Änderungen werden nur protokolliert.
  Der Sensor „Abweichungen“ zeigt Räume, deren Thermostat 3 Minuten nach einem
  Wechsel noch nicht der Vorgabe entspricht.
- Entitäten: Schalter „Aktiv“ und „Abwesend“, Sensoren „Nächster Wechsel“,
  „Betriebsart“ und „Abweichungen“.
- Aktionen `set_plan`, `delete_plan`, `set_exception`, `set_settings`, `boost`,
  `reset_override`, `export` und `import` (auch Sicherungen des YAML-Pakets).
  `import`, `set_settings` und `delete_plan` sind Administratoren vorbehalten.
  `import` lehnt Daten ohne Räume ab, leert alle Pläne nur mit
  `allow_empty: true` und gibt den vorherigen Stand zurück.
- `export` liefert die Schemaversion mit (`version`, `minor_version`, `data`);
  `import` bringt ältere Exporte auf den aktuellen Stand und lehnt neuere ab.
  `export` mit `format: legacy` liefert das Sicherungsformat des YAML-Pakets,
  `import` nimmt mit `text` auch den Inhalt seiner Sicherungsdatei an.
- `boost` wird im Beobachtungsmodus abgelehnt (das YAML-Paket steuert; Boost
  über das Skript des Pakets auslösen), damit beim Umschalten auf „Steuern“
  keine verwaiste Überschreibung zurückbleibt.
- Ein Boost, der angefordert wird, solange die Automation des YAML-Pakets die
  Steuerung sperrt, wird gesetzt, sobald sie ausgeschaltet wird.
- Wertebereiche: Solltemperaturen 5 bis 30 °C, Minuten ab 0, Feiertag-Wochentag
  0 bis 6. Benachrichtigungen getrennt nach Aktion der Companion-App
  (`notify.mobile_app_…`) und `notify`-Entitäten.
- Umbenannte Thermostate behalten ihren Plan, umbenannte Personen, Sensoren,
  Kalender und `notify`-Entitäten bleiben in den Einstellungen eingetragen; für
  entfernte Thermostate bleibt der Plan erhalten und ein Reparaturhinweis
  bietet an, ihn zu löschen.
- Diagnose enthält die letzten Entscheidungen je Raum und ein Ereignisprotokoll.

### Geändert

- Speicherformat 1.2: Hauptschalter und Abwesenheit liegen in der Speicherdatei
  (Migration von 1.1 automatisch).
- Speicherformat 1.3: Die Einstellung `backup_last` entfällt (Migration
  automatisch).

### Behoben

- Diagnose-Test fand seinen Snapshot je nach Ladereihenfolge der pytest-Plugins
  nicht.

[Unreleased]: https://github.com/jldillmann/ha-heizplan/commits/main
