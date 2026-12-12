# Heizplan-Integration – Planung

Dec 10, 2026 · @Jo Luca Dillmann

## Ziel und Leitlinien

Die Integration `heizplan` übernimmt das Verhalten des YAML-Pakets 5.5 unverändert und wird die Grundlage für die spätere Thermensteuerung über eBUS. Für dich ändert sich in der Bedienung nichts; Installation, Updates, Stabilität und Testbarkeit werden besser.

- **Funktionsgleich zuerst:** Die Testszenarien des Pakets gelten als Spezifikation. Neue Funktionen kommen erst danach.
- **Native Home-Assistant-Bausteine:** Einrichtung über die Oberfläche, eigene Speicherdatei, echte Entitäten und Aktionen, Diagnose und Reparaturhinweise. Im Kern keine Jinja-Templates.
- **Ereignisgesteuert statt Minutentakt:** Die Integration plant den nächsten Schaltzeitpunkt exakt und reagiert nur auf relevante Änderungen.
- **Klare Zuständigkeit:** Better Thermostat bleibt für Fenster, Außentemperatur, Kalibrierung und Heizmodus zuständig. Der Heizplan setzt nur Solltemperatur und Preset.
- **Ausfallsicher:** Fällt die Integration aus, behalten die Thermostate ihren letzten Sollwert. Probleme meldet sie als Reparaturhinweis.
- **Erweiterbar:** Der Wärmeerzeuger (Gastherme) kommt als eigenes Modul hinter einer festen Schnittstelle dazu, ohne den Kern umzubauen.
- **Installation über den Marketplace** (seit Home Assistant 2026.11 Nachfolger von HACS): installieren, einrichten, fertig.

## Vorgehen in Phasen

Jede Phase endet mit einem lauffähigen Stand, den du installieren kannst. Das YAML-Paket bleibt bis Phase 2 voll nutzbar und wird erst danach abgelöst.

| Phase | Inhalt | Ergebnis |
| --- | --- | --- |
| 0 – Grundlage | Repo, Grundgerüst, CI, Tests der Rechenschicht, Marketplace-Metadaten | Integration lässt sich installieren und einrichten, tut aber noch nichts |
| 1 – Kern | Speicher, Zeitplaner, Vorrang-Logik, Erkennung manueller Änderungen, Aktionen, Entitäten | Heizplan läuft parallel im Beobachtungsmodus: Die Integration rechnet und protokolliert, schaltet aber nicht |
| 2 – Funktionsgleich | Anwesenheit, Vorheizen, Urlaub, Feiertage, Boost, Fenster- und Ausfallhinweise, Sicherung, Karte über WebSocket, Import aus dem Paket | Umschalten: Paket deaktivieren, Integration übernimmt |
| 3 – Aufräumen | Reparaturhinweise, Diagnose, Logbuch, Dashboard auf native Karten, Paket entfernen, Wärmebedarf-Sensoren sammeln Daten | Version 1.0 |
| 4 – Therme | Adapter für ebusd oder Hersteller-Integration, Regelung Vorlauf bzw. Heizkurve | erst, wenn du die eBUS-Anbindung hast |

**Beobachtungsmodus** ist der wichtigste Sicherheitsgurt: In Phase 1 und 2 vergleicht die Integration ihre berechneten Sollwerte mit dem, was das Paket tatsächlich setzt. Damit Gleiches mit Gleichem verglichen wird, rechnet sie dabei mit den Daten des Pakets (Pläne, Überschreibungen, Einstellungen, Schalter). Abweichungen erscheinen als Hinweis. Erst wenn ein paar Tage lang alles übereinstimmt, wird umgeschaltet.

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
- **Plattformen** (`switch`, `sensor`, `binary_sensor`): dünne Hüllen um den Zustand des Coordinators. Gemeinsame Basis in `entity.py`: `HeizplanEntity` (Entitäten der Integration) und `HeizplanRoomEntity` (eine Entität je Thermostat: hängt am Gerät des Thermostats, liest `coordinator.room_snapshot(entity_id)`); `async_setup_room_entities` legt Raum-Entitäten an und entfernt sie wieder, wenn ein Raum verschwindet. Gelesen wird aus den Daten und dem Zustand der Komponenten; `coordinator.snapshot()` gehört der Diagnose und der WebSocket-Schnittstelle.

### Laufzeit: Coordinator und Komponenten

Der **Coordinator** (`coordinator.py`) hält die Daten und die Entscheidungen, bewertet die Räume (`async_evaluate`) und bietet die Änderungs-Schnittstelle für Aktionen und Entitäten (`async_set_plan`, `async_boost`, `async_import` …). Alles, was eigene Listener oder Timer braucht, ist eine **Komponente** mit `async_start()` und `async_stop()` (Protokoll `runtime.Component`). Der Coordinator startet sie in dieser Reihenfolge und stoppt sie umgekehrt:

