# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei festgehalten.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Behoben

- Therme: Eine laufende Brennerpause und die Mindest-Sperrzeit gelten nach einem Neustart von Home Assistant im Modus „Aktiv“ weiter. Bisher begann Heizplan von vorn, der Brenner konnte früher starten.

## [1.6.2] – 2026-12-28

### Neu

- Therme: Sensor „Gaszählerstand (geschätzt)“ in m³. Er zählt ab der letzten Ablesung weiter und springt auf jeden neu abgelesenen Stand. Es gibt ihn schon ab der ersten Ablesung, bis zur Eichung (1 m³ zwischen den Ablesungen) nur grob aus der Teillast (d.00) gerechnet.

## [1.6.1] – 2026-12-26

### Behoben

- Therme: Kann Heizplan im Modus „Aktiv“ 30 Minuten lang nichts senden (keine Werte der Therme, Raum nicht erreichbar), kommt eine Benachrichtigung mit dem Grund und später eine Entwarnung.
- Therme: Die Benachrichtigung, dass Heizplan auf „Beobachten“ zurückgegangen ist, wird wiederholt, bis sie ankommt.
- Statistik je Tag: Zeiten, in denen Heizplan nichts sendet, zählen nicht mehr als „Heizplan“. Kurze Unterbrechungen, etwa durch einen Neustart, ändern die Zuordnung eines Tages nicht.
- Therme: Nach einem Neuladen im Modus „Aktiv“ gelten verspätete Antworten von ebusd nicht mehr als anderer Regler.
- Gasverbrauch: Der Stand wird höchstens alle 30 statt alle 5 Minuten gespeichert (schont SD-Karten); Ablesungen weiterhin sofort.
- Thermen-Karte: Der Dialog für Zählerstände blieb nach dem Verlassen und Wiederkommen offen, ließ sich aber nicht richtig bedienen.

## [1.6.0] – 2026-12-26

### Neu

- Thermen-Karte: Statistik je Tag („Tage“) mit Brennerstarts, Laufzeit, Gas und Gas je Grad, der Außentemperatur und dem Vergleich der Tage mit und ohne Heizplan.
- Empfehlung zur Steigung der Heizkurve; „Ansehen“ füllt sie ins Formular ein, gespeichert wird nur von Hand.
- Warnungen der Therme (Störung, Wasserdruck, Überhitzung) als Benachrichtigung, abschaltbar in den Einstellungen; eine Störung F.xx steht auch in der Karte und der Übersicht.
- Verlauf der Thermen-Karte: Band mit dem Zustand der Steuerung.

### Geändert

- Thermen-Karte: ein Statusblock oben (was, warum, bis wann; beim Beobachten zuerst, was die Therme wirklich tut). Die Abschnitte darunter lassen sich ein- und ausklappen; „So entsteht der Vorlauf“, „Tage“, „Statistik“ und „Einstellungen der Therme“ sind anfangs zu.

### Behoben

- Thermen-Karte: Die Modulation zeigte am Ende eines Brennerlaufs für Sekunden 100 %.
- Übersicht: Die Striche der kurzen Leitungen zu den Räumen schließen an die lange Leitung an.

## [1.5.1] – 2026-12-25

### Neu

- Sensor „Gasverbrauch in kWh (geschätzt)“ am Gerät „Therme“, auch für das Energie-Dashboard.

## [1.5.0] – 2026-12-25

### Neu

- Thermen-Karte: Administratoren können Pumpennachlauf (d.01), Sperrzeit (d.02), Teillast (d.00, nur verringern) und Betriebsart der Pumpe (d.18) in der Therme ändern, nach Bestätigung und mit Zurücklesen; Heizplan ändert sie nie von selbst.
- Thermen-Karte: Außentemperatur im Verlauf mit eigener Skala rechts, dazu der neue Sensor „Außentemperatur“ am Gerät „Therme“.
- Thermen-Karte: Linien lassen sich über die Legende aus- und einblenden.
- Thermen-Karte: Zeiträume 1, 2 und 8 Stunden zusätzlich.
- Thermen-Karte: Verlauf vergrößern und verschieben (zwei Finger, Ziehen mit der Maus, Strg + Mausrad oder Tasten).
- Gasverbrauch der Therme (geschätzt): aus den Energiezählern der Therme und Ablesungen des Gaszählers, in der Thermen-Karte mit Eingabe der Zählerstände (nur Administratoren) und als Sensoren für das Energie-Dashboard.

## [1.4.0] – 2026-12-24

### Neu

- **Brennerpause nach einem Lauf** (Standard aus): Nach einem Brennerlauf bleibt die Therme eine Weile gesperrt, auch wenn ein Raum noch Wärme anfordert. Die Heizkörper sind dann noch warm, und der nächste Lauf wird länger. Sie dauert höchstens viermal so lang wie der Lauf und entfällt, wenn ein Raum weit unter seinem Soll liegt (einstellbar, 1 K) oder ein geplanter Anstieg kommt.
- **Sanfter Start** (Standard an): Die Vorgabe beginnt 15 K über dem Wasser und steigt dann mit dem Wasser. So heizt die Therme mit kleiner Leistung statt mit voller.

### Geändert

- Übersicht: Die kurzen Leitungen zu den Räumen bewegen sich nur noch, wenn die Pumpe läuft und das Thermostat des Raums heizt. Die langen Leitungen bewegen sich weiter, solange die Pumpe läuft.
- Während der Brenner läuft, senkt Heizplan den Vorlauf nicht mehr. Bei ausgeschaltetem Brenner gilt der neue Wert sofort.
- Empfehlungen der Karte: längerer Pumpennachlauf (d.01) statt „durchlaufend“, wärmerer Vorlauf mit Brennerpause gegen Takten, und bei kleiner Spreizung ein Hinweis auf das Überströmventil.

### Behoben

- Übersicht: Die Rücklaufleitung sah zwischen den Räumen stellenweise wie eine durchgezogene Linie aus, weil sich die Striche mehrerer Räume überlagerten.

### Entfernt

- „Absenken unter Gesamtbedarf“, „Absenken höchstens“, „Anstieg höchstens (alle)“ und „Absenkung höchstens (alle)“. Der sanfte Start und das Halten im Lauf ersetzen sie. Automationen, die diese Werte noch setzen, laufen ohne Fehler weiter, die Werte haben aber keine Wirkung.

## [1.3.4] – 2026-12-23

### Behoben

- Modulation: Kurz nach dem Start und beim Ausgehen des Brenners zeigte Heizplan oft fälschlich 100 %, weil die Therme diesen Wert bei ausgeschaltetem Brenner meldet. Jetzt zählt nur noch ein Wert, vor und nach dem der Brenner gemeldet brannte. Bis dahin ist die Modulation unbekannt. Außerdem liest Heizplan sie gleich nach dem Start und danach jede Minute statt alle 5 Minuten.

### Geändert

- „So entsteht der Vorlauf“: Statt „Sperrzeit der Therme – hält 39,0 °C“ steht jetzt „Anheben wartet – Brennerpause · bleibt bei 39,0 °C“, mit einer Erklärung.

## [1.3.3] – 2026-12-23

### Geändert

- Heizkurve: Heizplan rechnet jeden Raum mit seiner eigenen Solltemperatur und seinem eigenen Bedarf und nimmt den höchsten Vorlauf. Bisher konnten das höchste Soll (zum Beispiel Bad) und der größte Bedarf (zum Beispiel Schlafzimmer) aus zwei Räumen zusammenkommen, der Vorlauf war dann zu hoch.
- Die Karte nennt Richtwerte für die Steigung.

### Behoben

- Fällt der Außentemperatursensor aus, rechnet Heizplan noch 6 Stunden mit dem letzten Wert. Bisher sprang der Vorlauf sofort auf den Grundwert, bei Frost viel zu niedrig.
- Ein geplanter Anstieg verkürzt die Mindest-Sperrzeit auch ohne eingeschaltetes Vorheizen. Morgens konnte es sonst bis zu 20 Minuten dauern, bis die Therme heizte.
- Steigen mehrere Räume zur selben Zeit, berücksichtigt das Vorheizen alle diese Räume. Bisher zählte nur der erste; war er schon warm, entfiel das Vorheizen.

