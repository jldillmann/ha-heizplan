# Heizplan-Integration – Planung

Dec 10, 2026 · @Jo Luca Dillmann

## Ziel und Leitlinien

Die Integration `heizplan` steuert Better-Thermostat-Thermostate nach einem Wochenplan und wird die Grundlage für die spätere Thermensteuerung über eBUS. Ziele sind einfache Installation, sichere Updates, Stabilität und Testbarkeit.

- **Native Home-Assistant-Bausteine:** Einrichtung über die Oberfläche, eigene Speicherdatei, echte Entitäten und Aktionen, Diagnose und Reparaturhinweise. Im Kern keine Jinja-Templates.
- **Ereignisgesteuert statt Minutentakt:** Die Integration plant den nächsten Schaltzeitpunkt exakt und reagiert nur auf relevante Änderungen.
- **Klare Zuständigkeit:** Better Thermostat bleibt für Fenster, Außentemperatur, Kalibrierung und Heizmodus zuständig. Der Heizplan setzt nur Solltemperatur und Preset.
- **Ausfallsicher:** Fällt die Integration aus, behalten die Thermostate ihren letzten Sollwert. Probleme meldet sie als Reparaturhinweis.
- **Erweiterbar:** Der Wärmeerzeuger (Gastherme) kommt als eigenes Modul hinter einer festen Schnittstelle dazu, ohne den Kern umzubauen.
- **Installation über den Marketplace** (seit Home Assistant 2026.11 Nachfolger von HACS): installieren, einrichten, fertig.

## Vorgehen in Phasen

Jede Phase endet mit einem lauffähigen Stand, den du installieren kannst.

| Phase | Inhalt | Ergebnis |
| --- | --- | --- |
| 0 – Grundlage | Repo, Grundgerüst, CI, Tests der Rechenschicht, Marketplace-Metadaten | Integration lässt sich installieren und einrichten, tut aber noch nichts |
| 1 – Kern | Speicher, Zeitplaner, Vorrang-Logik, Erkennung manueller Änderungen, Aktionen, Entitäten | Heizplan steuert die Thermostate (Preset und Solltemperatur) |
| 2 – Funktionsgleich | Anwesenheit, Vorheizen, geplante Abwesenheit, Feiertage, Boost, Fenster- und Ausfallhinweise, Sicherung, Karte über WebSocket | Anwesenheit, Vorheizen, geplante Abwesenheit, Feiertage, Boost, Hinweise, Sicherung und Karte vollständig |
| 3 – Aufräumen | Reparaturhinweise, Diagnose, Logbuch, Dashboard auf native Karten, Wärmebedarf-Sensoren sammeln Daten | Version 1.0 |
| 4 – Therme | optionales Modul „Therme“ (Vaillant über ebusd): einrichten, beobachten, steuern; Konzept im Abschnitt „Wärmeerzeuger-Modul“ | Versionen 1.2 (beobachten) und 1.3 (steuern) |

## Architektur

Drei Schichten mit klaren Grenzen. Nur die mittlere kennt Home Assistant im Detail; die Rechenschicht ist reines Python und dadurch schnell und vollständig testbar.

```
 Karte (heizplan-card.js)          Dashboards, Automationen, Sprachassistent
        │ WebSocket                          │ Entitäten / Aktionen
        ▼                                    ▼
 ┌──────────────────────── Laufzeit (coordinator) ────────────────────────┐
 │ Zeitplaner (1 Timer) · Zustands-Listener · Kontext-Tracking            │
 │ Anwesenheit · Vorheizen · Fenster/Ausfall · Feiertage · Reparaturen    │
 └───────┬───────────────────────┬───────────────────────┬────────────────┘
         ▼                       ▼                       ▼
  Rechenschicht (engine)   Speicher (.storage)    Wärmeerzeuger (heat_source)
  Vorrang, nächster Wechsel Pläne, Einstellungen  Adapter: ebusd / Hersteller
         │
         ▼
  climate.* von Better Thermostat (Preset, Temperatur)
```

- **engine:** reine Funktionen, bekommen Daten und Uhrzeit hinein, geben Vorgaben und Zeitpunkte zurück.
- **Laufzeit** (Coordinator und seine Komponenten): einziger Ort, der Timer setzt, Zustände liest und Aktionen an den Thermostaten ausführt.
- **store:** lesen, schreiben, Schema-Migrationen (`store.migrate`, auch für importierte Exporte).
- **Plattformen** (`switch`, `sensor`, `binary_sensor`, `select`): dünne Hüllen um den Zustand des Coordinators. Gemeinsame Basis in `entity.py`: `HeizplanEntity` (Entitäten der Integration) und `HeizplanRoomEntity` (eine Entität je Thermostat: hängt am Gerät des Thermostats, liest `coordinator.room_snapshot(entity_id)`); `async_setup_room_entities` legt Raum-Entitäten an und entfernt sie wieder, wenn ein Raum verschwindet. Gelesen wird aus den Daten und dem Zustand der Komponenten; `coordinator.snapshot()` gehört der Diagnose und der WebSocket-Schnittstelle.

### Laufzeit: Coordinator und Komponenten

Der **Coordinator** (`coordinator.py`) hält die Daten und die Entscheidungen, bewertet die Räume (`async_evaluate`) und bietet die Änderungs-Schnittstelle für Aktionen und Entitäten (`async_set_plan`, `async_boost`, `async_import` …). Der **`ClimateWriter`** (`climate_writer.py`) ist der einzige Ort für Aufrufe von `climate.*` an den Thermostaten (an die Wärmequelle schreiben später nur die Adapter des Wärmeerzeuger-Moduls): eigene Kontexte (daran erkennt `OverrideWatch` eigene Änderungen), Zeitlimit, Fehler einmal je Störung melden. Alles, was eigene Listener oder Timer braucht, ist eine **Komponente** mit `async_start()` und `async_stop()` (Protokoll `runtime.Component`). Der Coordinator baut die Liste einmal im Konstruktor, startet sie in dieser Reihenfolge und stoppt sie umgekehrt (optionale Komponenten werden dort bedingt angehängt):

| Komponente | Datei | Aufgabe |
| --- | --- | --- |
| `RegistryWatch` | `registry_watch.py` | Umbenannte Thermostate (Plan zieht mit), entfernte Thermostate (verwaist, Reparaturhinweis). |
| `OverrideWatch` | `override_watch.py` | Zustandsänderungen der Thermostate: manuelle Änderungen (mit Beruhigungszeit nach dem Start), Nachholen, wenn ein Thermostat wieder erreichbar ist. |
| `DeviationTracker` | `deviations.py` | Räume, deren Thermostat nach der Karenzzeit nicht auf der Vorgabe steht. |
| `Scheduler` | `scheduler.py` | Ein Timer auf den nächsten fälligen Zeitpunkt (`engine.due_times`) und die tägliche Auffrischung um Mitternacht. |
| `HolidayCalendar` | `holidays.py` | Feiertage über `calendar.get_events` (heute −8 bis heute +61, Ende exklusiv am Beginn von heute +62): beim Start, um Mitternacht, bei geänderter Einstellung und wenn der Kalender erreichbar wird. Jede Bewertung beim Start wartet begrenzt darauf; die zuletzt geladenen Feiertage liegen in `.storage/heizplan.holidays_cache` und gelten nach einem Neustart bis zum ersten erfolgreichen Laden. Reparaturhinweis, wenn der Kalender fehlt. |
| `Notifications` | `notifications.py`, `notifier.py` | Fenster-Hinweis und Ausfall-Warnung mit einem Timer je Raum (hört auf `RoomWatch`), Tasten „Erinnern“/„Ignorieren“ (`mobile_app_notification_action`). Versand über `notify.mobile_app_*` bzw. `notify.send_message`. Reparaturhinweis, wenn Aktion oder Entität fehlt. |
| `RoomWatch` | `room_watch.py` | Merkt sich je Raum, seit wann ein Fenster offen ist und seit wann das Thermostat nicht erreichbar ist. Meldet Änderungen mit dem betroffenen Raum an die Zuhörer (`add_listener`) und an den Coordinator (`ChangeKind.STATE`). Die Sensoren „Fenster offen“ und „Thermostate offline“ lesen hier. |
| `HeatWatch` | `heat.py` | Wärmebedarf je Raum (Plan und Better-Thermostat-Thermostate ohne Plan) im Cache; meldet nur echte Änderungen als `ChangeKind.HEAT` mit dem betroffenen Raum. Die Wärmebedarf-Entitäten, die Karte und die Diagnose lesen hier. |
| `PresenceWatch` | `presence.py` | Anwesenheit: Zustände der Personen, Verzögerung beim Gehen, sofortige Reaktion beim Kommen, Abgleich nach Start und Einstellungsänderung. Besitzt ihren Zustand (zu Hause seit wann) und speichert ihn selbst in `.storage/heizplan.presence`. |
| `PreheatWatch` | `preheat.py` | Vorheizen: Entfernungs- und Richtungssensor der Proximity-Integration, drei Auslöser mit Haltezeit, Reparaturhinweis bei fehlendem Sensor. |
| `BackupWriter` | `backup.py` | Sicherungsdatei: hängt den Export als eine JSON-Zeile an die Datei einer `notify`-Entität der File-Integration (`backup_target`) an, nach einer Ruhezeit seit der letzten Änderung und täglich; schreibt nur, wenn sich der Inhalt geändert hat. Reparaturhinweis, wenn das Ziel fehlt. |
| `ClimateRetry` | `retry.py` | Bewertet Räume, deren Thermostat sich nicht stellen ließ, alle 5 Minuten erneut, damit der Reparaturhinweis „Thermostat nicht erreichbar“ auch ohne andere Auslöser nach etwa 10 Minuten erscheint. |