| Komponente | Datei | Aufgabe |
| --- | --- | --- |
| `ClimateWriter` | `climate_writer.py` | Einziger Ort für Aufrufe von `climate.*`: eigene Kontexte, Zeitlimit, Fehler einmal je Störung melden, im Beobachtungsmodus nur so tun als ob. Sperre, solange die Steuer-Automation des Pakets an ist (Reparaturhinweis). Alle Abfragen des Betriebsmodus liegen hier. |
| `LegacyMirror` | `observe.py` | Nur im Beobachtungsmodus: liest Pläne, Überschreibungen, Einstellungen und Feiertage aus `sensor.heizplan_speicher` sowie Hauptschalter und Abwesend aus den `input_boolean` des Pakets. Die Entscheidungen werden aus diesen Daten berechnet, damit Gleiches mit Gleichem verglichen wird; die eigenen Daten bleiben unberührt. Fehlt der Sensor, gelten die eigenen Daten (Diagnose: `observe.source`); manuelle Änderungen erscheinen dann als Abweichung, weil der Beobachtungsmodus sie nicht als Überschreibung speichert. |
| `RegistryWatch` | `registry_watch.py` | Umbenannte Thermostate (Plan zieht mit), entfernte Thermostate (verwaist, Reparaturhinweis). |
| `OverrideWatch` | `override_watch.py` | Zustandsänderungen der Thermostate: manuelle Änderungen (mit Beruhigungszeit nach dem Start), Nachholen, wenn ein Thermostat wieder erreichbar ist. |
| `DeviationTracker` | `deviations.py` | Räume, deren Thermostat nach der Karenzzeit nicht auf der Vorgabe steht. |
| `Scheduler` | `scheduler.py` | Ein Timer auf den nächsten fälligen Zeitpunkt (`engine.due_times`) und die tägliche Auffrischung um Mitternacht. |
| `HolidayCalendar` | `holidays.py` | Feiertage über `calendar.get_events` (heute −8 bis heute +61, Ende exklusiv am Beginn von heute +62): beim Start, um Mitternacht, bei geänderter Einstellung und wenn der Kalender erreichbar wird. Jede Bewertung beim Start wartet begrenzt darauf; die zuletzt geladenen Feiertage liegen in `.storage/heizplan.holidays_cache` und gelten nach einem Neustart bis zum ersten erfolgreichen Laden. Reparaturhinweis, wenn der Kalender fehlt. |
| `RoomWatch` | `room_watch.py` | Merkt sich je Raum, seit wann ein Fenster offen ist und seit wann das Thermostat nicht erreichbar ist. Meldet Änderungen mit dem betroffenen Raum an die Zuhörer (`add_listener`) und an den Coordinator (`ChangeKind.STATE`). Die Sensoren „Fenster offen“ und „Thermostate offline“ lesen hier. |
| `Notifications` | `notifications.py`, `notifier.py` | Fenster-Hinweis und Ausfall-Warnung mit einem Timer je Raum (hört auf `RoomWatch`), Tasten „Erinnern“/„Ignorieren“ (`mobile_app_notification_action`). Versand über `notify.mobile_app_*` bzw. `notify.send_message`; im Beobachtungsmodus nur Protokoll. Reparaturhinweis, wenn Aktion oder Entität fehlt. |
| `PresenceWatch` | `presence.py` | Anwesenheit: Zustände der Personen, Verzögerung beim Gehen, sofortige Reaktion beim Kommen, Abgleich nach Start und Einstellungsänderung. Besitzt ihren Zustand (zu Hause seit wann) und speichert ihn selbst in `.storage/heizplan.presence`. |
| `PreheatWatch` | `preheat.py` | Vorheizen: Entfernungs- und Richtungssensor der Proximity-Integration, drei Auslöser mit Haltezeit, Reparaturhinweis bei fehlendem Sensor. |

Alle Komponenten erben von `runtime.ComponentBase` (Listener und Timer mit `track`/`timer`, werden beim Stoppen automatisch freigegeben; `Timer` mit `at`/`after`/`cancel`). `ClimateWriter` und `LegacyMirror` haben nur einen einzelnen Listener und bleiben beim Protokoll `Component`. Meldungen an den Nutzer (Reparaturhinweise) setzt `issues.set_issue`, Fehlertexte kommen aus `runtime.service_error`. Import und Export (Formate, Prüfung) liegen in `transfer.py`.

Geplante Abwesenheiten anlegen, beenden und löschen übernimmt `absences.py` (`coordinator.absences`; keine Komponente, da ohne Listener und Timer). Automatische Änderungen durch Anwesenheit und Vorheizen werden im Beobachtungsmodus nur protokolliert (`coordinator.logs_only`).