## [1.3.2] – 2026-12-23

### Hinzugefügt

- Die Karte zeigt „Thermostat weicht ab“, wenn ein Thermostat länger als 3 Minuten nicht auf der Vorgabe des Plans steht.

### Behoben

- Nach „Abwesend“ oder einem anderen Preset konnte ein Raum auf einer alten Temperatur stehen bleiben: Hatte das Preset zufällig dieselbe Temperatur wie der Plan, setzte Heizplan nur das Preset zurück, und Better Thermostat stellte die Temperatur von davor wieder her. Heizplan setzt jetzt immer auch die Temperatur.

## [1.3.1] – 2026-12-22

### Hinzugefügt

- Therme: Probelauf – in „Beobachten“ rechnet die Steuerung mit und zeigt, was sie senden würde, ohne zu senden (Sensor „Steuerung“, neuer Sensor „Vorlauf der Steuerung“).
- Therme: Solange der Brenner läuft, sinkt der gesendete Vorlauf nur langsam (höchstens 1 K alle 10 Minuten, einstellbar), damit die Therme herunterregelt statt abzuschalten.
- Diagnose: die letzten Ereignisse der Steuerung und die letzten Brennerläufe.
- Karten: Störungen und Fühlertests der Therme (S.53, S.54, S.96, S.98) und niedriger Wasserdruck (unter 0,8 bar) stehen als Hinweis oben.
- Thermen-Karte: Der Probelauf steht im Klartext da, auch in „So entsteht der Vorlauf“; der Verlauf zeigt den Vorlauf der Steuerung.
- Übersicht: Ein Tipp auf einen Raum öffnet die Better-Thermostat-Karte im Dialog, wenn sie installiert ist (Option `room_dialog`).
- Vorlauf-Parameter: Die Vorschau ist neu gestaltet: auf dem Handy über den Feldern der Formel und beim Scrollen sichtbar, am Rechner daneben; der aktuelle Bedarf hervorgehoben, der bisherige Stand rot gestrichelt („bisher“), darunter, was sich jetzt ändert oder was das verhindert. Beim Zeigen, Antippen oder mit den Pfeiltasten erscheinen die Werte für 0 bis 3 K, den aktuellen Bedarf und den bisherigen Stand. Ungültige Eingaben werden sofort markiert.

### Geändert

- Neue Heizkurve (nur mit Außentemperatursensor, auch für bestehende Einrichtungen). **Das Wasser wird damit spürbar wärmer**, bei 10 °C draußen und einem Raum mit 21 °C Soll etwa 42 statt 35 °C:
  - Sie geht von der höchsten Solltemperatur der Räume aus, die gerade Wärme brauchen, statt immer von 20 °C. Wählbar: höchste, mittlere oder feste Raumtemperatur.
  - Sie ist gekrümmt, passend zu Heizkörpern (neue Einstellung „Krümmung der Heizkurve“, 1,3).
  - Die Steigung ist standardmäßig 1,2 statt 1,0; ein selbst geänderter Wert bleibt.
  - Wie bisher rechnet Heizplan mit fester Raumtemperatur 20 °C, Krümmung 1,0 und Steigung 1,0.
- „Vorheizen vor geplantem Anstieg“ und „Absenken unter Gesamtbedarf“ sind standardmäßig aus (0). Bestehende Einrichtungen werden umgestellt, wenn dort noch die alten Vorgaben (30 min, 0,3 K) stehen.
- Startvorlauf höchstens 5 K über dem Vorschlag und nur, wenn das Wasser kälter ist als der Vorschlag.
- Beim Vorheizen zählt als Bedarf, was dem Raum bis zum neuen Ziel fehlt, nicht die Höhe des Sprungs.
- Sendet Heizplan nichts, nennt die Karte den Grund samt Raum und dass die Therme erst nach 9–16 Minuten ihrem Drehknopf folgt.
- Beim Aktivschalten wird an den Drehknopf erinnert (Rückfall und Obergrenze); „Vorheizen vor geplantem Anstieg“ hat einen Hilfetext.

### Behoben

- Therme: Ein mehrfach oder über Kreuz ankommendes eigenes Echo galt als fremder Regler und beendete „Aktiv“. Jetzt zählt erst die zweite unerklärte Vorgabe innerhalb einer Minute.
- Therme: Fehlende Echos zählen nur noch, wenn sonst Werte ankommen; ein Neustart von ebusd beendet „Aktiv“ nicht mehr.
- Therme: Eine kurze Lücke im Bedarf sperrte die Therme sofort für die Mindest-Sperrzeit.
- Therme: Ein kurz nicht erreichbarer Raum beendete die Heizphase; ein entfernter Raum hielt die Steuerung an.
- Therme: Absenken griff schon in den ersten Minuten eines Brennerlaufs und bei Räumen, die nie viel Bedarf hatten.
- Eine Schaltzeit konnte verloren gehen, wenn im selben Moment ein anderer Raum neu berechnet wurde.
- Beim Entfernen der Therme verschwinden ihre Reparaturhinweise.
- Die Karten bleiben nach einem Neustart von Home Assistant nicht mehr stehen. Ohne Verbindung zeigen sie „Keine Verbindung – Stand von …“.
- Eingabefelder und Auswahllisten zeigen jetzt immer den Wert, der gespeichert wird.
- Beim Speichern eines Plans bleiben Änderungen erhalten, die inzwischen woanders gemacht wurden. Wurde dieselbe Stelle geändert, fragt die Karte nach.
- Pausieren eines Raums ändert nur noch den Schalter, nicht den ganzen Plan.
- Schnelle Klicks in den Einstellungen gehen nicht mehr verloren.
- Schlägt das Speichern fehl, zeigen Raumreihenfolge und Auswahllisten wieder den alten Wert.
- Vorheizen zählt im Diagramm und in der Statistik als Heizen.
- Lange offene Fenster und Türen werden in Stunden oder Tagen angezeigt.
- Die Heizstatistik zählt am Tag der Zeitumstellung im Frühjahr höchstens 23 Stunden.
- Übersicht: Auf schmalen Karten sprangen die Striche der Leitungen einmal je Durchlauf.

## [1.3.0] – 2026-12-22

### Hinzugefügt

- Therme: Modus „Aktiv“ – Heizplan gibt der Therme Vorlauf und Sperre vor (`SetMode` über ebusd, statt des Raumreglers). Voraussetzungen: Raumregler vom Bus, ebusd mit `--accesslevel=*` (siehe README).
- Regeln gegen Takten, alle einstellbar: Mindest-Sperrzeit nach dem Heizen, Mindest-Brenndauer, Absenken bei kleinem Gesamtbedarf (mit Höchstdauer), Mindestbedarf mit Sammelzeit.
- Sicherheit: Bei veralteten Werten, fehlender Verbindung, länger nicht erreichbarem Raum oder Frostschutz der Therme sendet Heizplan nichts (die Therme folgt ihrem Drehknopf). Fehlt das Echo von ebusd oder sendet ein anderer Regler, geht Heizplan auf „Beobachten“ zurück, mit Reparaturhinweis und Benachrichtigung.
- Sensor „Steuerung“: was Heizplan im Modus „Aktiv“ gerade tut, mit Grund und gesendetem Vorlauf.
- Empfehlung: Pumpe auf „durchlaufend“ (d.18), wenn sie nur mit dem Brenner läuft.
- Thermen-Karte: Modus „Aktiv“ mit Rückfrage, Steuerzustand, Einstellungen der Steuerung.
- Thermen-Karte: „So entsteht der Vorlauf“ Schritt für Schritt.
- Thermen-Karte: Live-Vorschau der Vorlauf-Parameter (Kurven je Raumbedarf über der Außentemperatur).
- Einstellbare Anstiegsbegrenzung (Anstieg höchstens, Anstieg höchstens alle).