Alle Komponenten erben von `runtime.ComponentBase` (Listener und Timer mit `track`/`timer`, werden beim Stoppen automatisch freigegeben; `Timer` mit `at`/`after`/`cancel`). Aufgaben starten Komponenten nur über `spawn(coro, name, background=False)` (Aufgabe des Konfigurationseintrags; `background=True` wird beim Entladen abgebrochen und hält den Start nicht auf). Wiederholte Fehler mit Reparaturhinweis zählt `runtime.FailureStreak` (ein Zähler je Ziel, Hinweis nach drei Fehlschlägen oder zehn Minuten, Ende beim nächsten Erfolg). Meldungen an den Nutzer (Reparaturhinweise) setzt `issues.set_issue`, Fehlertexte kommen aus `runtime.service_error`. Import und Export (Formate, Prüfung) liegen in `transfer.py`.

Geplante Abwesenheiten anlegen, beenden und löschen übernimmt `absences.py` (`coordinator.absences`; keine Komponente, da ohne Listener und Timer).

**Änderungsarten:** Wer sich beim Coordinator anmeldet (`async_add_listener`), erfährt, was sich geändert hat (`ChangeKind`), und kann nur bestimmte Arten abonnieren:

| `ChangeKind` | Bedeutung |
| --- | --- |
| `ROOMS` | Pläne angelegt, gelöscht oder umbenannt; Räume verwaist oder zurück |
| `SETTINGS` | Einstellungen, Abwesenheiten |
| `STATE` | Hauptschalter, Abwesend, Überschreibungen |
| `DECISIONS` | Entscheidungen, nächster Wechsel, Abweichungen |
| `HEAT` | nur der Wärmebedarf eines Raums (Ist-Temperatur, Fenster, `hvac_action`, Sommerbetrieb, `heating_blocked_by`), nie zusammen mit einer neuen Entscheidung |
| `HEAT_SOURCE` | Werte, Vorschlag oder Steuerung der Therme |

Die Schalter hören auf `STATE`, die Sensoren auf `DECISIONS`, die Wärmebedarf-Entitäten zusätzlich auf `HEAT` (`HeatWatch` hält den Bedarf je Raum im Cache und meldet nur echte Änderungen; der Coordinator aktualisiert ihn vor jeder Benachrichtigung), `OverrideWatch` auf `ROOMS` (welche Thermostate beobachtet werden). Raum-Listener (`async_add_room_listener`) erfahren zusätzlich, welche Räume betroffen sind; Entitäten eines Raums aktualisieren sich nur dann. Die WebSocket-Schnittstelle der Karte nutzt dieselben Änderungsarten und `snapshot()`.

**Neue Funktionen** mit eigenen Listenern oder Timern (Anwesenheit, Vorheizen, Feiertagskalender, Hinweise, Wärmeerzeuger) kommen als weitere Komponente dazu, nicht in den Coordinator.
- **Frontend:** Die Integration liefert die Karte selbst aus und registriert sie als Ressource. Kein Kopieren nach `/config/www` mehr, keine Cache-Probleme.

## Datenmodell und Speicherung

Alle Daten liegen in einer eigenen Speicherdatei `.storage/heizplan` (Home-Assistant-`Store` mit Versionsnummer, derzeit Schema 1.7: 1.6 als Grundlage, 1.7 ergänzt nur die Einstellung `boiler_notice`; Migrationshaken `store.migrate`). Sie wird nach jeder Änderung nach etwa 2 Sekunden geschrieben und beim Herunterfahren sofort. Damit entfällt das Verlustfenster des Wiederherstellungs-Speichers, und `.storage` ist in jedem Home-Assistant-Backup enthalten.

| Bereich | Inhalt |
| --- | --- |
| `rooms` | je Thermostat: aktiv, 7 Wochentage mit Zeitfenstern, Ausnahmen je Datum |
| `overrides` | manuelle Änderung oder Boost: seit, bis, Art, Temperatur |
| `absences` | geplante Abwesenheiten: von, bis, Temperatur, Temperatur je Raum |
| `settings` | alle Einstellungen als typisierte Datenklasse mit Standardwerten |
| `order` | Reihenfolge der Räume |
| `active`, `away`, `away_source`, `away_since` | Hauptschalter, Abwesend, wer es zuletzt wann geschaltet hat |

- **Zeitfenster:** `{t: "HH:MM", temp}` oder `{t, preset}`, wie heute. Lokale Zeiten in der Zeitzone von Home Assistant.
- **Feiertage** werden nicht gespeichert, sondern täglich aus dem Kalender geladen und im Speicher gehalten.
- **Umbenennungen:** Benennst du ein Thermostat um, zieht die Integration den Plan automatisch mit. Sie hört dafür auf Änderungen in der Entitäten-Registry.
- **Entfernte Thermostate** werden nicht gelöscht, sondern als verwaist markiert und als Reparaturhinweis gemeldet.
- **Einrichtung:** genau eine Instanz. Einstellungen ändern die Karte, die Aktion `set_settings` und seit 1.1 der Options-Dialog (*Konfigurieren*, gleiche Prüfung wie die Aktion). Metadaten jeder Einstellung (Abschnitt, Grenzen, Entitätsart, Auswahlfeld, Schwärzung in der Diagnose) stehen als `meta(...)` am Feld in `settings.Settings`; `SETTING_BOUNDS`, `ENTITY_SETTINGS`, Options-Abschnitte und Diagnose leiten sich daraus ab. Eine neue Einstellung braucht ein Feld mit `meta(...)`, die Texte in `strings.json` und `translations/`, in der Karte `settings.ts` und `types.ts` sowie ein neu erzeugtes Vertrags-Fixture.

## Entitäten, Aktionen und Schnittstelle zur Karte

Die Integration stellt echte Entitäten bereit, die du in Dashboards und eigenen Automationen ohne Templates nutzen kannst. Die Karte bekommt ihre Daten über eine eigene WebSocket-Schnittstelle statt über große Sensor-Attribute.

**Hausweite Entitäten**

| Entität | Zweck |
| --- | --- |
| `switch.heizplan_aktiv` | Hauptschalter |
| `switch.heizplan_abwesend` | Abwesend (automatisch gesetzt oder manuell, z. B. per Sprachassistent); Attribute `source`, `since` |
| `sensor.heizplan_nachster_wechsel` | Zeitpunkt des nächsten Schaltwechsels über alle Räume; Attribute `thermostat`, `target` |
| `sensor.heizplan_abweichungen` | Anzahl Räume, deren Thermostat nach der Karenzzeit nicht auf der Vorgabe steht (Attribut `rooms`) |
| `sensor.heizplan_raume_heizen` | Anzahl Räume, deren Thermostat gerade heizt (`hvac_action` „heating“ oder „preheating“; ohne `hvac_action` zählt der Raum nicht); Attribut `rooms` |
| `sensor.heizplan_warmebedarf` | größte Differenz Soll minus Ist in K (Attribut `rooms`), `state_class: measurement` für die Langzeitstatistik |
| `binary_sensor.heizplan_heizbedarf` | an, solange mindestens ein Thermostat heizt (`hvac_action` von Better Thermostat); Attribut `rooms` |
| `sensor.heizplan_nachster_anstieg` | Zeitpunkt des nächsten geplanten Temperaturanstiegs eines Raums; Attribute `thermostat`, `temperature`, `delta`. Zählt Zeitfenster der nächsten 8 Tage, Beginn und Ende geplanter Abwesenheiten und das Ende einer manuellen Änderung oder eines Boosts (verglichen mit dem Sollwert, den das Thermostat gerade hält). Ein Preset zählt mit der Temperatur, die Better Thermostat dafür nennt; ist sie unbekannt, zählt der Wechsel nicht. Solange Abwesend aktiv ist, gilt die Abwesend-Temperatur statt des Plans. |
| `sensor.heizplan_fenster_offen` | Anzahl offener Fenster |
| `sensor.heizplan_thermostate_offline` | Anzahl nicht erreichbarer (offline) Thermostate mit Plan |