**Änderungsarten:** Wer sich beim Coordinator anmeldet (`async_add_listener`), erfährt, was sich geändert hat (`ChangeKind`), und kann nur bestimmte Arten abonnieren:

| `ChangeKind` | Bedeutung |
| --- | --- |
| `ROOMS` | Pläne angelegt, gelöscht oder umbenannt; Räume verwaist oder zurück |
| `SETTINGS` | Einstellungen, Abwesenheiten |
| `STATE` | Hauptschalter, Abwesend, Überschreibungen, Sperre durch das Paket |
| `DECISIONS` | Entscheidungen, nächster Wechsel, Abweichungen |

Die Schalter hören auf `STATE`, die Sensoren auf `DECISIONS`, `OverrideWatch` auf `ROOMS` (welche Thermostate beobachtet werden). Raum-Listener (`async_add_room_listener`) erfahren zusätzlich, welche Räume betroffen sind; Entitäten eines Raums aktualisieren sich nur dann. Die WebSocket-Schnittstelle der Karte nutzt dieselben Änderungsarten und `snapshot()`.

**Neue Funktionen** mit eigenen Listenern oder Timern (Anwesenheit, Vorheizen, Feiertagskalender, Hinweise, Wärmeerzeuger) kommen als weitere Komponente dazu, nicht in den Coordinator.
- **Frontend:** Die Integration liefert die Karte selbst aus und registriert sie als Ressource. Kein Kopieren nach `/config/www` mehr, keine Cache-Probleme.

## Datenmodell und Speicherung

Alle Daten liegen in einer eigenen Speicherdatei `.storage/heizplan` (Home-Assistant-`Store` mit Versionsnummer und Migrationen). Sie wird nach jeder Änderung nach etwa 2 Sekunden geschrieben und beim Herunterfahren sofort. Damit entfällt das Verlustfenster des Wiederherstellungs-Speichers, und `.storage` ist in jedem Home-Assistant-Backup enthalten.

| Bereich | Inhalt | Heute im Paket |
| --- | --- | --- |
| `rooms` | je Thermostat: aktiv, 7 Wochentage mit Zeitfenstern, Ausnahmen je Datum | Attribut `plans` |
| `overrides` | manuelle Änderung oder Boost: seit, bis, Art | Attribut `overrides` |
| `absences` | geplante Abwesenheiten: von, bis, Temperatur, Temperatur je Raum | `einstellungen.urlaube` |
| `settings` | alle Einstellungen als typisierte Datenklasse mit Standardwerten | `einstellungen` |
| `order` | Reihenfolge der Räume | `einstellungen.reihenfolge` |

- **Zeitfenster:** `{t: "HH:MM", temp}` oder `{t, preset}`, wie heute. Lokale Zeiten in der Zeitzone von Home Assistant.
- **Feiertage** werden nicht gespeichert, sondern täglich aus dem Kalender geladen und im Speicher gehalten.
- **Umbenennungen:** Benennst du ein Thermostat um, zieht die Integration den Plan automatisch mit. Sie hört dafür auf Änderungen in der Entitäten-Registry. Das Paket verliert in diesem Fall heute den Plan.
- **Entfernte Thermostate** werden nicht gelöscht, sondern als verwaist markiert und als Reparaturhinweis gemeldet.
- **Einrichtung:** genau eine Instanz. Die wichtigsten Einstellungen gibt es zusätzlich im Optionen-Dialog der Integration, damit sie auch ohne Karte erreichbar sind.

## Entitäten, Aktionen und Schnittstelle zur Karte

Die Integration stellt echte Entitäten bereit, die du in Dashboards und eigenen Automationen ohne Templates nutzen kannst. Die Karte bekommt ihre Daten über eine eigene WebSocket-Schnittstelle statt über große Sensor-Attribute.

**Hausweite Entitäten**

| Entität | Zweck |
| --- | --- |
| `switch.heizplan_aktiv` | Hauptschalter |
| `switch.heizplan_abwesend` | Abwesend (automatisch gesetzt oder manuell, z. B. per Sprachassistent) |
| `sensor.heizplan_raeume_heizen` | Anzahl Räume, die gerade heizen |
| `sensor.heizplan_waermebedarf` | größte Differenz Soll minus Ist in K, mit Langzeitstatistik |
| `binary_sensor.heizplan_heizbedarf` | an, sobald ein Raum Wärme braucht |
| `sensor.heizplan_naechster_anstieg` | Zeitpunkt des nächsten Temperaturanstiegs; Raum und Höhe als Attribute |
| `sensor.heizplan_fenster_offen` | Anzahl offener Fenster |
| `sensor.heizplan_thermostate_offline` | Anzahl nicht erreichbarer Thermostate mit Plan (nicht `sensor.heizplan_offline`: diese Entitäts-ID belegt der Sensor des YAML-Pakets) |