### Geändert

- Empfehlung bei Takten: statt die Teillast (d.00) zu senken – sie begrenzt nur die Höchstleistung – Pumpe auf „durchlaufend“ (d.18) und die Regeln der Steuerung.
- Ist der Hauptschalter von Heizplan aus, zählt der Bedarf der Thermostate für die Therme weiter (nur ohne geplante Anstiege); der Vorschlag „Heizplan aus“ entfällt.

## [1.2.4] – 2026-12-22

### Hinzugefügt

- Thermen-Karte: Überfahren oder Antippen des Verlaufs zeigt die Werte zu diesem Zeitpunkt.
- Thermen-Karte: Hinweis, wenn die Therme mehr Brennerstarts zählt, als Heizplan sieht.

### Geändert

- Thermen-Karte: glattere Kurven im Verlauf.
- Thermen-Karte: Werte ohne Unterstreichung; die Pumpen-Einstellung steht auf Deutsch („Nachlauf“ statt „post_run“).

### Behoben

- Therme: Kurze Brennerläufe (20–30 s) wurden oft nicht erkannt. Heizplan liest den Brennerzustand jetzt alle 10 s aus `Status01` (geht auch ohne Raumregler; ohne `Status01` wie bisher minütlich aus `Flame`), und der Brenner-Sensor schaltet sofort statt bis zu 30 s verzögert.

## [1.2.3] – 2026-12-22

### Hinzugefügt

- Werte und Statistik der Thermen-Karte sowie die Therme in der Übersicht öffnen per Tipp ihre Entität mit Verlauf.

### Geändert

- Thermen-Karte: Verlauf aus dem Home-Assistant-Verlauf der Thermen-Sensoren (übersteht Neustarts, 4/12/24 h wählbar).

### Behoben

- Thermen-Karte: Die Modulation zeigt bei ausgeschalteter Flamme „–“ statt der bedeutungslosen 100 %.

## [1.2.2] – 2026-12-22

### Hinzugefügt

- Therme: eigene Sensoren für Vorlauf, Rücklauf, Spreizung, Modulation (nur bei brennender Flamme), Wasserdruck sowie als Diagnose Vorlauf-Soll der Therme, Vorlauf-Vorgabe des Raumreglers, Statusnummer, Teillast (d.00), Sperrzeit (d.02), max. Vorlauf (d.71), Brennerstunden und Brennerstarts gesamt.
- Das Gerät „Therme“ zeigt das MQTT-Gerät von ebusd als „Verbunden über“.

### Behoben

- Heizdauer: Konnte der Verlauf nicht gelesen werden, fragte die Karte ununterbrochen erneut an. Jetzt versucht sie es erst nach 10 Minuten wieder.
- Passt die Karte nicht zur Integration, nennt der Hinweis den richtigen Schritt (Seite neu laden oder Home Assistant neu starten) – auch in der Übersicht und der Thermen-Karte.
- Umbenannte Bereiche und Entitäten erscheinen sofort in der Karte.
- Die Zeitstrahl-Funktion der Kachel zeigt nichts mehr an, wenn sie nicht zur Version der Integration passt.
- Karteneditor: Ein Minimum über dem Maximum wird mit einer Fehlermeldung abgelehnt.
- Therme: Wurde der Modus schnell zwischen „Aus“ und „Beobachten“ gewechselt, während der Start noch auf MQTT wartete, las Heizplan danach nichts. Jetzt liest er zuverlässig.
- Therme: Ist MQTT beim Start nicht bereit, versucht Heizplan es von selbst erneut (10 s bis 5 min); der Reparaturhinweis verschwindet, sobald MQTT da ist.
- Therme: Gespeicherte (retained) MQTT-Nachrichten zählen nicht mehr als aktuelle Werte oder als Verbindung.
- Therme: Der Vorschlag folgt einer geänderten Außentemperatur sofort; liegt „Vorlauf mindestens“ über d.71 der Therme, wird höchstens d.71 vorgeschlagen.
- Therme: Bei einem MQTT-Ausfall steht nur noch eine Warnung im Protokoll statt einer Fehlermeldung je Abfrage.
- Therme einrichten: Präfix und Kreis werden ohne Leer- und Schrägstriche gespeichert.
- Import: Räume müssen Thermostate (`climate.*`) sein.

### Geändert

- Übersicht: Die Leitungen bewegen sich, solange die Heizungspumpe läuft (auch im Nachlauf und in der Sperrzeit des Brenners); die Farbe zeigt weiter, welche Räume heizen.
- Ist in den Systemeinstellungen „Bewegung reduzieren“ aktiv, verzichten alle Karten auf Animationen und Übergänge.
- Thermen-Karte: Die Statistikwerte sind mit „24 h“ beschriftet.
- „Thermensteuerung“ ist eine Konfigurations-Entität und erscheint nicht mehr auf automatisch erzeugten Dashboards.

## [1.2.1] – 2026-12-21

### Hinzugefügt

- Übersicht: Karte `custom:heizplan-overview-card`, erste Ansicht im Dashboard „Heizung“. Sie zeigt, was gerade passiert: Brennerläufe der letzten 12 Stunden, Therme, Rohrleitungen und Räume; ein Tipp auf einen Raum öffnet sein Thermostat.
- Neue Entitäten am Gerät „Therme“: Brenner und Heizungspumpe.
- Vorlauf-Parameter in der Thermen-Karte ändern (nur Administratoren) und Aktion `heizplan.set_heat_source_params`; die Werte gelten sofort, ohne Neuladen.
- Thermen-Karte: ⓘ-Erklärungen zu den Begriffen und Anzeige der Heizungspumpe.

### Geändert

- Heizbedarf folgt nur noch Better Thermostat (keine eigene 0,5/0,2-K-Schwelle mehr).

## [1.2.0] – 2026-12-21

### Hinzugefügt

- Therme beobachten: Über **Therme hinzufügen** liest Heizplan die Therme per ebusd (MQTT), schlägt aus dem Wärmebedarf der Räume einen Vorlauf vor und zählt die Brennerläufe. Modi „Aus“ und „Beobachten“; an die Therme wird nichts geschrieben. Neue Entitäten am Gerät „Therme“: Thermensteuerung, Vorlauf-Vorschlag, Vorschlag, Brennerstarts 24 h, Brennerlaufzeit und Verbindung zur Therme.
- Karte `custom:heizplan-heat-source-card` und Ansicht „Therme“ im Dashboard „Heizung“: Vorschlag neben der Vorgabe des Raumreglers, aktuelle Werte, Verlauf, Statistik, Einstellungen der Therme (nur gelesen) und Empfehlungen.
- WebSocket: Der Zustand enthält `heat_source`; mit `partial: true` kommt eine reine Änderung der Therme als `patch`.

## [1.1.1] – 2026-12-19

### Behoben

- Sicherung: Wird die Entität des Sicherungsziels (`backup_target`) umbenannt, übernimmt Heizplan den neuen Namen.
- Ungültige Sensorwerte (NaN, unendlich) von Thermostaten und Sensoren werden ignoriert statt verrechnet.

## [1.1.0] – 2026-12-18

### Hinzugefügt

- Konfigurieren: Unter Einstellungen → Geräte & Dienste → Heizplan → **Konfigurieren** lassen sich
  alle Einstellungen bearbeiten, als Alternative zum Zahnrad-Dialog der Karte. Das Formular hat
  zuklappbare Bereiche (Anwesenheit, Manuelle Änderung, Vorheizen, Benachrichtigungen, Fenster und
  Türen, Feiertage, Boost, Sicherung) und prüft wie die Aktion `set_settings`; ungültige Werte
  werden oben im Formular gemeldet. Übernommen wird nur, was im Formular geändert wurde – eine
  gleichzeitige Änderung über die Karte bleibt erhalten. Die Werte bleiben in der Speicherdatei von
  Heizplan (die Optionen bleiben leer, kein Neuladen).
