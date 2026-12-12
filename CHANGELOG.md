# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Hinzugefügt

- Einrichtungsdialog: Wird das YAML-Paket gefunden, bietet der Schritt ein Häkchen
  „Pläne, Ausnahmen, Urlaube und Einstellungen aus dem Paket übernehmen“ an
  (Standard an, ausgeschaltet bei schon vorhandenen Heizplan-Daten, die dann im Protokoll landen, falls sie ersetzt werden). Die Daten stammen aus den Attributen von `sensor.heizplan_speicher`
  und werden als Anfangsdaten gespeichert. Ausgelassene Einträge meldet ein
  Reparaturhinweis mit Anzahl (zum Bestätigen); die Einzelheiten stehen im Protokoll. Aus einer Sicherungsdatei geht der Import
  weiterhin mit der Aktion `heizplan.import`.
- Optionen: Beim Wechsel von „Beobachten“ auf „Steuern“ bietet ein Schritt an, die Daten
  erneut aus dem Paket zu übernehmen (Änderungen, die im Paket seither gemacht wurden;
  geschrieben über den laufenden Koordinator wie `heizplan.import`). Laufen noch
  Automationen des YAML-Pakets, listet er sie auf und schaltet sie auf Wunsch aus
  (`automation.turn_off`). Das Paket wird an den Ids seiner Automationen erkannt;
  eigene Automationen bleiben unberührt. Der Reparaturhinweis „YAML-Paket noch aktiv“
  bleibt als Absicherung.
- Aktion `heizplan.backup` (nur Administratoren): hängt alle Pläne und Einstellungen
  als eine JSON-Zeile im Sicherungsformat des Pakets an die Sicherungsdatei an
  (Benachrichtigungs-Entität der File-Integration, `notify.send_message`). Ist die
  Einstellung „Automatisch in Datei sichern“ an, sichert Heizplan im Modus „Steuern“
  2 Minuten nach der letzten Änderung von Plänen, Ausnahmen, Urlauben oder Einstellungen und täglich um 03:17 Uhr, jeweils nur bei geändertem Inhalt. Im Beobachtungsmodus sichert das YAML-Paket (die Aktion lehnt ab). Fehlt die Sicherungsdatei oder läuft die Sicherungs-Automation des Pakets noch, erscheint ein Reparaturhinweis.
- Karte: Schaltfläche „Jetzt sichern“, Zeitpunkt der letzten Sicherung und die
  Einrichtungsanleitung für die Sicherungsdatei (File-Integration,
  `allowlist_external_dirs`, eigener Ordner `/config/heizplan_backup`, Pfad `/config/heizplan_backup/heizplan_sicherung.log` mit Kopierknopf,
  Zeitstempel aus).
- Neues Feld `backup_last` im Kartenzustand (Schnittstellenversion bleibt 1).

- Dashboard-Karte neu in TypeScript mit Lit (Phase 2): Aussehen und Bedienung wie
  die Karte 5.5 des YAML-Pakets (Farbschema Nordisch, 24-Stunden-Zeitstrahl mit
  3-Stunden-Raster, Handyansicht, Bearbeiten je Tag, Ausnahmen für heute, morgen
  und beliebige Tage, geplante Abwesenheiten mit Temperatur je Raum, Boost,
  Heizdauer der letzten 7 Tage, Einstellungen, Reihenfolge, Sicherung und Import),
  dazu ein visueller Karteneditor und ein Eintrag in der Kartenauswahl.
- Die Integration liefert die Karte selbst aus
  (`/heizplan_static/<version>-<prüfsumme>/heizplan-card.js`) und trägt sie
  automatisch als Dashboard-Ressource ein; nach Updates wird die Adresse angepasst.
  Im YAML-Modus der Ressourcen nennt ein Reparaturhinweis die gleichbleibende Adresse
  `/heizplan_static/heizplan-card.js`. Steht noch die Karte des YAML-Pakets
  (`/local/heizplan/…`) in den Ressourcen, weist ein Reparaturhinweis darauf hin;
  entfernt wird sie nicht automatisch. Ein Fehler beim Eintragen der Ressource hält
  die Integration nicht auf. Loader und `version.json` entfallen.
- WebSocket-Befehle `heizplan/state` und `heizplan/subscribe` für die Karte, mit
  Versionsnummer der Schnittstelle, Art der Änderung und betroffenen Räumen;
  enthalten auch Feiertage mit Namen, offene Fenster, nicht erreichbare
  Thermostate und wer „Abwesend“ zuletzt gesetzt hat.