**Je Raum:** Diese Entitäten hängen direkt am Gerät des jeweiligen Thermostats und erscheinen dort auf der Geräteseite.

- `sensor.<raum>_heizplan_soll`: aktuell gültige Vorgabe laut Plan.
- `sensor.<raum>_heizplan_status`: Plan, manuell, Boost, abwesend, Urlaub, offline oder pausiert.
- `switch.<raum>_heizplan`: Plan für diesen Raum aktiv oder pausiert.

**Aktionen** (Domain `heizplan`, ersetzen die Scripts): `set_plan`, `delete_plan`, `set_exception`, `set_settings`, `boost`, `reset_override`, `set_absence`, `end_absence`, `export`, `import`, `backup`. Jede Aktion prüft ihre Eingaben beim Aufruf, und `export` gibt die Daten als Antwort zurück.

**Karte:** Die Befehle `heizplan/subscribe` und `heizplan/state` liefern der Karte Pläne, Einstellungen und Status. Sie aktualisieren sich bei jeder Änderung sofort. Änderungen schreibt die Karte über die Aktionen; das funktioniert auch für Nutzer ohne Administratorrechte.

**Nachvollziehbarkeit:** Jede Schaltung erscheint im Logbuch, etwa „Wohnzimmer → 21,0 °C nach Plan“ oder „manuell bis 08:30“. Dazu gibt es eine Diagnose-Datei zum Herunterladen.

## Steuerlogik

Das Herzstück ist eine reine Rechenschicht ohne Home-Assistant-Abhängigkeit (`engine`). Sie beantwortet zwei Fragen: Welche Vorgabe gilt für Raum X zum Zeitpunkt T, und wann ist der nächste Wechsel? Darum herum sorgt eine Laufzeitschicht (`coordinator`) für Timer, Listener und das Setzen am Thermostat.

**Vorrang (höchste zuerst)**

1. Manuelle Änderung oder Boost, bis zu ihrem Ablauf
2. Geplante Abwesenheit (Urlaub)
3. Automatische oder manuelle Abwesenheit
4. Einmalige Ausnahme für das Datum
5. Feiertag: Plan von Samstag oder Sonntag
6. Wochentag

**Ausnahme beim Vorrang:** Schaltet eine automatische Quelle (Anwesenheitserkennung oder Vorheizen) „Abwesend“ im Modus „Steuern“ von aus auf ein, beendet sie zuerst alle manuellen Änderungen und Boosts aller Räume (gespeichert, ein Eintrag „overrides_cleared“ im Ereignisprotokoll) und bewertet dann alle Räume. Automatisch erkannte Abwesenheit schlägt damit die Handeinstellung; kommt jemand zurück, folgen die Räume wieder ihrem Plan. Von Hand gesetztes „Abwesend“ beendet nie Überschreibungen, und ein bereits eingeschaltetes „Abwesend“ löscht nichts. Geplante Abwesenheiten behalten ihren Vorrang wie bisher. Im Beobachtungsmodus wird nur protokolliert.

**Baugruppen**