**Je Raum:** Diese Entitäten hängen direkt am Gerät des jeweiligen Thermostats und erscheinen dort auf der Geräteseite. Die Namen beginnen mit „Heizplan“ (Heizplan Soll, Heizplan Status, Heizplan Wärmebedarf, Heizplan aktiv), damit sie auf der Geräteseite des Thermostats eindeutig sind. Bestehende Installationen behalten ihre bisherigen Entitäts-IDs; die IDs hier gelten für neu angelegte Entitäten.

- `sensor.<gerät>_heizplan_soll`: aktuell gültige Solltemperatur laut Plan. Bei einem Preset gilt dessen Temperatur, sofern der Thermostat sie über `bt_preset_temperatures` nennt, sonst ist der Wert unbekannt (Attribut `preset`).
- `sensor.<gerät>_heizplan_status`: Plan, Manuell, Boost, Geplante Abwesenheit, Abwesend, Offline, Pausiert oder Kein Plan (Attribute `until`, `next_at`, `next_target`).
- `sensor.<gerät>_heizplan_warmebedarf`: Soll minus Ist in K, 0 bei offenem Fenster, ausgeschaltetem Thermostat, Sommerbetrieb oder einem anderen Grund in `heating_blocked_by`; nicht verfügbar, solange das Thermostat offline ist. Attribute `heating` („Heizt“) und `blocked_by` („Blockiert durch“; nur wenn etwas das Heizen verhindert).
- `switch.<gerät>_heizplan_aktiv`: Plan für diesen Raum aktiv oder pausiert.

**Löscht du den Plan eines Raums, verschwinden seine Raum-Entitäten** (und Dashboards oder Automationen, die sie nutzen, laufen ins Leere). Der Wärmebedarf ist 0 bei offenem Fenster, ausgeschaltetem Thermostat, Sommerbetrieb von Better Thermostat (`call_for_heat: false`) oder wenn Better Thermostat das Heizen aus einem anderen Grund blockiert (`heating_blocked_by`, z. B. `door`, `devices_released`, `valve_maintenance`, `startup`); Soll und Wärmebedarf eines Raums sind „nicht verfügbar“, solange sein Thermostat offline ist. Soll zeigt das wirksame Ziel: das geplante, bei manueller Änderung, Boost oder pausiertem Plan die am Thermostat eingestellte Temperatur; bei einem Preset dessen Temperatur aus `bt_preset_temperatures` oder aus den Number-Entitäten des Geräts. Der Heizbedarf eines Raums folgt allein Better Thermostat: an, solange es heizt (seine Toleranz entscheidet, Heizplan hat keine eigene Schwelle).

Ob ein Raum heizt, kommt nur aus `hvac_action` („heating“ oder „preheating“ beim Heizen, „idle“, sobald das Ziel erreicht ist); ohne `hvac_action` zählt ein Raum nicht als heizend und hat keinen Heizbedarf. `call_for_heat` von Better Thermostat ist nur das wetterabhängige Abschaltsignal (Außentemperatur unter der Grenze, für alle Räume an derselben Wetter-Entität gleich) und dient nur als Kennzeichen für Sommerbetrieb – als Heizsignal würde es alle Räume gleichzeitig als heizend melden. Pausierte Räume und Better-Thermostat-Thermostate ohne Plan zählen beim Wärmebedarf, bei „Räume heizen“ und beim Heizbedarf mit dem am Thermostat eingestellten Sollwert mit (Heizplan steuert sie nicht und senkt sie auch bei Abwesend nicht ab); bei Abwesend oder einer geplanten Abwesenheit zählt die Abwesend- bzw. Abwesenheitstemperatur. `blocked_by` übernimmt `heating_blocked_by` neuerer Better-Thermostat-Versionen (sonst abgeleitet: `hvac_off`, dann `window`, dann `no_call_for_heat` = Sommerbetrieb) und erscheint nur, wenn wirklich etwas blockiert – dann hat der Raum keinen Wärmebedarf und heizt nicht; unbekannte neue Werte erscheinen unübersetzt. `null` heißt, nichts blockiert – der Raum ruht nur. Die Karte zeigt dann am Raum den Hinweis „Sommerbetrieb“.

Die Entitäts-IDs entstehen aus den deutschen Namen; Home Assistant macht aus „ä“, „ö“ und „ü“ ein „a“, „o“ und „u“ (`warmebedarf`, `raume_heizen`).

**Aktionen** (Domain `heizplan`): `set_plan`, `delete_plan`, `set_order`, `set_exception`, `set_today`, `set_tomorrow`, `set_settings`, `boost`, `reset_override`, `set_absence`, `end_absence`, `export`, `import`, `backup`; mit Therme `set_heat_source_params`, `add_gas_reading`, `remove_gas_reading`, `set_gas_energy`. `boost` kann mit `until_next_change: true` bis zum nächsten Zeitfenster des Plans laufen (statt für eine Dauer). `set_today` und `set_tomorrow` halten eine Temperatur oder ein Preset als Datums-Ausnahme: heute ab jetzt, morgen ab dem ersten Zeitfenster des Plans, jeweils bis zum Beginn des letzten Zeitfensters dieses Tages (die Abend- und Nachtabsenkung bleibt). Hat der Tag kein späteres Zeitfenster, endet die Ausnahme um 23:59 Uhr mit dem, was der Plan dann hätte. `set_today` beendet eine laufende manuelle Änderung oder einen Boost des Raums und meldet einen Fehler, wenn von heute nichts mehr übrig ist (ab 23:59 Uhr). Jede Aktion prüft ihre Eingaben beim Aufruf, `export` gibt die Daten mit Schemaversion als Antwort zurück, `import` liest nur dieses Format (ältere Schemaversionen über `store.migrate`).

**Karte:** Die Befehle `heizplan/subscribe` und `heizplan/state` liefern der Karte Pläne, Einstellungen und Status. Sie aktualisieren sich bei jeder Änderung sofort; mit dem optionalen Feld `partial` sendet `heizplan/subscribe` bei einer reinen Wärmebedarf-Änderung nur `patch` statt des ganzen Zustands: Besteht alles, was gesammelt gesendet wird, nur aus Änderungsarten aus `PATCH_KEYS` (derzeit `HEAT` → `heat`), enthält `patch` die Schlüssel dieser Arten, sonst kommt der ganze Zustand. Änderungen schreibt die Karte über die Aktionen; das funktioniert auch für Nutzer ohne Administratorrechte.

**Nachvollziehbarkeit:** Jede Schaltung erscheint im Logbuch, etwa „Wohnzimmer → 21,0 °C nach Plan“ oder „Bad manuell bis 08:30“. Dahinter steht das Ereignis `heizplan_event` (`EventLog.add` für eine feste Liste: Soll gesetzt mit Quelle „nach Plan“, „nach Ausnahme“ oder „heute geändert“, manuelle Änderung erkannt/beendet, Boost, Raum pausiert/fortgesetzt, Ausnahmen, Abwesend, Abwesenheit geplant/beginnt/endet, Überschreibungen beendet, Sicherung) mit dem Kontext des Auslösers; `logbook.py` formuliert die deutschen Texte. Dazu gibt es eine Diagnose-Datei zum Herunterladen.

**Kompatibilität ab 1.0:** In allen 1.x-Versionen bleiben Speicherdatei und Export abwärtskompatibel (ältere Schemaversionen über `store.migrate`, neuere werden abgelehnt; Exporte ohne Version nicht mehr angenommen), die WebSocket-Schnittstelle bleibt bei `API_VERSION` 1 und die Felder der Aktionen bleiben stabil (neue Felder nur optional) und Einstellungsbereiche werden nur erweitert. Änderungen am Schema brauchen eine Migration.