- Aktion `set_order` (Reihenfolge der Räume, auch aus der Karte).
- `heizplan.import` mit `include_settings` (Standard an): ausgeschaltet werden Pläne,
  Ausnahmen und Abwesenheiten übernommen, die aktuellen Einstellungen bleiben – wie
  „Einstellungen ebenfalls übernehmen“ in der Karte des YAML-Pakets.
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
- Beim Entfernen der Integration verschwinden ihre Reparaturhinweise; die
  Speicherdatei bleibt erhalten.
- Feiertage aus einem Kalender (Einstellung `holiday_calendar`, z. B. die
  Integration „Holiday“): geladen über `calendar.get_events` für heute −8 bis
  heute +61 (Ende exklusiv: Beginn von heute +62), täglich um Mitternacht, beim Ändern der Einstellung und sobald der
  Kalender erreichbar wird. Anders als im Paket zählt ein mehrtägiger
  Termin an jedem Tag, den er abdeckt (z. B. Ferienkalender), nicht nur am
  ersten. Bewertungen beim Start warten höchstens 15 Sekunden auf die
  Feiertage. Die zuletzt geladenen Feiertage liegen in einer eigenen kleinen
  Datei (`.storage/heizplan.holidays_cache`) und gelten nach einem Neustart,
  bis der Kalender wieder geladen ist. Ein fehlender Kalender erscheint als
  Reparaturhinweis; bei einem Fehler bleiben die zuletzt geladenen Feiertage.
  Im Beobachtungsmodus gelten weiter die Feiertage des YAML-Pakets.
- Fenster-Hinweis: Ist bei einem Raum das Fenster (`window_open` von Better
  Thermostat) länger als `window_minutes` offen, kommt eine Meldung – nur, wenn
  es draußen höchstens `window_outdoor_max` hat, sofern ein Außensensor
  eingestellt ist. In der Companion App mit den Tasten „In X min erinnern“ und
  „Ignorieren“; beim Schließen verschwindet die Meldung.
- Ausfall-Warnung: Thermostate mit Plan, die länger als `outage_minutes` nicht
  erreichbar sind, werden gemeldet. Sind sie wieder da, verschwindet die
  Meldung in der Companion App; `notify`-Entitäten erhalten „wieder
  erreichbar“ (neu gegenüber dem Paket, das die Meldung nur entfernt).
  Nach einem Neustart zählen offene Fenster und Ausfälle ab dem Neustart.
- Meldungen gehen an die Aktion `notify.mobile_app_…` (mit Tasten, Tag und
  Gruppe) und/oder an `notify`-Entitäten über `notify.send_message` (nur Titel
  und Text). Fehlt die Aktion oder eine Entität, erscheint ein
  Reparaturhinweis. Im Beobachtungsmodus wird nichts gesendet, nur
  protokolliert.
- Sensoren „Fenster offen“ (`sensor.heizplan_fenster_offen`) und „Thermostate
  offline“ (`sensor.heizplan_thermostate_offline`; `sensor.heizplan_offline`
  belegt der Sensor des YAML-Pakets), je mit Anzahl, Räumen und seit wann.
- Anwesenheit: „Abwesend“ schaltet sich ein, wenn die ausgewählten Personen (leer =
  alle) die eingestellte Zeit lang nicht zu Hause sind, und sofort aus, sobald jemand
  heimkommt; eine laufende geplante Abwesenheit endet dabei (abschaltbar). Nach einem
  Neustart oder Neuladen läuft die restliche Wartezeit weiter. Der Schalter zeigt, wer ihn zuletzt
  geschaltet hat (manuell, Anwesenheit, Vorheizen).
- Vorheizen bei Heimkehr mit der Proximity-Integration wie im Paket (Radius mit 45 s
  Haltezeit, 2 Minuten Richtung Zuhause, erneutes Absenken ab doppeltem Radius nach
  3 Minuten). Der Richtungssensor wird sprachunabhängig erkannt; fehlt der
  Entfernungssensor, erscheint ein Reparaturhinweis.
- Aktionen `set_absence` (geplante Abwesenheit anlegen oder ändern; vergangene
  Abwesenheiten werden dabei entfernt, eine ganz vergangene wird abgelehnt) und
  `end_absence` (laufende Abwesenheit sofort beenden, mit ID eine geplante löschen;
  Antwort `ended` und `deleted`).