- **Zeitplaner:** Er berechnet für alle Räume den nächsten Wechsel aus Zeitfenstern, Ausnahmen, Feiertagen, Abwesenheiten und Ablauf von Überschreibungen. Dann setzt er genau einen Timer. Die Sommerzeit wird über die lokale Zeitzone korrekt behandelt; der Minutentakt entfällt.
- **Setzen am Thermostat:** wie heute. Zuerst das Preset, dann bei Bedarf die Temperatur, und nur, wenn sich etwas ändert. Jede eigene Änderung trägt einen gemerkten Kontext.
- **Erkennung manueller Änderungen:** Die Integration hört nur auf die Thermostate mit Plan. Eigene Änderungen erkennt sie an ihrem Kontext. Wechsel, die Better Thermostat selbst auslöst (Fenster, `call_for_heat`, Heizmodus), zählen nie als manuell.
- **Anwesenheit:** Sie wertet die Zustände der ausgewählten Personen direkt aus (leer = alle Personen; zu Hause zählt nur der Zustand `home`), mit Verzögerung beim Gehen und sofortiger Reaktion beim Kommen. Kommt jemand heim, endet eine laufende geplante Abwesenheit (abschaltbar). Nach einem Neustart oder Neuladen rechnet sie die verbliebene Wartezeit nach, statt von vorn zu zählen. Weil Home Assistant beim Neustart den letzten Zustandswechsel der Personen auf den Neustart setzt, speichert sie im Modus „Steuern“, ob jemand zu Hause ist und seit wann (eigene Datei `.storage/heizplan.presence`; bis Schema 1.5 lagen `presence_home` und `presence_changed_at` im Hauptspeicher, Schema 1.6 verwirft sie, die Anwesenheit wird nach dem Start neu bestimmt; im Beobachtungsmodus gelöscht, nicht exportiert, beim Import zurückgesetzt). Solange die Personen noch im selben Zustand sind, gilt dieser Zeitpunkt – für die Wartezeit wie für den Vergleich mit einem von Hand gesetzten „Abwesend“; sonst (Wechsel während Home Assistant aus war, nach einer Änderung der Einstellungen) zählt der letzte Zustandswechsel der Personen. Wird `presence_auto` eingeschaltet, gilt die Anwesenheit sofort, ohne Wartezeit und auch gegen einen von Hand gesetzten Schalter (wie im Paket). Anders als das Paket gleicht sie nach dem Start ab: Ist jemand zu Hause, endet eine automatisch gesetzte Abwesenheit; eine danach von Hand gesetzte bleibt. Wer „Abwesend“ zuletzt geschaltet hat (manuell, Anwesenheit, Vorheizen) und wann, steht im Speicher und als Attribut am Schalter. Ausgewählte Personen, die es nicht gibt, zählen nicht (im Paket zählten sie als „nicht zu Hause“).
- **Vorheizen:** dieselben Regeln wie im Paket, die sich im Test bewährt haben: Einfahrt in den Radius mit 45 s Haltezeit, 2 Minuten Fahrt Richtung Zuhause innerhalb des Radius, erneutes Absenken erst ab doppelter Entfernung nach 3 Minuten. Den Proximity-Sensor erkennt sie sprachunabhängig über die Registry (Übersetzungsschlüssel `dist_to_zone`/`nearest_dist_to_zone`); den zugehörigen Richtungssensor findet sie über die eindeutige ID im selben Eintrag und speichert ihn beim Ändern der Einstellungen mit. Wie ein Template-Auslöser löst eine Bedingung nur aus, wenn sie vorher nicht galt; was beim Start oder nach dem Wechsel des Sensors schon gilt, löst nicht aus. Ein geänderter Radius wertet die Bedingungen mit ihrem bisherigen Stand neu aus: Wer dadurch im Radius ist, startet die Haltezeit. Fehlt der Sensor, erscheint ein Reparaturhinweis.
- **Beobachtungsmodus:** Anwesenheit und Vorheizen rechnen mit den Einstellungen und dem Abwesend-Schalter des Pakets und protokollieren nur, was sie täten („would_set_away“, „would_end_absence“); die eigenen Daten ändern sie nicht.
- **Diagnose:** Zeitpunkte, die verraten, wann niemand zu Hause war (`away_since`, `away_due`, `presence_changed_at`, Beginn und Ende geplanter Abwesenheiten, Einträge von Anwesenheit und Vorheizen im Ereignisprotokoll), werden geschwärzt; von den Einträgen bleibt nur die Art.
- **Fenster-Hinweis und Ausfall-Warnung:** ein Timer je Raum statt eines Sensors im Minutentakt. Aktionstasten in der Companion App über die Aktion `notify.mobile_app_*`; für einfache Notify-Entitäten über `notify.send_message`. Nach einem Neustart zählen offene Fenster und nicht erreichbare Thermostate ab dem Neustart neu (die Zeiten werden nicht gespeichert). Eine Meldung wird beim Schließen bzw. bei Rückkehr nur entfernt, wenn sie seit dem Neustart gesendet wurde; ältere Meldungen bleiben in der App stehen. Ist ein Thermostat wieder erreichbar, erhalten `notify`-Entitäten (die keine Meldung entfernen können) „wieder erreichbar“ – neu gegenüber dem Paket.
- **Feiertage:** Kalender täglich und bei Änderung der Einstellung über `calendar.get_events` laden. Bewusste Abweichung vom Paket: Ein mehrtägiger Termin zählt an jedem Tag, den er abdeckt (ganztägige Termine von Beginn bis vor das Ende, Termine mit Uhrzeit an jedem berührten lokalen Datum), begrenzt auf den geladenen Zeitraum heute −8 bis heute +61. Das Paket wertet nur den ersten Tag; das betrifft z. B. Kalender mit Schulferien.
- **Reparaturhinweise** statt stiller Fehler, zum Beispiel: Thermostat fehlt, Benachrichtigungsdienst existiert nicht mehr, Proximity-Sensor entfernt, YAML-Paket noch aktiv.

## Wärmeerzeuger-Modul (Gastherme über eBUS)

Die Thermensteuerung kommt als eigenes Modul `heat_source` hinzu, das nur über eine feste Schnittstelle mit dem Kern spricht. In Phase 3 sammelt der Kern nur Daten; die Regelung folgt in Phase 4, sobald klar ist, was deine Therme über eBUS anbietet.