- WebSocket: `heizplan/subscribe` kennt das optionale Feld `partial` (Standard `false`). Mit
  `partial: true` sendet Heizplan bei einer reinen Änderung des Wärmebedarfs (`heat`) nur die
  geänderten Schlüssel (`patch`, derzeit `heat`) statt des vollständigen Zustands. Das erste Ereignis
  und alle anderen Änderungen enthalten weiter den vollständigen `state`; ältere Karten ohne
  `partial` bekommen unverändert immer den ganzen Zustand. `API_VERSION` bleibt 1. Die Karte
  abonniert mit `partial: true` und führt den Patch in ihren Zustand ein.

### Entfernt

- Import: Exporte ohne Versionsangabe (selbst gebaute Dateien aus der Zeit vor 0.9) werden nicht mehr
  angenommen. Die Aktion `heizplan.import` meldet „Die Datei hat keine Versionsangabe. Bitte mit
  Heizplan neu exportieren.“ und ändert nichts. Exporte und Sicherungszeilen von Heizplan tragen
  die Version immer.

## [1.0.2] – 2026-12-15

### Hinzugefügt

- Offene Türen: Better Thermostat meldet `door_open` wie `window_open`. Neuer Sensor
  `sensor.heizplan_turen_offen` („Türen offen“, Attribute `rooms` und `since`), Hinweis
  „Tür offen“ je Raum in der Karte, Badge „Türen offen“ im Dashboard und Benachrichtigung
  „Tür offen“ mit denselben Einstellungen wie beim Fenster (Hinweis nach, Erinnern, Außentemperatur).
  Das Öffnen oder Schließen einer Tür zählt nie als manuelle Änderung; ein geänderter Sollwert bei
  offener Tür schon (Better Thermostat senkt nur die Ventile). Eine offene Tür blockiert den
  Wärmebedarf wie ein offenes Fenster (Grund „Tür offen“). Der Kartenzustand enthält zusätzlich `doors_open`.
- Karte: Ist die Karte älter als die installierte Integration, erscheint „Neue Version installiert –
  bitte Seite neu laden.“ mit Knopf zum Neuladen; ist sie neuer (Home Assistant noch nicht neu
  gestartet), erscheint „Neue Version installiert – bitte Home Assistant neu starten.“
- Karte, Einstellungen: Erklärung zum Unterschied von Aktion und Entitäten bei den
  Benachrichtigungen und eine Warnung, wenn eine gewählte Entität zum selben Telefon wie die
  Companion-App-Aktion gehört.

### Geändert

- Benachrichtigungen: Gehört eine Benachrichtigungs-Entität zum selben Gerät wie die gewählte
  Aktion `notify.mobile_app_…`, bekommt sie die Meldung nicht zusätzlich (vorher kam alles doppelt).
  Lässt sich das Gerät der Aktion nicht bestimmen (oder passen mehrere Einträge) oder schlägt die
  Aktion fehl, wird wie bisher an alle gesendet.
- Entitätskategorien: Der Schalter „Plan aktiv“ je Raum hat die Kategorie „Konfiguration“, die
  Sensoren Soll, Status und Wärmebedarf je Raum „Diagnose“. Sie erscheinen dadurch nicht mehr in
  automatisch erzeugten Bereichs-Dashboards; Entitäts-IDs bleiben gleich.

### Behoben

- Gespeicherte Einstellungen außerhalb des erlaubten Bereichs werden beim Laden nicht nur
  korrigiert, sondern auch zurückgeschrieben; die Warnung im Protokoll kam sonst bei jedem Start.
- Zeitstrahl: Die gestrichelten Stundenlinien liegen jetzt unter den Temperaturangaben
  („17°“) statt darüber.
- Automatisches Dashboard auf langsamen Geräten (Handy-App mit leerem Cache): Die Karte meldet
  ihre Elemente sofort an und prüft eine Minute lang nach, ob Home Assistant sie sieht – kein
  „Timeout waiting for strategy element“ mehr.

## [1.0.1] – 2026-12-13

### Behoben

- Wärmebedarf, „Räume heizen“ und Heizbedarf zählen jetzt alle Better-Thermostat-Thermostate,
  auch Räume ohne Plan (mit ihrem eigenen Sollwert). Vorher blieb ein heizender Raum ohne
  Plan unberücksichtigt, obwohl die Karte bei ihm die Flamme zeigte. Auch später angelegte
  Better Thermostats werden ohne Neuladen erfasst.

## [1.0.0] – 2026-12-13

Erste stabile Version; ab hier gilt die Kompatibilitätszusage für 1.x (siehe README).

### Hinzugefügt

- Hinweis unter „Reparaturen“, wenn Heizplan ein Thermostat nicht stellen kann
  („Thermostat lässt sich nicht stellen“): nach drei fehlgeschlagenen Versuchen in Folge
  oder wenn es seit mindestens 10 Minuten scheitert. Heizplan versucht es dafür alle
  5 Minuten erneut. Der Hinweis verschwindet, sobald das Stellen wieder klappt, das
  Thermostat nichts mehr braucht, der Raum keinen Plan mehr hat oder Heizplan entladen
  wird.
- Diagnose enthält jetzt die Räume, deren Thermostat sich zuletzt nicht stellen ließ,
  die aktiven Reparatur-Hinweise von Heizplan, die geladenen Feiertage mit Namen samt
  Zustand des Feiertagskalenders sowie die Versionen von Integration und Karte.
- Kategorie `climate.thermostats_heating` im Manifest (behebt die HACS-Warnung
  „The integration manifest has no categories“).

### Geändert

- Einheitliche Begriffe in allen Texten der Integration: „Geplante Abwesenheit“ statt
  „Urlaub“ (Status-Sensor, Logbuch, Aktionen), „Abwesend“ für niemand zu Hause und
  „offline“ für nicht erreichbare Thermostate (Benachrichtigungen „Thermostat offline“ /
  „Thermostat wieder online“). Die Zustandswerte der Sensoren bleiben gleich.
- Logbuch: „… wegen geplanter Abwesenheit“ bzw. „… weil niemand zu Hause ist“ statt
  „wegen Urlaub“ bzw. „wegen Abwesenheit“.
- Die Aktion „Zurück zum Plan“ heißt jetzt „Manuell oder Boost beenden“ (Name in der
  Oberfläche; die Aktion `heizplan.reset_override` und ihre Felder bleiben gleich).
- Releases entstehen nur noch, wenn auch hassfest und die HACS-Prüfung grün sind und die
  Versionen in `manifest.json`, `pyproject.toml` und `frontend/package.json`
  übereinstimmen. Die Release-Notizen kommen aus dem passenden Abschnitt dieses
  Changelogs.
- Preset-Temperaturen kommen aus einer Quelle: Die Integration liest sie (Attribut
  `bt_preset_temperatures`, auch als JSON-Text älterer Better-Thermostat-Versionen, sonst
  die Preset-Zahlen-Entitäten des Geräts) und schickt sie je Raum mit Plan im
  WebSocket-Zustand (`heat.<raum>.preset_temperatures`). Die Karte zeigt diese Werte und
  liest nur für Räume ohne Plan selbst – nach denselben Regeln, ohne bei jedem Zeichnen
  alle Entitäten zu durchsuchen. Ändert sich eine Preset-Zahlen-Entität, aktualisiert sich
  der Raum sofort.
- Einstellungen: Karte und Integration nutzen dieselben Grenzen. Neu sind Obergrenzen,
  z. B. Abwesend nach höchstens 240 min, Fenster-Hinweis 1–120 min, Erinnern 5–120 min,
  Außentemperatur −20 bis 30 °C, Warnung bei Ausfall 15–1440 min, Boost 5–180 min und
  15–30 °C, Absenktemperatur 5–22 °C. Gespeicherte Werte außerhalb werden beim Laden und beim Import in den
  Bereich geholt (mit einer Warnung im Log); die Aktion `heizplan.set_settings` lehnt sie
  ab. Innerhalb von 1.x werden die Bereiche höchstens erweitert.
