# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Hinzugefügt

- Grundgerüst der Integration: Einrichtung über die Oberfläche (genau eine Instanz),
  Betriebsart „Beobachten“ oder „Steuern“, Erkennung des YAML-Pakets, eigene
  Speicherdatei mit Versionsnummer, Diagnose mit geschwärzten persönlichen Daten.
- Metadaten für den Marketplace, CI mit ruff, mypy und pytest, Validierung mit
  hassfest und der Marketplace-Prüfung.
- Kern (Phase 1): Zeitplaner mit genau einem Timer zum nächsten Schaltzeitpunkt
  statt Minutentakt, Vorrang-Logik (manuell/Boost → Urlaub → abwesend → Ausnahme →
  Feiertag → Wochentag), Setzen von Preset und Solltemperatur mit eigenem Kontext.
- Erkennung manueller Änderungen wie im Paket; Wechsel durch Better Thermostat
  (Fenster, `call_for_heat`, Heizmodus) zählen nie als manuell.
- Beobachtungsmodus: Die Integration rechnet und protokolliert, schaltet aber
  nichts. Manuelle Änderungen werden dabei nur protokolliert und nicht
  gespeichert; Schaltungen des YAML-Pakets erkennt sie an dessen Kontext.
  Der Sensor „Abweichungen“ zeigt Räume, deren Thermostat 3 Minuten nach einem
  Wechsel noch nicht der Vorgabe entspricht.
- Entitäten: Schalter „Aktiv“ und „Abwesend“, Sensoren „Nächster Wechsel“,
  „Betriebsart“ und „Abweichungen“.
- Aktionen `set_plan`, `delete_plan`, `set_exception`, `set_settings`, `boost`,
  `reset_override`, `export` und `import` (auch Sicherungen des YAML-Pakets).
- Umbenannte Thermostate behalten ihren Plan; für entfernte Thermostate bleibt
  der Plan erhalten und ein Reparaturhinweis bietet an, ihn zu löschen.
- Diagnose enthält die letzten Entscheidungen je Raum und ein Ereignisprotokoll.

### Geändert

- Speicherformat 1.2: Hauptschalter und Abwesenheit liegen in der Speicherdatei
  (Migration von 1.1 automatisch).

### Behoben

- Diagnose-Test fand seinen Snapshot je nach Ladereihenfolge der pytest-Plugins
  nicht.

[Unreleased]: https://github.com/jldillmann/ha-heizplan/commits/main