**Was der Kern dem Modul liefert**

- Wärmebedarf je Raum: Differenz Soll minus Ist und ob Better Thermostat gerade heizt
- nächster geplanter Temperaturanstieg (Zeitpunkt, Raum, Höhe)
- Abwesenheit und Urlaub, Außentemperatur

**Was das Modul später steuern kann** (je nach Therme)

- Vorlauf-Sollwert oder Parallelverschiebung der Heizkurve
- Raum-Sollwert an der Therme oder Sperre bzw. Sommerbetrieb

**Anbindung über Adapter.** Der Heizplan spricht nie direkt eBUS, sondern Home-Assistant-Entitäten:

- `ebusd` über MQTT (Number-, Select- und Sensor-Entitäten)
- eine Hersteller-Integration, die die Therme als `climate` oder `water_heater` zeigt
- „nur beobachten“ für die Datensammlung

**Sicherheitsregeln, die von Anfang an gelten**

- feste Ober- und Untergrenzen für jeden Wert, den der Heizplan schreibt
- höchstens alle paar Minuten schreiben, um den eBUS zu schonen
- fällt Home Assistant oder die Integration aus, regelt die Therme wieder nach ihrer eigenen Witterungsführung; der Heizplan setzt nichts dauerhaft fest
- ein eigener Schalter „Thermensteuerung aktiv“, unabhängig vom Raumplan

## Karte und Dashboard

Die Karte bleibt optisch, wie sie ist (Nordisch, 24-Stunden-Zeitstrahl, mobile Ansicht). Geändert wird, woher sie ihre Daten bekommt und wie das Dashboard drumherum aufgebaut ist.

**Karte**

- liest per WebSocket-Abo statt aus Sensor-Attributen; der Verlauf für die Statistik kommt weiter aus der History-Schnittstelle
- schreibt über `heizplan.*`-Aktionen statt Scripts
- wird von der Integration ausgeliefert und automatisch als Ressource eingetragen; Loader und `version.json` entfallen
- Neu aufgebaut in **TypeScript (strict) mit Lit**, wie das Frontend von Home Assistant selbst; aufgeteilt in Module (Zeitstrahl, Editor, Einstellungen, Statistik), gebaut mit esbuild zu einer Datei. Optik und Bedienung der Karte 5.5 bleiben gleich (Nordisch, 24 h, Handyansicht); die alte Karte unter `legacy/` dient als Vorlage
- Typen für Pläne, Einstellungen und WebSocket-Antworten passend zu `models.py`; ein Test prüft, dass beide Seiten übereinstimmen
- Werkzeuge: ESLint, Prettier, Vitest für die Logik (Zeitstrahl, Zeitzone, Formatierung), Playwright für Desktop- und Handyansicht; die CI baut die Karte bei jedem Pull Request und Release
- Umstellung in Phase 2 zusammen mit dem Wechsel auf WebSocket und Aktionen, nicht als eigener Umbau vorher
- visueller Karteneditor (`getConfigElement`) und Eintrag in der Kartenauswahl (`window.customCards`)

**Dashboard** (Abschnittsansicht bleibt)

- Mushroom-Titel und -Chips ersetzen durch die eingebaute Überschriftenkarte mit Badges für Aktiv, Abwesend, Fenster und Störungen. Damit braucht das Heizplan-Dashboard nichts mehr aus dem Marketplace außer dem Heizplan selbst.
- optional je Raum eine Kachelkarte mit den Klima-Funktionen (Solltemperatur, Preset) für schnelles Eingreifen
- Breiten über `grid_options` statt fester Spalten, damit Handy und Tablet sauber umbrechen
- ein mitgelieferter Dashboard-Entwurf, den du im Dashboard-Editor einfügen kannst

## Review des heutigen Pakets

Geprüft gegen die Home-Assistant-Best-Practices. Das Paket ist eingefroren, deshalb löst die Integration alle Punkte; bis zur Umstellung bleibt das Paket, wie es ist.

| Befund | Wirkung heute | Lösung in der Integration |
| --- | --- | --- |
| Steuerung läuft jede Minute | Die 5 gespeicherten Traces sind nach 5 Minuten weg; Fehler sind kaum nachvollziehbar | ein exakter Timer, Logbuch-Eintrag je Schaltung |
| Viel Logik in Jinja-Templates | Fehler erst zur Laufzeit, schwer testbar | Python mit Tests |
| Pläne referenzieren Entitäts-IDs | Umbenennen eines Thermostats verliert den Plan | Registry-Umbenennungen nachziehen |
| Speicher im Sensor-Attribut | geht verloren, wenn der Sensor fehlt oder das Paket falsch geladen wird | `.storage` |
| Mushroom für Titel und Chips | zusätzliche Abhängigkeit | eingebaute Überschriftenkarte mit Badges |
| README-Begriffe veraltet | „Add-on“, „Entwicklerwerkzeuge“, HACS | neue Doku mit „Apps“, „Werkzeuge“, „Marketplace“ |
| Benachrichtigung: Dienst und Entität gemischt | Notify-Entität als Aktion aufgerufen führt zu „Action not found“ | Auswahl trennt Companion-App-Aktion und Notify-Entität |
| Fehlerbehandlung fehlt | ein fehlender Dienst bricht die Automation ab | Reparaturhinweis statt Abbruch |