- Karte: einheitliche Begriffe – „Geplante Abwesenheit“ (statt „Abwesenheit (geplant)“),
  „Abwesend“ für niemand zu Hause (Einstellungsgruppe, „Abwesend automatisch erkennen“),
  „Offline“ als Status bzw. „offline“ im Satz für nicht erreichbare Thermostate (statt
  „Nicht erreichbar“, auch im Badge des Dashboards).
- Wärmebedarf je Raum: Das Attribut `call_for_heat` von „Heizplan Wärmebedarf“ heißt jetzt
  `heating` („Heizt“); neu ist `blocked_by` („Blockiert durch“, z. B. `window`,
  `hvac_off`, `door`, `no_call_for_heat` = Sommerbetrieb), solange Better Thermostat nicht heizen
  darf – aus `heating_blocked_by` neuerer Versionen, sonst abgeleitet. Im
  WebSocket-Zustand (`heat`) heißt der Schlüssel `call_for_heat` ebenso `heating`, neu ist
  `blocked_by`; `API_VERSION` bleibt 1 (Umbenennung vor dem Einfrieren für 1.0). Auch die
  Diagnose enthält beide Werte.
- Die Karte zeigt bei Sommerbetrieb von Better Thermostat den Hinweis „Sommerbetrieb“ am
  Raum.
- Änderungen von `heating_blocked_by` durch Better Thermostat zählen nie als manuelle
  Änderung.
- Dokumentation: README mit Status Beta, Übersicht der Entitäten und Aktionen, „Fehlersuche“
  (Debug-Protokoll, Diagnose mit Datenschutzhinweis, Reparaturhinweise, Karte erscheint
  nicht), „Vollständig entfernen“, Einstellungsbereichen und „Kompatibilität ab 1.0“;
  Plan mit vollständiger Entitätstabelle, ohne die Angabe einer Versionsprüfung zur
  Laufzeit, mit einheitlichen Begriffen.

### Behoben

- „Räume heizen“ / „Heizbedarf“ nutzen jetzt `hvac_action` von Better Thermostat statt
  `call_for_heat` (das nur das wetterabhängige Abschaltsignal ist). Ein Raum zählt als
  heizend, solange `hvac_action` „heating“ oder „preheating“ meldet; ohne `hvac_action`
  zählt er nicht als heizend (der Heizbedarf ab 0,5 K Differenz greift weiterhin).
  `call_for_heat` dient nur noch als Kennzeichen für Sommerbetrieb. Bei Sommerbetrieb und
  jedem anderen Grund, den Better Thermostat in `heating_blocked_by` meldet (z. B. Tür
  offen, Geräte freigegeben, Ventilwartung, Start), hat der Raum keinen Wärmebedarf – wie
  bei offenem Fenster oder ausgeschaltetem Thermostat. Die Flamme der Karte folgt
  derselben Regel.
- Die Diagnose verrät nicht mehr, wann eine geplante Abwesenheit beginnt und endet oder
  wann niemand zu Hause ist: Verlaufseinträge zu geplanten Abwesenheiten enthalten nur
  noch Ereignis und ID, `start`, `end` und `due` werden in jedem Eintrag geschwärzt, und
  bei Entscheidungen wegen geplanter Abwesenheit oder Abwesend fehlen „seit“ und „bis“
  (auch die Zeit der zugehörigen Verlaufseinträge).

### Intern

- Kompatibilitätsvertrag für 1.x mit eingefrorenen Testdaten (Speicherdatei und Export
  im Schema 1.6), die für immer geladen und importiert werden müssen; Websocket-API
  Version 1 und die Felder der Aktionen sind festgeschrieben.
- Gemeinsames Verfolgen der Thermostate mit Plan (`ComponentBase.track_rooms`) statt
  dreifach kopiertem Code; einheitlich `probatio` statt `voluptuous`; kleinere
  Aufräumarbeiten in Tests und CI (Zeitlimits für alle Jobs, hassfest bei jedem Pull
  Request).

## [0.9.0-beta.2] – 2026-12-13

Zweite Vorabversion mit den Rückmeldungen aus dem ersten Test.

### Hinzugefügt

- Sensor `sensor.heizplan_nachster_anstieg`: wann die Solltemperatur eines Raums als
  Nächstes steigt, mit Raum (`thermostat`), neuer Temperatur und Anstieg in K. Zählt
  Zeitfenster der nächsten Tage, Beginn und Ende von Urlauben sowie das Ende einer
  manuellen Änderung oder eines Boosts (verglichen mit dem aktuellen Sollwert des
  Thermostats). Ein Preset zählt mit der Temperatur, die Better Thermostat dafür nennt;
  ist sie unbekannt, zählt der Wechsel nicht. Solange Abwesend aktiv ist, gilt die
  Abwesend-Temperatur statt des Plans. Ändert Better Thermostat Presets oder Sollwert,
  wird der Anstieg sofort neu berechnet. Auch in der Diagnose und im WebSocket-Zustand
  (`next_rise`) – Grundlage für die spätere Thermensteuerung.
- Dashboard ohne YAML: **Dashboard hinzufügen → Heizplan** legt das Dashboard „Heizung“
  an (Überschrift mit Badges, Heizplan-Karte, je Raum mit Plan eine Thermostat-Kachel
  mit Zeitstrahl). Im YAML-Modus: `strategy: {type: custom:heizplan}`, Option
  `show_rooms: false` blendet die Raumkacheln aus. Entitäten werden über die Integration
  ermittelt, nicht über feste Namen.
- Karte: −/+ für die Solltemperatur direkt in der Raumzeile (schmale Karten: oben im
  aufgeklappten Raum). Setzt den Sollwert des Thermostats – Heizplan wertet das wie eine
  Änderung am Gerät als manuelle Änderung mit der eingestellten Dauer. Schnelle Klicks
  werden zusammengefasst, Grenzen des Thermostats (min/max) gelten; ausgeblendet, solange
  das Thermostat offline ist.
- Eigenes Icon der Integration (Heizkörper mit Uhr), mitgeliefert in `brand/`.

### Geändert

- Karte: Symbole sitzen mittig – Flamme im Ring, Symbole in Knöpfen, Chips und Badges
  (auch mit den Symbolen von Home Assistant).
- Karte: „Manuell beenden“ und „Boost beenden“ sind ein kompakter Knopf „Beenden“ in
  Höhe des Status-Chips.
- Karte: Ein Raum ohne gespeicherten Plan zeigt die Vorlage gedimmt und gestrichelt mit
  dem Status „Vorlage – nicht aktiv“. Der Schalter ist nicht mehr gesperrt: Einschalten
  übernimmt die angezeigte Vorlage als Plan und aktiviert ihn.
- Karte: Die Falte „Jetzt manuell steuern“ heißt „Preset jetzt wählen“ und enthält nur
  noch die Preset-Auswahl.
- Raum-Entitäten heißen jetzt „Heizplan Soll“, „Heizplan Status“, „Heizplan Wärmebedarf“
  und „Heizplan aktiv“, damit sie auf der Geräteseite des Thermostats eindeutig sind.
  Bestehende Installationen behalten ihre Entitäts-IDs, neue bekommen z. B.
  `sensor.<thermostat>_heizplan_soll`. Hausweite Entitäten bleiben unverändert.
- Der Marketplace bietet nur noch Releases an (`hide_default_branch`), damit die Version
  statt eines Commit-Hashs angezeigt wird. README: Vorabversionen anzeigen und nach
  Installation und jedem Update Home Assistant neu starten.

### Behoben