## Steuerlogik

Das Herzstück ist eine reine Rechenschicht ohne Home-Assistant-Abhängigkeit (`engine`). Sie beantwortet zwei Fragen: Welche Vorgabe gilt für Raum X zum Zeitpunkt T, und wann ist der nächste Wechsel? Darum herum sorgt eine Laufzeitschicht (`coordinator`) für Timer, Listener und das Setzen am Thermostat.

**Vorrang (höchste zuerst)**

1. Manuelle Änderung oder Boost, bis zu ihrem Ablauf
2. Geplante Abwesenheit
3. Automatische oder manuelle Abwesenheit
4. Einmalige Ausnahme für das Datum
5. Feiertag: Plan von Samstag oder Sonntag
6. Wochentag

**Ausnahme beim Vorrang:** Schaltet eine automatische Quelle (Anwesenheitserkennung oder Vorheizen) „Abwesend“ von aus auf ein, beendet sie zuerst alle manuellen Änderungen und Boosts aller Räume (gespeichert, ein Eintrag „overrides_cleared“ im Ereignisprotokoll) und bewertet dann alle Räume. Automatisch erkannte Abwesenheit schlägt damit die Handeinstellung; kommt jemand zurück, folgen die Räume wieder ihrem Plan. Von Hand gesetztes „Abwesend“ beendet nie Überschreibungen, und ein bereits eingeschaltetes „Abwesend“ löscht nichts. Geplante Abwesenheiten behalten ihren Vorrang wie bisher.

**Baugruppen**

- **Zeitplaner:** Er berechnet für alle Räume den nächsten Wechsel aus Zeitfenstern, Ausnahmen, Feiertagen, Abwesenheiten und Ablauf von Überschreibungen. Dann setzt er genau einen Timer. Die Sommerzeit wird über die lokale Zeitzone korrekt behandelt; der Minutentakt entfällt.
- **Setzen am Thermostat:** Zuerst das Preset, dann bei Bedarf die Temperatur, und nur, wenn sich etwas ändert. Jede eigene Änderung trägt einen gemerkten Kontext.
- **Erkennung manueller Änderungen:** Die Integration hört nur auf die Thermostate mit Plan. Eigene Änderungen erkennt sie an ihrem Kontext. Wechsel, die Better Thermostat selbst auslöst (Fenster, `call_for_heat`, `heating_blocked_by`, Heizmodus), zählen nie als manuell; `hvac_action` dagegen nicht, weil es sich bei jeder Solländerung mitändert, auch bei einer manuellen.
- **Anwesenheit:** Sie wertet die Zustände der ausgewählten Personen direkt aus (leer = alle Personen; zu Hause zählt nur der Zustand `home`), mit Verzögerung beim Gehen und sofortiger Reaktion beim Kommen. Kommt jemand heim, endet eine laufende geplante Abwesenheit (abschaltbar). Nach einem Neustart oder Neuladen rechnet sie die verbliebene Wartezeit nach, statt von vorn zu zählen. Weil Home Assistant beim Neustart den letzten Zustandswechsel der Personen auf den Neustart setzt, speichert sie, ob jemand zu Hause ist und seit wann (eigene Datei `.storage/heizplan.presence`; nicht im Export, beim Import zurückgesetzt). Solange die Personen noch im selben Zustand sind, gilt dieser Zeitpunkt – für die Wartezeit wie für den Vergleich mit einem von Hand gesetzten „Abwesend“; sonst (Wechsel während Home Assistant aus war, nach einer Änderung der Einstellungen) zählt der letzte Zustandswechsel der Personen. Wird `presence_auto` eingeschaltet, gilt die Anwesenheit sofort, ohne Wartezeit und auch gegen einen von Hand gesetzten Schalter. Nach dem Start gleicht sie ab: Ist jemand zu Hause, endet eine automatisch gesetzte Abwesenheit; eine danach von Hand gesetzte bleibt. Wer „Abwesend“ zuletzt geschaltet hat (manuell, Anwesenheit, Vorheizen) und wann, steht im Speicher und als Attribut am Schalter. Ausgewählte Personen, die es nicht gibt, zählen nicht.
- **Vorheizen:** Einfahrt in den Radius mit 45 s Haltezeit, 2 Minuten Fahrt Richtung Zuhause innerhalb des Radius, erneutes Absenken erst ab doppelter Entfernung nach 3 Minuten. Den Proximity-Sensor erkennt sie sprachunabhängig über die Registry (Übersetzungsschlüssel `dist_to_zone`/`nearest_dist_to_zone`); den zugehörigen Richtungssensor findet sie über die eindeutige ID im selben Eintrag und speichert ihn beim Ändern der Einstellungen mit. Wie ein Template-Auslöser löst eine Bedingung nur aus, wenn sie vorher nicht galt; was beim Start oder nach dem Wechsel des Sensors schon gilt, löst nicht aus. Ein geänderter Radius wertet die Bedingungen mit ihrem bisherigen Stand neu aus: Wer dadurch im Radius ist, startet die Haltezeit. Fehlt der Sensor, erscheint ein Reparaturhinweis.
- **Diagnose:** Zeitpunkte, die verraten, wann niemand zu Hause war (`away_since`, `away_due`, `presence_changed_at`, Beginn und Ende geplanter Abwesenheiten, Einträge von Anwesenheit und Vorheizen im Ereignisprotokoll), werden geschwärzt; von den Einträgen bleibt nur die Art.
- **Fenster-Hinweis und Ausfall-Warnung:** ein Timer je Raum statt eines Sensors im Minutentakt. Aktionstasten in der Companion App über die Aktion `notify.mobile_app_*`; für einfache Notify-Entitäten über `notify.send_message`. Nach einem Neustart zählen offene Fenster und nicht erreichbare Thermostate ab dem Neustart neu (die Zeiten werden nicht gespeichert). Eine Meldung wird beim Schließen bzw. bei Rückkehr nur entfernt, wenn sie seit dem Neustart gesendet wurde; ältere Meldungen bleiben in der App stehen. Ist ein Thermostat wieder erreichbar, erhalten `notify`-Entitäten (die keine Meldung entfernen können) „wieder erreichbar“.
- **Feiertage:** Kalender täglich und bei Änderung der Einstellung über `calendar.get_events` laden. Ein mehrtägiger Termin zählt an jedem Tag, den er abdeckt (ganztägige Termine von Beginn bis vor das Ende, Termine mit Uhrzeit an jedem berührten lokalen Datum), begrenzt auf den geladenen Zeitraum heute −8 bis heute +61. Das betrifft z. B. Kalender mit Schulferien.
- **Reparaturhinweise** statt stiller Fehler, zum Beispiel: Thermostat fehlt, Benachrichtigungsdienst existiert nicht mehr, Proximity-Sensor entfernt, Thermostat lässt sich nicht stellen (nach drei Fehlversuchen oder 10 Minuten, Wiederholung alle 5 Minuten), alte Karten-Ressource noch eingetragen. Die Liste mit Ursache und Lösung steht im README unter „Fehlersuche“.

## Wärmeerzeuger-Modul (Phase 4: Therme über eBUS)

**Ausgangslage:** Vaillant-Gastherme (BAI00), nur Heizen, kein Außenfühler; Raumregler calorMATIC 350 (VRT 350); als Anbindung ein ebusd mit C6-Stick und ein Mosquitto-Broker. Das Modul ist optional: ohne Einrichtung gibt es keine Thermen-Komponente, keine Thermen-Entitäten und keinen Kartenteil. Befunde zur Anlage: Projekt-Dokument „Phase 4 – Konzept“.

**Steuerweg (entschieden 21.12.2026): Route B ohne VRT.** Der VRT 350 sendet alle ~10 s `SetMode` an die Therme (`auto;<Vorlauf>;60.0;-;<disablehc>;0;1;0;0;0`, Sperre `auto;0.0;…;1;…`) und überschreibt damit jede fremde Vorgabe; mit dem VRT am Bus geht Route B also nicht, Route A verstellt nur den Raum-Sollwert des VRT und wurde verworfen. In *aktiv* (1.3) ist der VRT vom Bus genommen, und der Heizplan sendet `SetMode` im selben Format. Wirksamer Vorlauf-Soll der Therme = min(Drehknopf, eBUS-Vorgabe) (gemessen). Ohne Regler hält die Therme dauerhaft den Drehknopf-Wert (~60 °C); die Thermostate regeln die Räume weiter über die Ventile. Damit *aus* wieder den VRT nutzt: VRT-Adern von Hand anklemmen oder später optional ein Relais in einer VRT-Ader.