Gut gelöst und unverändert übernommen: Kontext-Erkennung für manuelle Änderungen, Rücksicht auf die Fenster- und Heizlogik von Better Thermostat, sprachunabhängige Proximity-Erkennung, Zeitzone von Home Assistant in der Karte.

## Umstieg vom YAML-Paket

Der Umstieg ist in wenigen Minuten erledigt, und deine Pläne und Einstellungen bleiben erhalten.

1. Integration über den Marketplace installieren („Add from link“ mit der Repo-Adresse) und Home Assistant neu starten.
2. Integration hinzufügen. Der Einrichtungsdialog findet `sensor.heizplan_speicher` und bietet an, Pläne, Ausnahmen, Urlaube und Einstellungen zu übernehmen (auf Wunsch; bei schon vorhandenen Heizplan-Daten ist das Häkchen aus). Beim späteren Wechsel auf „Steuern“ lässt sich der Import wiederholen, und noch laufende Automationen des Pakets werden auf Wunsch ausgeschaltet. Alternativ geht der Import aus einer Sicherungsdatei.
3. Die Integration startet im Beobachtungsmodus und meldet Abweichungen zum Paket.
4. Wenn alles passt: im Optionen-Dialog auf „Steuern“ umschalten. Die Integration schaltet die Automationen des Pakets automatisch ab.
5. Paketdatei und `heizplan-card` aus `/config/www` entfernen, Ressource löschen. Solange das Paket noch geladen ist, zeigt ein Reparaturhinweis das an.

**Zurück geht es jederzeit:** Integration auf „Beobachten“ stellen und die Paket-Automationen wieder einschalten. `heizplan.export` mit `format: legacy` liefert dasselbe JSON-Format wie die heutige Sicherung, damit funktioniert auch der umgekehrte Weg. Ohne `format` enthält der Export die Schemaversion (`version`, `minor_version`, `data`); `heizplan.import` bringt ältere Exporte auf den aktuellen Stand und nimmt auch den Inhalt der Sicherungsdatei des Pakets (`text`) an.

**Entitäts-IDs:** `input_boolean.heizplan_aktiv` und `input_boolean.heizplan_abwesend` werden zu Schaltern. Wenn du sie in eigenen Automationen oder Dashboards nutzt, listet der Einrichtungsdialog diese Stellen auf, bevor du umschaltest.

## Aufbau des Repositorys

Vorschlag für den Namen: `ha-heizplan`. Integration und Karte liegen im selben Repo, damit sie immer zusammenpassen.

```
ha-heizplan/
├─ custom_components/heizplan/
│  ├─ __init__.py          Einrichtung, Abbau, Aktionen registrieren
│  ├─ manifest.json        Domain, Version, Abhängigkeiten
│  ├─ const.py
│  ├─ config_flow.py       Einrichtung, Optionen, Import aus dem Paket
│  ├─ store.py             Speicher und Migrationen
│  ├─ models.py            Datenklassen: Raum, Zeitfenster, Abwesenheit
│  ├─ settings.py          Einstellungen, Umwandlung und Prüfung
│  ├─ engine.py            Vorrang und nächster Wechsel (ohne HA)
│  ├─ legacy.py  legacy_backup.py   Daten und Sicherungen des YAML-Pakets
│  ├─ coordinator.py       Daten, Entscheidungen, Änderungs-Schnittstelle
│  ├─ runtime.py           gemeinsame Typen der Laufzeit (ChangeKind, Snapshot)
│  ├─ scheduler.py  climate_writer.py  override_watch.py
│  ├─ registry_watch.py  observe.py  deviations.py   Komponenten der Laufzeit
│  ├─ presence.py          Anwesenheit und Vorheizen
│  ├─ holidays.py          Feiertage aus dem Kalender
│  ├─ notifications.py  notifier.py   Fenster- und Ausfallhinweise
│  ├─ heat_source/         später: Thermen-Adapter
│  ├─ switch.py  sensor.py  binary_sensor.py
│  ├─ services.py  services.yaml
│  ├─ websocket.py         Schnittstelle zur Karte
│  ├─ frontend.py          Karte ausliefern und registrieren
│  ├─ repairs.py  diagnostics.py  logbook.py
│  ├─ strings.json  translations/de.json   Texte nur auf Deutsch
│  └─ www/heizplan-card.js gebaute Karte
├─ frontend/              Quelltext der Karte (TypeScript + Lit), esbuild
├─ tests/                 pytest-homeassistant-custom-component
├─ legacy/                YAML-Paket 5.5, eingefroren
├─ docs/                  Anleitung, Architektur, Entscheidungen
├─ examples/dashboard.yaml
├─ .github/workflows/     Tests, Lint, Validierung, Release
├─ hacs.json              Metadaten für den Marketplace
├─ pyproject.toml         ruff, mypy, pytest
├─ CHANGELOG.md  README.md  LICENSE (MIT)
```