- Im Beobachtungsmodus protokollieren Anwesenheit und Vorheizen nur, was sie täten.
- Die Diagnose schwärzt, wann niemand zu Hause war (Zeitpunkte von Abwesend und
  Anwesenheit, Beginn und Ende geplanter Abwesenheiten, Einträge von Anwesenheit
  und Vorheizen im Ereignisprotokoll).

### Geändert

- Automatisch erkannte Abwesenheit schlägt manuelle Änderungen: Schaltet die
  Anwesenheitserkennung „Abwesend“ im Modus „Steuern“ ein, enden zuerst alle
  manuellen Änderungen und Boosts aller Räume (gespeichert, ein Eintrag
  „overrides_cleared“ im Ereignisprotokoll), dann werden alle Räume bewertet. Das
  gilt auch für Vorheizen und nur beim tatsächlichen Wechsel von aus auf ein. Von
  Hand gesetztes „Abwesend“ lässt Überschreibungen unberührt;
  geplante Abwesenheiten behalten ihren Vorrang. Im Beobachtungsmodus wird nur
  protokolliert.
- Entwicklungsregeln: Die Zeilengrenze für Module entfällt; Code soll so kompakt wie
  sinnvoll sein, die Komplexitätsprüfung je Funktion bleibt.
- Speicherformat 1.2: Hauptschalter und Abwesenheit liegen in der Speicherdatei
  (Migration von 1.1 automatisch).
- Speicherformat 1.3: Die Einstellung `backup_last` entfällt (Migration
  automatisch).
- Speicherformat 1.5: Wer „Abwesend“ zuletzt geschaltet hat und wann
  (`away_source`, `away_since`) und ob jemand zu Hause ist und seit wann
  (`presence_home`, `presence_changed_at`); Migration automatisch, bisherige Abwesenheit gilt als
  manuell.
- `set_settings` prüft einen neuen `preheat_sensor` (Entfernungssensor) und trägt
  den passenden Richtungssensor ein.

### Intern

- Raumstatus kommt vom Backend: `RoomStatus` (Plan, Manuell, Boost, Abwesenheit, Abwesend, Offline, Pausiert, Kein Plan) mit „bis“, nächstem Wechsel und `can_boost` je Raum; die Karte zeigt ihn nur noch an. Die Entscheidungen werden auch bei ausgeschaltetem Hauptschalter berechnet (ohne Aktionen), und ein Thermostat, das nicht erreichbar wird, löst eine neue Bewertung aus.
- Neue Komponente `RoomWatch` (offene Fenster, nicht erreichbare Thermostate); `Notifications` beschränkt sich auf die Hinweise. Die Sensoren „Fenster offen“ und „Thermostate offline“ lesen aus `RoomWatch`.
- Benachrichtigungen nennen genau die betroffenen Räume (Raum-Listener); der Mitternachtswechsel meldet alle Räume.
- Entitäten: gemeinsame Basis `HeizplanRoomEntity` und `async_setup_room_entities`, Räume über `coordinator.room_snapshot`; neue Koordinator-Funktion `async_set_room_enabled`.
- `runtime.ComponentBase` und `Timer` ersetzen die Listener- und Timer-Verwaltung der Komponenten; `issues.set_issue` für alle Reparaturhinweise; `loaded_coordinator` für Aktionen, WebSocket und Reparaturen; `transfer.py` für Import und Export.
- Anwesenheit speichert ihren Zustand in `.storage/heizplan.presence` (Schema 1.6 verwirft `presence_home` und `presence_changed_at` im Hauptspeicher; die Anwesenheit wird nach dem Start neu bestimmt).
- `Deviation` als Datenklasse; der Vertrag zwischen Backend und Karte (Test `test_contract`) deckt Abweichungen, `CardStopped`, Entitätsschlüssel und Raumstatus ab; Übersetzungsschlüssel im Code und in `strings.json` werden gegeneinander geprüft.
- `icons.json` mit Symbolen für Entitäten, Zustände und Aktionen.
- Karte: ein gemeinsamer `HeizplanStore` je Verbindung (ein Abonnement für alle Karten), Zeitleiste unabhängig von der Karte (`TimelineContext`) mit Tests, Sicherung und Import in `backup.ts`, `stats.ts`/`statistics.ts` heißen `stats-calc.ts`/`stats-view.ts`. Die Karte sendet nur noch den Entfernungssensor; den Richtungssensor erkennt die Integration (und entfernt ihn mit dem Entfernungssensor).

### Behoben

- Diagnose-Test fand seinen Snapshot je nach Ladereihenfolge der pytest-Plugins
  nicht.

[Unreleased]: https://github.com/jldillmann/ha-heizplan/commits/main