- Nach dem Neuladen der Integration wird eine geänderte Karte ohne Neustart ausgeliefert
  (kein „Custom element doesn't exist“ mehr). Nach einem Update bleibt ein Neustart von
  Home Assistant nötig.

### Entfernt

- Reste des früheren YAML-Pakets und des Beobachtungsmodus: Reparaturhinweis „Alte
  Heizplan-Karte entfernen“, Migration der Option „Betriebsart“, Entfernen des alten
  Sensors „Betriebsart“, Aufräumen eines alten Import-Hinweises sowie die zugehörigen
  Hinweise in README, Dokumentation und Einrichtungsdialog.

## [0.9.0-beta.1] – 2026-12-13

Erste Vorabversion zum Testen in einer echten Installation (Neueinrichtung, keine Übernahme aus dem YAML-Paket).

### Hinzugefügt

- Karte (Phase 3, Optik): Alle Farben kommen aus Token `--hp-*`, die standardmäßig dem
  Home-Assistant-Theme folgen (hell und dunkel); das Farbschema Nordisch bleibt als
  Akzent (inaktiv sanft, aktiv kräftig). HA-Icons (`ha-icon`) statt Emojis, `ha-switch`
  (mit Rückfall, wenn die Komponente nicht geladen ist) und ein natives `<dialog>` für
  Rückfragen; Touch-Ziele mindestens 40 px.
- Raumzeile: Ring um die Flamme zeigt den Wärmebedarf (aus dem Zustand der Integration
  für Räume mit Plan, sonst Soll minus Ist aus den Attributen des Thermostats; leer bei
  erreichtem Soll), die Flamme leuchtet bei Wärmeanforderung (`call_for_heat`); die Jetzt-Linie wandert
  jede Minute mit, Segmentwechsel blenden weich über. Keine Ziehgriffe in der
  normalen Ansicht.
- Aufgeklappter Raum als reine Ansicht: immer Mo bis So, jede Zeile zeigt das nächste
  Vorkommen des Wochentags (auch mit dessen Feiertag oder Ausnahme), heute
  hervorgehoben mit Jetzt-Linie, gestrichelte 3-Stunden-Linien (30 % Deckkraft),
  Kalender-Symbol für Feiertage, Stift für einmalige Anpassungen; Datum und Details
  („gilt Plan wie Sonntag“, „einmalig angepasst“) per Hover oder Antippen. Aktionen:
  Wochenplan bearbeiten, Nur heute ändern, Morgen ändern, Boost.
- Verlauf Soll/Ist (einklappbar): SVG-Diagramm aus dem Verlauf von Home Assistant
  (Soll, Ist, Heizphasen), Umschalter Heute / 7 Tage, Zeitzone von Home Assistant,
  noch kommender Teil des Tages gestrichelt aus dem Plan.
- Wocheneditor: Grenzen der Zeitfenster lassen sich nur im Bearbeitungsmodus direkt im
  Zeitstrahl ziehen (15-Minuten-Raster, Anzeige „06:15 · 21,0°“, Maus und Touch);
  mit den Pfeiltasten verschiebt man um 15 Minuten. Genaue Zeiten weiterhin per Eingabe.
- Reihenfolge der Räume per Drag & Drop, nur in den Einstellungen; Pfeiltasten am
  Griff und Hoch/Runter-Knöpfe bleiben für die Bedienung per Tastatur.
- Kachel-Feature `custom:heizplan-timeline` für die Thermostat-Kachel
  (Klima-Entitäten mit Plan): Zeitstrahl mit Jetzt-Linie, „Plan · ab HH:MM X°“ und
  Status; nutzt dieselbe Verbindung wie die Karte. `examples/dashboard.yaml` zeigt es.
- Karte im Sections-Layout mit sinnvollen `getGridOptions`; geprüft bei 390 px ohne
  waagerechtes Scrollen und im dunklen Theme (Screenshots unter `docs/screenshots/`).

- Entitäten je Raum am Gerät des Better-Thermostats (nur für Räume mit Plan, sie
  erscheinen und verschwinden mit dem Plan, Umbenennen des Thermostats ändert nichts):
  `sensor.<raum>_soll` (aktuell gültige Solltemperatur, Preset über
  `bt_preset_temperatures` aufgelöst, sonst unbekannt mit Attribut `preset`),
  `sensor.<raum>_status` (Aufzählung Plan, Manuell, Boost, Urlaub, Abwesend, Offline,
  Pausiert, Kein Plan; Attribute `until`, `next_at`, `next_target`),
  `sensor.<raum>_waermebedarf` (Soll minus Ist in K) und `switch.<raum>_plan_aktiv`
  (Plan des Raums pausieren oder fortsetzen).
- Wärmebedarf hausweit: `sensor.heizplan_warmebedarf` (größter Bedarf in K, Attribut
  `rooms`), `sensor.heizplan_raume_heizen` (Anzahl Räume mit Heizanforderung von Better
  Thermostat) und `binary_sensor.heizplan_heizbedarf` (an, sobald ein Raum mindestens
  0,5 K zu kalt ist oder heizen soll). Der Bedarf ist 0 bei offenem Fenster, ausgeschaltetem
  oder nicht erreichbarem Thermostat. Die Messwerte haben `state_class: measurement`
  und gehen damit in die Langzeitstatistik.
- Raum-Entitäten verschwinden, wenn der Plan des Raums gelöscht wird; Dashboards und
  Automationen, die sie nutzen, laufen dann ins Leere (siehe README).
- Soll und Wärmebedarf eines Raums sind „nicht verfügbar“, solange das Thermostat offline ist;
  Soll zeigt das wirksame Ziel (bei manueller Änderung, Boost oder pausiertem Plan die am
  Thermostat eingestellte Temperatur, bei Presets deren Temperatur aus `bt_preset_temperatures`
  oder den Number-Entitäten des Geräts). Wärmebedarf-Sensoren haben `device_class:
  temperature_delta`; der Heizbedarf schaltet ab 0,5 K ein und unter 0,2 K aus.
- Neue Änderungsart `heat` (nur Wärmebedarf) für die Karte; Ist-Temperatur-Änderungen melden
  nicht mehr „decisions“.
- Kartenzustand: neues Feld `heat` (Ist-Temperatur, Soll-Temperatur, Bedarf und Heizanforderung
  je Raum; Schnittstellenversion bleibt 1).
- Aktion `heizplan.boost` mit `until_next_change`: der Boost endet, wenn das nächste
  Zeitfenster des Plans beginnt (nicht zusammen mit `minutes`; ohne nächsten Wechsel gilt
  die Dauer).
- Aktionen `heizplan.set_today` und `heizplan.set_tomorrow`: halten eine Temperatur oder
  ein Preset als Datums-Ausnahme, heute ab jetzt, morgen ab dem ersten Zeitfenster des Plans,
  jeweils bis zum Beginn des letzten Zeitfensters des Tages (die Abend- und Nachtabsenkung
  bleibt). Ohne späteres Zeitfenster endet sie um 23:59 Uhr. `set_today` ersetzt eine laufende
  manuelle Änderung oder einen Boost des Raums und meldet einen Fehler, wenn von heute nichts
  mehr übrig ist; `set_exception` bleibt für freie Zeitfenster.
- Logbuch: Heizplan sendet das Ereignis `heizplan_event` (Soll gesetzt mit Quelle „nach Plan“,
  „nach Ausnahme“ oder „heute geändert“, manuelle Änderung erkannt und beendet, Boost
  gestartet und beendet, Raum pausiert und fortgesetzt, Ausnahmen, Abwesend an/aus mit Quelle,
  Abwesenheit geplant, begonnen und beendet, Überschreibungen durch automatisches Abwesend beendet,
  Sicherung geschrieben) im Kontext dessen, der es ausgelöst hat (Aufruf von Heizplan,
  Benutzer am Thermostat). Das Logbuch zeigt deutsche Texte, z. B.
  „Wohnzimmer → 21,0 °C nach Plan“ oder „Bad manuell bis 08:30“, und verknüpft sie
  mit dem Thermostat.

- Aktion `heizplan.backup` (nur Administratoren): hängt Pläne, Ausnahmen, Abwesenheiten,
  Einstellungen und Reihenfolge als eine JSON-Zeile im Format des Exports (mit
  Schemaversion, ohne Schalter und Überschreibungen) an die Sicherungsdatei an
  (Benachrichtigungs-Entität der File-Integration, `notify.send_message`). Ist die
  Einstellung „Automatisch in Datei sichern“ an, sichert Heizplan
  2 Minuten nach der letzten Änderung von Plänen, Ausnahmen, Urlauben oder Einstellungen und täglich um 03:17 Uhr, jeweils nur bei geändertem Inhalt. Fehlt die Sicherungsdatei, erscheint ein Reparaturhinweis.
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
  Ausnahmen und Abwesenheiten übernommen, die aktuellen Einstellungen bleiben
  („Einstellungen ebenfalls übernehmen“ in der Karte).
- Beispiel-Dashboard `examples/dashboard.yaml` mit eingebauter Überschriftenkarte
  und Badges statt Mushroom.
- Grundgerüst der Integration: Einrichtung über die Oberfläche (genau eine Instanz),
  eigene Speicherdatei mit Versionsnummer, Diagnose mit geschwärzten persönlichen Daten.
- Metadaten für den Marketplace, CI mit ruff, mypy und pytest, Validierung mit
  hassfest und der Marketplace-Prüfung.
- Kern (Phase 1): Zeitplaner mit genau einem Timer zum nächsten Schaltzeitpunkt
  statt Minutentakt, Vorrang-Logik (manuell/Boost → Urlaub → abwesend → Ausnahme →
  Feiertag → Wochentag), Setzen von Preset und Solltemperatur mit eigenem Kontext.
- Erkennung manueller Änderungen; Wechsel durch Better Thermostat
  (Fenster, `call_for_heat`, Heizmodus) zählen
  nie als manuell, ebenso Änderungen in den ersten 90 Sekunden nach dem Start
  von Home Assistant oder dem Neuladen der Integration.
- Ein Fehler oder ein hängendes Thermostat (30 Sekunden) hält die übrigen Räume
  und den nächsten Schaltzeitpunkt nicht auf.
- Der Sensor „Abweichungen“ zeigt Räume, deren Thermostat 3 Minuten nach einem
  Wechsel noch nicht der Vorgabe entspricht.
- Entitäten: Schalter „Aktiv“ und „Abwesend“, Sensoren „Nächster Wechsel“
  und „Abweichungen“.
- Aktionen `set_plan`, `delete_plan`, `set_exception`, `set_settings`, `boost`,
  `reset_override`, `export` und `import`.
  `import`, `set_settings` und `delete_plan` sind Administratoren vorbehalten.
  `import` lehnt Daten ohne Räume ab, leert alle Pläne nur mit
  `allow_empty: true` und gibt den vorherigen Stand zurück.
- `export` liefert die Schemaversion mit (`version`, `minor_version`, `data`);
  `import` bringt ältere Exporte auf den aktuellen Stand und lehnt neuere ab.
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
  Kalender erreichbar wird. Ein mehrtägiger
  Termin zählt an jedem Tag, den er abdeckt (z. B. Ferienkalender), nicht nur am
  ersten. Bewertungen beim Start warten höchstens 15 Sekunden auf die
  Feiertage. Die zuletzt geladenen Feiertage liegen in einer eigenen kleinen
  Datei (`.storage/heizplan.holidays_cache`) und gelten nach einem Neustart,
  bis der Kalender wieder geladen ist. Ein fehlender Kalender erscheint als
  Reparaturhinweis; bei einem Fehler bleiben die zuletzt geladenen Feiertage.
- Fenster-Hinweis: Ist bei einem Raum das Fenster (`window_open` von Better
  Thermostat) länger als `window_minutes` offen, kommt eine Meldung – nur, wenn
  es draußen höchstens `window_outdoor_max` hat, sofern ein Außensensor
  eingestellt ist. In der Companion App mit den Tasten „In X min erinnern“ und
  „Ignorieren“; beim Schließen verschwindet die Meldung.
- Ausfall-Warnung: Thermostate mit Plan, die länger als `outage_minutes` nicht
  erreichbar sind, werden gemeldet. Sind sie wieder da, verschwindet die
  Meldung in der Companion App; `notify`-Entitäten erhalten „wieder
  erreichbar“.
  Nach einem Neustart zählen offene Fenster und Ausfälle ab dem Neustart.
- Meldungen gehen an die Aktion `notify.mobile_app_…` (mit Tasten, Tag und
  Gruppe) und/oder an `notify`-Entitäten über `notify.send_message` (nur Titel
  und Text). Fehlt die Aktion oder eine Entität, erscheint ein
  Reparaturhinweis.
- Sensoren „Fenster offen“ (`sensor.heizplan_fenster_offen`) und „Thermostate
  offline“ (`sensor.heizplan_thermostate_offline`), je mit Anzahl, Räumen und seit wann.
- Anwesenheit: „Abwesend“ schaltet sich ein, wenn die ausgewählten Personen (leer =
  alle) die eingestellte Zeit lang nicht zu Hause sind, und sofort aus, sobald jemand
  heimkommt; eine laufende geplante Abwesenheit endet dabei (abschaltbar). Nach einem
  Neustart oder Neuladen läuft die restliche Wartezeit weiter. Der Schalter zeigt, wer ihn zuletzt
  geschaltet hat (manuell, Anwesenheit, Vorheizen).
- Vorheizen bei Heimkehr mit der Proximity-Integration (Radius mit 45 s
  Haltezeit, 2 Minuten Richtung Zuhause, erneutes Absenken ab doppeltem Radius nach
  3 Minuten). Der Richtungssensor wird sprachunabhängig erkannt; fehlt der
  Entfernungssensor, erscheint ein Reparaturhinweis.
- Aktionen `set_absence` (geplante Abwesenheit anlegen oder ändern; vergangene
  Abwesenheiten werden dabei entfernt, eine ganz vergangene wird abgelehnt) und
  `end_absence` (laufende Abwesenheit sofort beenden, mit ID eine geplante löschen;
  Antwort `ended` und `deleted`).
- Die Diagnose schwärzt, wann niemand zu Hause war (Zeitpunkte von Abwesend und
  Anwesenheit, Beginn und Ende geplanter Abwesenheiten, Einträge von Anwesenheit
  und Vorheizen im Ereignisprotokoll).

### Geändert

- Karte (UX-Review, alle 20 Vorschläge aus `docs/ux/UX-Review-Heizplan-Karte.md`):
  Raumkopf unter 440 px zweizeilig (Name bis zu zwei Zeilen, Badges brechen um statt
  zu kürzen, Schalter und Pfeil in Zeile 2); Beschriftungsfarbe nach dem höheren
  Kontrast (WCAG AA für alle Nordisch-Farben, 16°, Schlafen und Warm-Töne leicht
  angepasst); Presets einfarbig mit Symbol (Mond, Blatt …), Schraffur nur noch für
  geplante Abwesenheit, darunter keine Plan-Beschriftungen; Segmente „17°“ und „21,5°“
  einheitlich, aktives Segment ohne Innenrahmen (die Heute-Zeile behält ihren Rahmen);
  Wochenzeile als Ganzes antippbar, Details über dem Balken mit dem Segment unter dem
  Finger, Zeitstrahl als Text für Screenreader, Beschriftungen mit Raumnamen; Editor
  mit festen Spalten (Zeit | Art | Löschen), Temperatur und Zieh-Hinweis („Rückgängig“)
  in eigenen Zeilen, einheitliche Höhe 40 px, lesbare deaktivierte Knöpfe, feste
  Fußleiste „Abbrechen | Speichern“, seltene Aktionen unter „Mehr“; „Nicht erreichbar“
  als grauer Ring mit „offline seit …“ und „zuletzt …“ (Banner nur bei mehreren
  Räumen); Abwesenheit wird nicht mehrfach gemeldet (Banner weg, solange das Panel
  offen ist); pausierte Räume zeigen keine Abwesenheitsüberlagerung, weil die
  Integration sie nicht absenkt; Kopfzeile mit eigenem Icon für Zuhause/Abwesend und
  Punkt statt Zähler am Koffer, ohne Räume nur die Einstellungen; Einstellungen in
  höchstens zwei Spalten mit zuklappbarer Sicherungsanleitung, „Fertig“ und der
  Versionsanzeige; Leerzustand mit Handlung, Platzhalter beim Laden, Knopf „Seite neu
  laden“ bei Fehlern; Schriftgrößen 12/14/16/22 px und feste Radien; 7-Tage-Verlauf mit
  größerer Achsenschrift und 4-px-Heizleiste ohne Mini-Balken; Kachel mit einer
  einzigen Statusaussage; gewählte Chips und Links im dunklen Theme lesbar; einheitliche
  Begriffe („Boost beenden“, „Manuell beenden“, „Abwesenheit beenden“, immer „Abbrechen“).
- Automatisch erkannte Abwesenheit schlägt manuelle Änderungen: Schaltet die
  Anwesenheitserkennung „Abwesend“ ein, enden zuerst alle
  manuellen Änderungen und Boosts aller Räume (gespeichert, ein Eintrag
  „overrides_cleared“ im Ereignisprotokoll), dann werden alle Räume bewertet. Das
  gilt auch für Vorheizen und nur beim tatsächlichen Wechsel von aus auf ein. Von
  Hand gesetztes „Abwesend“ lässt Überschreibungen unberührt;
  geplante Abwesenheiten behalten ihren Vorrang.
- Entwicklungsregeln: Die Zeilengrenze für Module entfällt; Code soll so kompakt wie
  sinnvoll sein, die Komplexitätsprüfung je Funktion bleibt.
- `set_settings` prüft einen neuen `preheat_sensor` (Entfernungssensor) und trägt
  den passenden Richtungssensor ein.

### Entfernt

- Beobachtungsmodus und Betriebsart: Die Integration steuert immer. Damit entfallen der
  Optionen-Dialog, der Sensor „Betriebsart“, die Daten-Spiegelung aus dem YAML-Paket
  (`observe.py`), die Protokollierung „would_*“ und die Karten-Hinweise dazu.
- Übernahme aus dem YAML-Paket: Import beim Einrichten, erneuter Import und
  Ausschalten der Paket-Automationen in den Optionen, Sperre der Steuerung durch die
  Paket-Automation, die Reparaturhinweise „YAML-Paket noch aktiv“, „Automatische
  Sicherung des YAML-Pakets ist noch aktiv“ und „Beim Übernehmen … ausgelassen“
  (`legacy.py`, `legacy_import.py`, `legacy_backup.py`, `legacy_automations.py`).
  Zum Umstieg: das Paket entfernen und Heizplan neu einrichten (siehe README).
- Exportformat `legacy` der Aktion `export` und der Import per `text` (Inhalt der
  Sicherungsdatei des Pakets); Sicherung und Import kennen nur noch das Format des
  Exports mit Schemaversion. Eine Sicherungszeile enthält weder Schalter noch
  Überschreibungen; beim Import bleiben die aktuellen erhalten. Die Antwort von `import` enthält keine `warnings` mehr.
- Das Verzeichnis `legacy/` (YAML-Paket 5.5 samt Karte) und die Tests, die es lasen.
- Felder `mode`, `legacy_blocking`, `would_act` und `executed` im Kartenzustand und in
  der Diagnose.
- Alte Migrationszweige des Speichers: Schema 1.6 ist die Grundlage, Daten von 1.1 bis 1.6
  werden unverändert gelesen (fehlende Schlüssel erhalten ihre Standardwerte). Der Hook
  `store.migrate` und die Ablehnung neuerer Versionen bleiben.
- Eintrag der Integration: Version 1.2 ohne Optionen. Beim Aktualisieren verschwindet die
  Option „Betriebsart“; lief die Integration nur beobachtend, startet sie mit
  ausgeschaltetem Hauptschalter und schreibt eine Warnung ins Protokoll (der Schalter
  wird nach dem Entfernen des Pakets von Hand eingeschaltet). Der Sensor „Betriebsart“
  und der Reparaturhinweis „Beim Übernehmen … ausgelassen“ werden beim Start entfernt.
- Bleibt: der Sensor „Abweichungen“ und der Reparaturhinweis „Alte Heizplan-Karte
  entfernen“ (Ressource `/local/heizplan/…`).

### Intern

- Raumstatus kommt vom Backend: `RoomStatus` (Plan, Manuell, Boost, Abwesenheit, Abwesend, Offline, Pausiert, Kein Plan) mit „bis“, nächstem Wechsel und `can_boost` je Raum; die Karte zeigt ihn nur noch an. Die Entscheidungen werden auch bei ausgeschaltetem Hauptschalter berechnet (ohne Aktionen), und ein Thermostat, das nicht erreichbar wird, löst eine neue Bewertung aus.
- Neue Komponente `RoomWatch` (offene Fenster, nicht erreichbare Thermostate); `Notifications` beschränkt sich auf die Hinweise. Die Sensoren „Fenster offen“ und „Thermostate offline“ lesen aus `RoomWatch`.
- Benachrichtigungen nennen genau die betroffenen Räume (Raum-Listener); der Mitternachtswechsel meldet alle Räume.
- Entitäten: gemeinsame Basis `HeizplanRoomEntity` und `async_setup_room_entities`, Räume über `coordinator.room_snapshot`; neue Koordinator-Funktion `async_set_room_enabled`.
- `runtime.ComponentBase` und `Timer` ersetzen die Listener- und Timer-Verwaltung der Komponenten; `issues.set_issue` für alle Reparaturhinweise; `loaded_coordinator` für Aktionen, WebSocket und Reparaturen; `transfer.py` für Import und Export.
- Anwesenheit speichert ihren Zustand in `.storage/heizplan.presence` (nicht im Export).
- `Deviation` als Datenklasse; der Vertrag zwischen Backend und Karte (Test `test_contract`) deckt Abweichungen, `CardStopped`, Entitätsschlüssel und Raumstatus ab; Übersetzungsschlüssel im Code und in `strings.json` werden gegeneinander geprüft.
- `icons.json` mit Symbolen für Entitäten, Zustände und Aktionen.
- Karte: ein gemeinsamer `HeizplanStore` je Verbindung (ein Abonnement für alle Karten), Zeitleiste unabhängig von der Karte (`TimelineContext`) mit Tests, Sicherung und Import in `backup.ts`, `stats.ts`/`statistics.ts` heißen `stats-calc.ts`/`stats-view.ts`. Die Karte sendet nur noch den Entfernungssensor; den Richtungssensor erkennt die Integration (und entfernt ihn mit dem Entfernungssensor).

### Behoben

- Diagnose-Test fand seinen Snapshot je nach Ladereihenfolge der pytest-Plugins
  nicht.

[Unreleased]: https://github.com/jldillmann/ha-heizplan/compare/v1.6.2...HEAD
[1.6.2]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.6.2
[1.6.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.6.1
[1.6.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.6.0
[1.5.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.5.1
[1.5.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.5.0
[1.4.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.4.0
[1.3.4]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.3.4
[1.3.3]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.3.3
[1.3.2]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.3.2
[1.3.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.3.1
[1.3.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.3.0
[1.2.4]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.2.4
[1.2.3]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.2.3
[1.2.2]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.2.2
[1.2.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.2.1
[1.2.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.2.0
[1.1.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.1.1
[1.1.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.1.0
[1.0.2]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.0.2
[1.0.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.0.1
[1.0.0]: https://github.com/jldillmann/ha-heizplan/releases/tag/v1.0.0
[0.9.0-beta.2]: https://github.com/jldillmann/ha-heizplan/releases/tag/v0.9.0-beta.2
[0.9.0-beta.1]: https://github.com/jldillmann/ha-heizplan/releases/tag/v0.9.0-beta.1