**Branches und Versionen:** `main` ist immer lauffähig, Arbeit in kurzen Feature-Branches mit Pull Request. Versionen nach SemVer, Tags `v0.1.0` usw.; der Marketplace zeigt Updates anhand der GitHub-Releases an.

## Qualitätssicherung: Tests, CI, Releases

- **Rechenschicht:** Tabellentests für Vorrang, Feiertage, Ausnahmen, Urlaub sowie Mitternacht und Sommer-/Winterzeit. Laufen in Sekunden.
- **Integrationstests** mit `pytest-homeassistant-custom-component`: Die vier heutigen Szenarien (Ablauf, Erinnern und Sicherung, geplante Abwesenheit, Ausfall) werden übernommen und um Neustart, Umbenennen und Import aus dem Paket ergänzt. Zeit wird mit `freezer` vorgespult statt gewartet.
- **Karte:** Playwright-Tests gegen eine Testseite mit simuliertem `hass`-Objekt, Desktop- und Handybreite, wie bisher.
- **CI (GitHub Actions)** bei jedem Pull Request: ruff, mypy, pytest mit Abdeckungsbericht, `hassfest` und die Marketplace-Validierung, Build der Karte.
- **Release:** Ein Tag `vX.Y.Z` baut die Karte, setzt die Version in `manifest.json` und erzeugt ein GitHub-Release mit Changelog. Vorabversionen (`-beta`) für eigene Tests vor dem Ausrollen.
- **Mindestversion:** Home Assistant 2026.12 (Entscheidung vom 10.12.2026). Die Version prüft die Integration beim Start.
- **Sicherheitsprüfung** bei jedem Pull Request, wöchentlich und als Voraussetzung für jedes Release: Sicherheitsregeln im Linter (bandit), Schwachstellen-Scan der ausgelieferten Abhängigkeiten (Python laut `manifest.json`, npm-Pakete der Karte), Suche nach versehentlich eingecheckten Geheimnissen. Werkzeuge, die nur für Tests gebraucht werden, werden geprüft und gemeldet, blockieren aber nicht.
- **Struktur-Reviews:** Am Ende jeder Phase, vor Version 1.0 und vor dem Thermen-Modul prüft ein unabhängiger Agent den gesamten Code auf zwei Fragen: Lassen sich die nächsten geplanten Funktionen ohne Umbau des Kerns ergänzen (Erweiterbarkeit)? Und gibt es unnötigen Overhead, der sich vereinfachen oder zusammenfassen lässt (doppelte Logik, toter Code, überflüssige Abstraktionen, unnötig komplexe Funktionen)? Der Code soll so kompakt wie sinnvoll sein; ein Modul wird nur geteilt, wenn es mehrere Aufgaben vermischt oder schwer lesbar wird, nie allein wegen einer Zeilenzahl. Die Komplexitätsprüfung je Funktion (C90) bleibt; eine begründete Ausnahme darf ein gezieltes `# noqa: C901` mit Begründung tragen. Die Befunde landen in einem eigenen Refactoring-Pull-Request, bevor die nächste Phase beginnt.

## Entscheidungen

Am 10.12.2026 gemeinsam festgelegt:

| Frage | Entscheidung |
| --- | --- |
| Sichtbarkeit | Erst privat, ab Version 1.0 öffentlich. Bis dahin Installation über den Marketplace mit verbundenem GitHub-Konto oder per Update-Skript. |
| Repo-Name und Domain | `ha-heizplan`, Domain `heizplan` |
| Sprache | Code und Bezeichner auf Englisch; Oberfläche, README und Doku nur auf Deutsch |
| Lizenz | MIT |
| YAML-Paket | Ab sofort eingefroren auf 5.5. Fehler werden nur noch behoben, wenn sie den Betrieb stören. |
| Therme | erst, wenn die eBUS-Anbindung steht; bis dahin nur Datensammlung |

Nächster Schritt: Sobald das Repo angelegt und freigegeben ist, kommt Phase 0. Dazu gehören das Grundgerüst, CI und das alte Paket unter `legacy/`.