**Einrichtung und Modi.** Config-Subentry `heat_source` („Therme“, höchstens einer): Adapter (`ebusd`), MQTT-Präfix (`ebusd`), Kreis (`bai`) und die Vorlauf-Parameter (Untergrenze, Obergrenze, Grundwert ohne Außentemperatur, Raumtemperatur (Auswahl und feste Zahl), Steigung und Krümmung der Heizkurve mit Außentemperatur, Zuschlag je Kelvin Bedarf, Vorlaufzeit vor einem geplanten Anstieg); änderbar über „Neu konfigurieren“, die Aktion `heizplan.set_heat_source_params` und die Thermen-Karte. Modus und Vorlauf-Parameter stehen im Subentry und gelten ohne Neuladen; nur Hinzufügen, Entfernen und eine Änderung von Adapter, Präfix oder Kreis laden den Eintrag neu. Nicht Teil von Export/Import.

- *aus:* Der Heizplan fasst die Therme nicht an, auch nicht lesend.
- *beobachten* (1.2): lesen, Vorschlag berechnen, Übersicht, Brennerstatistik und Empfehlungen; schreibt nie.
- *aktiv* (1.3): sendet `SetMode` nach dem Vorschlag (Abschnitt „Steuern (1.3)“); nur aus *beobachten* heraus, mit gelesener Therme und ohne fremden Regler.
- Der Wechsel ist jederzeit möglich und steht im Verlauf.

**Was der Kern dem Modul liefert:** Heizbedarf je Raum (`HeatWatch`: heizt Better Thermostat?) und Wärmebedarf in K (Höhe des Vorlaufs), nächster geplanter Temperaturanstieg (`engine.next_rise`), Hauptschalter, optional die Außentemperatur der Einstellung `outdoor_sensor`.

**Bausteine im Code** (`custom_components/heizplan/heat_source/`)

- `logic.py` – rein (in `PURE_MODULES`): `proposal()` (Vorschlag), `burner_stats()` (Brennerläufe der letzten 24 h), `recommendations()` (Takten, kleine Spreizung), `knob_limit()` (Drehknopf aus `FlowTempDesired` < `ExtFlowTempDesiredMin`).
- `adapter.py` – Schnittstelle `HeatSourceAdapter` (`poll`: was wie oft abfragen, `at_start`: was beim Brennerstart, `live`: wie lange ein Wert gilt, `async_subscribe`, `async_request`; ab 1.3 Schreiben) und `ADAPTERS`; eine neue Anbindung (Hersteller-Integration, Wärmepumpe) ist ein weiterer Eintrag.
- `ebusd.py` – Adapter, einziger Ort, der Topics kennt; ignoriert gespeicherte (retained) Nachrichten. Abonniert `<präfix>/<kreis>/<Name>` (JSON von `--mqttjson` oder `wert;…`) und fordert Werte direkt an (`…/<Name>/get`, leere Nachricht), weil ebusds eigene Abfrage jeden Wert nur etwa alle 7 min liest: alle 60 s `FlowTemp`, `ReturnTemp`, `Flame`, `Statenumber`, `WP` (d.10, Heizungspumpe), `ModulationDesired` (zusätzlich gleich beim Brennerstart); alle 5 min `WaterPressure`, `FlowTempDesired`, `ExtFlowTempDesiredMin`; stündlich Geräteparameter (`PartloadHcKW` d.00, `BlockTimeHcMax` d.02, `FlowsetHcMax` d.71, `HcPumpMode`, `WPPostrunTime`) und Zähler (`HcStarts`, `HcUnderHundredStarts`, `HcHours`). `SetMode` eines Reglers am Bus wird mitgelesen. MQTT ist nur `after_dependencies`; fehlt es, gibt es einen Reparaturhinweis.
- `reader.py` – `BoilerReader` (gehört der Komponente): eine Start-Aufgabe (bei fehlendem MQTT neue Versuche nach 10 s … 5 min, Reparaturhinweis), Abfragen im Takt des Adapters, Werte mit Alter, Verbindung (getrennt nach 3 min ohne Nachricht), Brennerläufe (aus `Flame`; nur gesehenes Aus→An bis An→Aus, Lücken beenden einen Lauf), kurzer Verlauf (2-Minuten-Raster, nur für die mittlere Spreizung; die Kurven der Karte kommen aus dem Home-Assistant-Verlauf der Sensoren); Stopp bricht auch einen wartenden Start ab.
- `command.py` – rein (in `PURE_MODULES`): `command()` entscheidet aus Vorschlag, Thermenwerten, Parametern und `WriterState` (monotone Uhr), was gesendet wird; `Echo` erkennt das eigene Echo.
- `writer.py` – `BoilerWriter` (gehört der Komponente): in *aktiv* und (ohne zu senden) *beobachten* bei jeder Änderung und alle 30 s entscheiden, in *aktiv* senden (`async_write` des Adapters), eigenes Echo von fremden `SetMode` unterscheiden, bei fehlendem Echo oder fremdem Regler die Komponente zurück auf *beobachten* schicken. Brennerpause und Sperre nach dem Heizen stehen in *aktiv* mit Uhrzeit in `.storage/heizplan.boiler_block` (nur beim Beginn und Ende geschrieben) und gehen nach einem Neustart weiter; brennt der Brenner beim ersten Lesen oder ist ihre Zeit um, entscheidet der Writer neu. Ein geplanter Anstieg während des Neustarts verkürzt die Sperre wie sonst (`scheduler.rose_since`; nicht erkannt wird das Ende einer Übersteuerung in dieser Zeit). Anders als nach 5 min Stille im Betrieb gilt die Pause auch nach längerem Ausfall bis zu ihrer Zeit: Hat die Therme inzwischen am Drehknopf geheizt, sind die Heizkörper erst recht warm. Vorlauf und Bedarf werden nie daraus wiederhergestellt.
- `control.py` – Komponente `HeatSourceControl`, nur bei eingerichtetem Subentry in der Komponentenliste: Modus, Vorlauf-Parameter, Vorschlag (neu bei `DECISIONS`, `HEAT`, `SETTINGS`, `STATE`, geänderter Außentemperatur `outdoor_sensor`, geändertem d.71 und zu Beginn der Vorlaufzeit eines geplanten Anstiegs); meldet `ChangeKind.HEAT_SOURCE`, neue Messwerte höchstens alle 30 s. Ab 1.3 einziger automatischer Schreiber zur Therme.
- `gas.py` – rein: summiert die Energiezähler der Therme (`PrEnergySumHc1`–`3`, `Hwc1`–`3`) und kalibriert sie mit Ablesungen des Gaszählers (Ausgleichsgerade ab 1 m³ Spanne). `gas_meter.py` speichert den Stand in `.storage/heizplan.gas` (nicht im Export) und nimmt Ablesungen an. Aktionen `add_gas_reading`, `remove_gas_reading`, `set_gas_energy` (nur Administratoren); Sensoren *Gasverbrauch (geschätzt)* und *Gasverbrauch in kWh (geschätzt)* (fortlaufend, fürs Energie-Dashboard) und *Gasverbrauch heute (geschätzt)*, dazu *Gaszählerstand (geschätzt)* (ab der letzten Ablesung, ohne `state_class`, weil eine Ablesung ihn auch senkt); im Snapshot `heat_source.gas`, in der Karte `heat-source-gas.ts`.
- `days.py` – rein: Summen je lokalem Tag (400 Tage; Starts, Läufe und ihre Dauer, kleine Leistung bis 60 % Modulation, Außentemperatur, Bedarf, Minuten unter Heizplan, also in *aktiv* und nicht still; bis 5 % eines Tages zählen nicht), Gas je Gradtag (20 °C, nur vollständige Tage mit mindestens 22,5 h unter 15 °C), Vergleich *beobachten*/*aktiv* der letzten 60 Tage und der Rat zur Steigung (14 Tage; nur Zeiten unter Heizplans Steuerung, in denen die Kurve und keine Grenze den Vorlauf bestimmt hat, an mindestens 3 Tagen und 3 h. Steiler: Der maßgebende Raum wird seit mindestens 2 h auf dasselbe Soll geheizt, seit 1 h nicht mehr wärmer, und ihm fehlen im Mittel mehr als 0,6 K. Flacher: unter 10 °C draußen weniger als 30 % der Zeit Bedarf. Andere Kurvenwerte beginnen neu). `day_log.py` füttert es aus Reader und Steuerung und speichert in `.storage/heizplan.boiler_days`; im Snapshot `heat_source.days`, in der Karte `heat-source-days.ts`.
- `alerts.py` – `BoilerAlerts`: Störung (Fehlercode, sonst S.53/54/96/98 ab 10 min), Wasserdruck unter 0,8 bar ab 10 min, Temperaturbegrenzer (Zähler d.60 gestiegen), und in *aktiv*: seit 30 min wird nichts gesendet (keine Werte, Raum nicht erreichbar; nicht beim Frostschutz). Je Vorkommen einmal gemeldet (Einstellung `boiler_notice`), immer im Protokoll; Entwarnung, wenn der Wert, der die Störung gemeldet hat, wieder in Ordnung ist, beim Druck erst nach 6 h ab 1,0 bar (er schwankt mit der Wassertemperatur). Gemeldetes übersteht Neustarts; was niemanden erreicht, wird alle 10 min erneut gesendet. Das gilt auch für den Rückfall auf *beobachten*, den die Einstellung nicht abschaltet.
- `state_file.py` – gemeinsames Laden und Speichern der Zustandsdateien (beschädigte wird beiseitegelegt, eine neuere bleibt unangetastet).
- `command.ends_at` – bis wann ein befristeter Zustand spätestens endet (`control.until`).
- *Modulation:* Die Therme meldet Sekunden vor dem Ende eines Laufs 100 %. Ein Wert zählt deshalb erst, wenn er 8 s alt ist und der Brenner danach noch als brennend gemeldet wurde.
- `boiler_params.py` – `BoilerParams`: die änderbaren Einstellungen (Grenzen; d.00 nur verringern bzw. zurück). Einziger Weg ist der WebSocket-Befehl `heizplan/set_boiler_parameter` (`parameter`, `value`, `expected`; nur Administratoren), bewusst ohne Aktion und ohne beschreibbare Entität. Schreibt einen Wert einmal, liest ihn zurück und merkt sich den Wert von vor der ersten Änderung. ebusd braucht `--accesslevel=*` und darf nicht mit `--readonly` laufen. Im Snapshot `heat_source.boiler_params`, in der Karte `heat-source-params.ts`.
- Entitäten (Gerät „Therme“ am Subentry): Auswahl *Modus*; Sensoren *Vorlauf-Vorschlag*, *Vorschlag* (Grund), *Brennerstarts 24 h*, *Brennerlaufzeit* (Mittel 24 h), *Außentemperatur* (der Wert, mit dem die Heizkurve rechnet; unbekannt ohne); Binärsensoren *Brenner* und *Heizungspumpe* (für den Verlauf in Home Assistant und die Übersicht) und *Verbindung* (Diagnose); Sensoren der gelesenen Werte (*Vorlauf*, *Rücklauf*, *Spreizung*, *Modulation* nur bei Flamme: Die Therme meldet bei ausgeschaltetem Brenner 100 %, deshalb zählt nur ein Wert, vor und nach dem der Brenner gemeldet brannte, *Wasserdruck*; Diagnose: Vorlauf-Soll der Therme, Vorgabe des Raumreglers, Statusnummer, d.00, d.02, d.71, Brennerstunden, Brennerstarts) – unabhängig davon, welche Entitäten die ebusd-Discovery anlegt. Das Gerät zeigt das Gerät des Adapters (ebusd per MQTT-Discovery) als „Verbunden über“ (`device_hint` des Adapters).
- Snapshot/WebSocket: Block `heat_source` (`null` = nicht eingerichtet), Teil-Update bei `ChangeKind.HEAT_SOURCE`. `ChangeKind.ALL` enthält `HEAT_SOURCE` nicht, damit nicht jede Entität jede Minute neu geschrieben wird.
- Karten: `heizplan-overview-card` (erste Ansicht „Übersicht“ des Strategie-Dashboards: nur der Ist-Zustand – Brenner-Zeitleiste 12 h aus dem HA-Verlauf des Sensors „Brenner“, Therme, Leitungen, die nur bei tatsächlichem Durchfluss fließen, Raumkacheln; ohne Therme nur die Räume) und `heizplan-heat-source-card` (Ansicht „Therme“, nur wenn eingerichtet: Statusblock, einklappbare Abschnitte (Auswahl in `localStorage`, Geschlossenes wird nicht gerendert), Statistik je Tag, Zustandsband aus dem Verlauf des Sensors „Steuerung“, Verlauf 1/2/4/8/12/24 h aus dem HA-Verlauf der Thermen-Sensoren (Linien über die Legende ausblendbar, Auswahl in `localStorage`; Außentemperatur mit eigener Skala rechts, mindestens 4 K; Zoom per Pinch, Ziehen, Strg+Rad oder Tasten ab 10 Minuten, Mittelung und Zeitmarken folgen dem sichtbaren Ausschnitt; Fensterrechnung in `chart-window.ts`), Parameter, Erklärungen).

**Vorschlag (1.2)**

1. Treibende Räume: Räume, die Better Thermostat gerade heizt, erreichbar. Steht ein geplanter Anstieg innerhalb der Vorlaufzeit an, zählt sein Raum mit neuem Ziel minus Ist-Temperatur als Bedarf (`rise`; Vorlaufzeit standardmäßig 0 = aus) – nur bei eingeschaltetem Hauptschalter; ist er aus, heizen die Thermostate trotzdem weiter, ihr Bedarf zählt also.
2. Gesamtbedarf = Summe der Kelvin der treibenden Räume (`total`, für die Steuerung).
3. Keine treibenden Räume → Therme sperren (`no_demand`).
4. Sonst Vorlauf = Grundwert (mit Außentemperatur: Raum + Steigung × 30 × ((Raum − außen)/30)^(1/n) mit dem Heizkörperexponenten n, Standard 1,3, 1 = Gerade; die Steigung ist die der Geraden bis 30 K unter der Raumtemperatur; „Raum“ ist je nach `curve_reference` die Solltemperatur jedes treibenden Raums für sich (Standard: der Raum mit dem höchsten Vorlauf entscheidet, mit seinem eigenen Bedarf) oder die mittlere, gehalten in 15–25 °C, oder die feste Zahl `curve_room`) + Zuschlag × Bedarf des maßgeblichen Raums in K, begrenzt auf [Untergrenze, min(Obergrenze, d.71)], auf 0,5 °C gerundet (`demand`). Fällt die Außentemperatur aus, zählt ihr letzter Wert noch 6 h (nur im Speicher, nicht über einen Neustart), erst dann der Grundwert.

Die Rechnung (`flow_parts`) liefert die Zwischenwerte mit (`proposal.parts`: Grundwert bzw. Heizkurve, Zuschlag, Grenzen); im Modus *aktiv* sagt `control.adjusted`/`basis`, was die Steuerung daran geändert hat (sanfter Start `soft`, Halten im Lauf `hold`, kein Anheben in der Sperrzeit der Therme `lockout`, Grenze `limit`). Die Karte zeigt daraus „So entsteht der Vorlauf“ und rechnet die Vorschau im Parameter-Formular mit derselben Formel (Testvektoren `flow_vectors` im Vertrag).

**Dauerhafte Parameter der Therme schreibt Heizplan nie automatisch** (Gewährleistung, Speicher, Rückfall bei Ausfall). Nur ein Administrator kann einzelne davon (d.00, d.01, d.02, d.18) in der Karte mit Bestätigung ändern; Empfehlungen setzt Heizplan nie selbst um.

**Steuern (1.3)** – Konzept 22.12.2026, Projekt-Dokument „1.3-Konzept“ (unabhängig geprüft, Abgleich mit Thriftherm, MIT: Ideen und Zahlen übernommen).

- *Grundregel:* Ob ein Raum Wärme braucht, entscheidet allein Better Thermostat; die Regeln wirken nur darauf, wann die Therme freigegeben wird und mit welchem Vorlauf.
- *Senden:* die Steuerung sendet nur `SetMode` (`<präfix>/<kreis>/SetMode/set`, nie `retain`) im Format des VRT: Heizen `auto;<Vorlauf>;60;-;0;0;1;0;0;0`, Sperren `auto;0.0;60;-;1;0;1;0;0;0` (Therme nur Heizung). Wiederholung alle 2 min, bei Änderung sofort, aber frühestens 10 s nach der letzten Sendung. Voraussetzung: ebusd mit `--accesslevel=*` (sonst verwirft ebusd stillschweigend), VRT vom Bus.
- *Fail-safe:* nichts senden bei fehlender Verbindung, veralteten Werten (Vorlauf, Flamme, Statusnummer), fehlenden Raumdaten, einem Raum > 10 min offline, im Frostschutz der Therme (S.34) und solange Home Assistant startet. Ist ein Raum kürzer offline, läuft eine Heizphase weiter (`wait_rooms`); neu gesperrt wird nur mit vollständigen Raumdaten. Die Therme folgt nach 9–16 min ihrem Drehknopf.
- *Gegen Takten (Parameter):* Mindest-Sperrzeit nach einer Heizphase (20 min; ein geplanter Anstieg – mit Vorheizen der kommende, sonst der seit Ende des Bedarfs eingetretene – verkürzt auf die Verweilzeit), Mindest-Brenndauer (10 min: ein junger Lauf wird bei Ende des Bedarfs noch nicht gesperrt), Mindestbedarf (0 K = aus) mit Sammelzeit (20 min), nur für die Freigabe – eine laufende Heizphase endet erst, wenn kein Raum mehr heizt. Fest: 5 min zwischen Heizen und Sperren, kurze Bedarfslücken (60 s, nach einem geplanten Anstieg 5 min) beenden keine Heizphase, Anheben nicht während S.5–S.8 (höchstens 30 min), nach S.53/54/96/98 30 min keine Freigabe. Nach > 5 min ohne Senden beginnt die Entscheidung neu.
- *Ein Brennerlauf (1.4):* Gemessen an einer BAI00 (22.–24.12.2026): In den ersten rund 5 min brennt sie mit Mindestleistung, danach mit voller Leistung, wenn das Wasser mehr als 3 K unter der Vorgabe liegt, und mit Mindestleistung, sobald es darüber liegt; bei Vorgabe + 5 K schaltet sie ab. Daraus: *Sanfter Start* (`soft_start`, 15 K, 0 = aus): Vorgabe beim Start = Wasser + 15 K, höchstens der berechnete Vorlauf; im Lauf folgt sie dem Wasser 1 K darunter (Vorlauf aus `Status01`, alle 10 s), ohne frischen Messwert oder nach 30 min gilt sofort der berechnete Vorlauf. In 41 aufgezeichneten Läufen hätte ein Puffer von 10 K einige Läufe zu früh beendet, 15 K keinen. Bei brennendem Brenner wird nie gesenkt (Grenzen gelten immer). In der Sperrzeit der Therme sinkt die Startvorgabe mit dem abkühlenden Wasser (in Schritten ab 2 K), weil der Brenner starten kann, bevor das Ende der Sperrzeit gelesen ist.
- *Brennerpause (1.4):* `run_pause` (Standard 0 = aus): Nach einem Lauf ab 5 min sperrt Heizplan weiter, obwohl Räume Wärme brauchen (`waiting`/`run_pause`), höchstens 4 × Lauflänge. Entfällt, wenn ein Raum mindestens `pause_below` (1 K) unter dem Soll liegt; ein geplanter Anstieg oder so großer Bedarf beendet sie, frühestens nach 5 min. Endet der Bedarf in der Pause, zählt die Mindest-Sperrzeit ab ihrem Beginn und die Pause läuft weiter; sie endet nie in eine Freigabe ohne Bedarf. Läufe für Warmwasser zählen nicht. Die Heizphase läuft dabei weiter: Ob ein Raum Wärme braucht, entscheidet weiter Better Thermostat. Modellrechnung für ein Haus mit 0,7 kW Bedarf und 4,8 kW Mindestleistung: etwa 80 Starts am Tag bei 35 °C, 18–27 bei 50 °C, 12–18 mit 45 min Pause.
- *Entfallen (1.4):* `ramp_*`, `fall_*`, `lower_*` (Anstiegsgrenze, langsames Absenken, Absenken bei wenig Bedarf). Die Aktion nimmt sie bis 2.0 ohne Wirkung an (`RETIRED_PARAMS`).
- *Echo:* Gesendet wird in halben Grad (so nimmt die Therme den Wert, auch nie über einem krummen d.71). ebusd veröffentlicht, was es selbst schreibt, möglicherweise mehrfach und bei zwei nahen Sendungen auch über Kreuz. Deshalb merkt sich `Echo` alle jüngeren Sendungen: das erste gleiche `SetMode` innerhalb von 60 s und Wiederholungen bis 15 s danach sind eigene. Alles andere ist fremd; erst das zweite innerhalb von 60 s → *beobachten*, `heat_source_foreign`, Benachrichtigung (der VRT sendet alle 10 s). Drei Sendungen ohne Echo, während andere Werte ankommen → *beobachten*, `heat_source_no_echo`, Benachrichtigung. Die Hinweise verschwinden beim nächsten Umschalten auf *aktiv*.
- *Entitäten:* Auswahl *Thermensteuerung* mit *aktiv* (auf *aktiv* schalten nur Administratoren; Automationen ohne Benutzer dürfen); Sensor *Steuerung* (heizt / gesperrt / wartet / sendet nichts / Störung, Attribute Grund und gesendeter Vorlauf). Snapshot: `heat_source.control`.
- *Probelauf (1.3.1):* In *beobachten* entscheidet dieselbe Logik mit, ohne zu senden (`control.dry_run`); Sensor *Vorlauf der Steuerung* für den Verlauf. Die Diagnose enthält die letzten 200 Ereignisse der Steuerung und die letzten 100 Brennerläufe.
- *Vorheizen vor geplantem Anstieg* (`rise_lead`) ist seit 1.3.1 standardmäßig aus; der Bedarf ist Zieltemperatur minus Ist, nicht die Höhe des Sprungs. Eintrag-Version 1.3 ersetzt unveränderte alte Vorgaben einmalig.
- Die Steuerung schreibt weiterhin nie dauerhafte Parameter der Therme.

## Karte und Dashboard

Die Karte bleibt optisch, wie sie ist (Nordisch, 24-Stunden-Zeitstrahl, mobile Ansicht). Geändert wird, woher sie ihre Daten bekommt und wie das Dashboard drumherum aufgebaut ist.

**Karte**

- liest per WebSocket-Abo statt aus Sensor-Attributen; der Verlauf für die Statistik kommt weiter aus der History-Schnittstelle
- schreibt über `heizplan.*`-Aktionen statt Scripts
- wird von der Integration ausgeliefert und automatisch als Ressource eingetragen; Loader und `version.json` entfallen
- Neu aufgebaut in **TypeScript (strict) mit Lit**, wie das Frontend von Home Assistant selbst; aufgeteilt in Module (Zeitstrahl, Editor, Einstellungen, Statistik), gebaut mit esbuild zu einer Datei. Optik und Bedienung der früheren Karte 5.5 bleiben erhalten (Nordisch, 24 h, Handyansicht)
- Typen für Pläne, Einstellungen und WebSocket-Antworten passend zu `models.py`; ein Test prüft, dass beide Seiten übereinstimmen
- Werkzeuge: ESLint, Prettier, Vitest für die Logik (Zeitstrahl, Zeitzone, Formatierung), Playwright für Desktop- und Handyansicht; die CI baut die Karte bei jedem Pull Request und Release
- Umstellung in Phase 2 zusammen mit dem Wechsel auf WebSocket und Aktionen, nicht als eigener Umbau vorher
- visueller Karteneditor (`getConfigElement`) und Eintrag in der Kartenauswahl (`window.customCards`)

**Begriffe der Oberfläche** (ein Wort pro Sache, in allen Texten der Karte gleich)

| Begriff | Bedeutung | Aktion zum Beenden |
|---|---|---|
| Plan | Wochenplan eines Raums, „Plan pausiert“ schaltet ihn ab | – |
| Manuell | Von Hand geänderter Sollwert, mit Ende („Manuell bis 14:00“) oder „Manuell, ohne Ende“ | „Manuell beenden“ |
| Boost | Kurzes Aufheizen auf die Boost-Temperatur | „Boost beenden“ |
| Geplante Abwesenheit | Abwesenheit mit Beginn und Ende (etwa für eine Reise), mit Koffer-Symbol; in der Oberfläche heißt sie immer so | „Abwesenheit beenden“ |
| Abwesend | Niemand zu Hause (von Hand oder automatisch erkannt); nicht zu verwechseln mit der geplanten Abwesenheit | Schalter „Zuhause/Abwesend“ |
| Offline | Thermostat nicht erreichbar. Als alleinstehende Bezeichnung (Status, Badge) groß „Offline“, nur im Satz klein („das Thermostat ist offline“) | – |

Abbrechen heißt immer „Abbrechen“ (Editor, Dialoge, Import); „Verwerfen“ und „Zurück zum Plan“ gibt es nicht mehr. Schriftgrößen der Karte: 12 / 14 / 16 / 22 px, kleinste Schrift 12 px; Eingabeelemente und Tippflächen mindestens 40 px.

**Dashboard** (Abschnittsansicht bleibt)

- Mushroom-Titel und -Chips ersetzen durch die eingebaute Überschriftenkarte mit Badges für Aktiv, Abwesend, Fenster und Störungen. Damit braucht das Heizplan-Dashboard nichts mehr aus dem Marketplace außer dem Heizplan selbst.
- optional je Raum eine Kachelkarte mit den Klima-Funktionen (Solltemperatur, Preset) für schnelles Eingreifen
- Breiten über `grid_options` statt fester Spalten, damit Handy und Tablet sauber umbrechen
- ein mitgelieferter Dashboard-Entwurf, den du im Dashboard-Editor einfügen kannst

## Aufbau des Repositorys

Vorschlag für den Namen: `ha-heizplan`. Integration und Karte liegen im selben Repo, damit sie immer zusammenpassen.

```
ha-heizplan/
├─ custom_components/heizplan/
│  ├─ __init__.py          Einrichtung, Abbau, Aktionen registrieren
│  ├─ manifest.json        Domain, Version, Abhängigkeiten
│  ├─ const.py
│  ├─ config_flow.py  options_flow.py   Einrichtung und Einstellungen
│  ├─ store.py             Speicher und Migrationen
│  ├─ models.py            Datenklassen: Raum, Zeitfenster, Abwesenheit
│  ├─ settings.py          Einstellungen mit Metadaten, Umwandlung und Prüfung (ohne HA)
│  ├─ engine.py            Vorrang und nächster Wechsel (ohne HA)
│  ├─ transfer.py          Export- und Importformat
│  ├─ coordinator.py       Daten, Entscheidungen, Änderungs-Schnittstelle
│  ├─ runtime.py           gemeinsame Typen der Laufzeit (ChangeKind, Snapshot,
│  │                       ComponentBase, FailureStreak, state_number)
│  ├─ climate_writer.py    einziger Aufrufer von climate.*
│  ├─ registry_watch.py  override_watch.py  deviations.py  scheduler.py
│  ├─ holidays.py          Feiertage aus dem Kalender
│  ├─ notifications.py  notifier.py  room_watch.py   Fenster- und Ausfallhinweise
│  ├─ heat.py              Wärmebedarf je Raum (HeatWatch)
│  ├─ presence.py  preheat.py   Anwesenheit, Vorheizen
│  ├─ backup.py  retry.py  absences.py   Sicherung, Wiederholung, geplante Abwesenheiten
│  ├─ heat_source/         Therme: siehe „Bausteine im Code“ im Abschnitt Wärmeerzeuger-Modul
│  ├─ entity.py            Basisklassen der Entitäten
│  ├─ switch.py  sensor.py  binary_sensor.py  select.py
│  ├─ services.py  services.yaml
│  ├─ websocket.py         Schnittstelle zur Karte
│  ├─ frontend.py          Karte ausliefern und registrieren
│  ├─ issues.py  repairs.py  diagnostics.py  logbook.py
│  ├─ strings.json  translations/de.json, en.json   Texte nur auf Deutsch (Kopien von strings.json: script/sync_translations.py)
│  └─ www/heizplan-card.js gebaute Karte
├─ frontend/              Quelltext der Karte (TypeScript + Lit), esbuild
├─ tests/                 pytest-homeassistant-custom-component
├─ docs/                  Anleitung, Architektur, Entscheidungen
├─ examples/dashboard.yaml
├─ .github/workflows/     Tests, Lint, Validierung, Release
├─ hacs.json              Metadaten für den Marketplace
├─ pyproject.toml         ruff, mypy, pytest
├─ CHANGELOG.md  README.md  LICENSE (MIT)
```

**Branches und Versionen:** `main` ist immer lauffähig, Arbeit in kurzen Feature-Branches mit Pull Request. Versionen nach SemVer, Tags `v0.1.0` usw.; der Marketplace zeigt Updates anhand der GitHub-Releases an.

## Qualitätssicherung: Tests, CI, Releases

- **Rechenschicht:** Tabellentests für Vorrang, Feiertage, Ausnahmen, geplante Abwesenheit sowie Mitternacht und Sommer-/Winterzeit. Laufen in Sekunden.
- **Integrationstests** mit `pytest-homeassistant-custom-component`: Die vier heutigen Szenarien (Ablauf, Erinnern und Sicherung, geplante Abwesenheit, Ausfall) werden übernommen und um Neustart, Umbenennen und Import ergänzt. Zeit wird mit `freezer` vorgespult statt gewartet.
- **Karte:** Playwright-Tests gegen eine Testseite mit simuliertem `hass`-Objekt, Desktop- und Handybreite, wie bisher.
- **CI (GitHub Actions)** bei jedem Pull Request: ruff, mypy, pytest mit Abdeckungsbericht, `hassfest` und die Marketplace-Validierung, Build der Karte.
- **Release:** Die Version steht vorher in `manifest.json`, `pyproject.toml` und `frontend/package.json`, die Karte ist gebaut und eingecheckt. Das Release startet von Hand (Actions → Release → Run workflow auf `main`) oder durch einen Tag `v<version>`. Der Workflow prüft, dass die Versionen übereinstimmen, führt Tests, Sicherheitsprüfung sowie hassfest und HACS-Validierung aus und erzeugt das GitHub-Release mit den Notizen aus dem Changelog-Abschnitt der Version. Vorabversionen sind nur Versionen mit `-`.
- **Mindestversion:** Home Assistant 2026.12 (Entscheidung vom 10.12.2026), festgelegt in `hacs.json`. Eine Prüfung zur Laufzeit gibt es nicht.
- **Sicherheitsprüfung** bei jedem Pull Request, wöchentlich und als Voraussetzung für jedes Release: Sicherheitsregeln im Linter (bandit), Schwachstellen-Scan der ausgelieferten Abhängigkeiten (Python laut `manifest.json`, npm-Pakete der Karte), Suche nach versehentlich eingecheckten Geheimnissen. Werkzeuge, die nur für Tests gebraucht werden, werden geprüft und gemeldet, blockieren aber nicht.
- **Struktur-Reviews:** Am Ende jeder Phase, vor Version 1.0 und vor dem Thermen-Modul prüft ein unabhängiger Agent den gesamten Code auf zwei Fragen: Lassen sich die nächsten geplanten Funktionen ohne Umbau des Kerns ergänzen (Erweiterbarkeit)? Und gibt es unnötigen Overhead, der sich vereinfachen oder zusammenfassen lässt (doppelte Logik, toter Code, überflüssige Abstraktionen, unnötig komplexe Funktionen)? Der Code soll so kompakt wie sinnvoll sein; ein Modul wird nur geteilt, wenn es mehrere Aufgaben vermischt oder schwer lesbar wird, nie allein wegen einer Zeilenzahl. Die Komplexitätsprüfung je Funktion (C90) bleibt; eine begründete Ausnahme darf ein gezieltes `# noqa: C901` mit Begründung tragen. Die Befunde landen in einem eigenen Refactoring-Pull-Request, bevor die nächste Phase beginnt.

## Entscheidungen

Am 10.12.2026 gemeinsam festgelegt:

| Frage | Entscheidung |
| --- | --- |
| Sichtbarkeit | Das Repository ist öffentlich; Installation über den Marketplace (HACS) als benutzerdefiniertes Repository. |
| Repo-Name und Domain | `ha-heizplan`, Domain `heizplan` |
| Sprache | Code und Bezeichner auf Englisch; Oberfläche, README und Doku nur auf Deutsch |
| Lizenz | MIT |
| Therme | optionales Modul in Stufen (Einrichtung, Beobachten, Steuern); Steuerweg: `SetMode` über ebusd, ohne Raumregler am Bus (21.12.2026) |
