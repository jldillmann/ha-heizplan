# Heizplan für Home Assistant

Dynamischer Wochenplan für alle Thermostate von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat), mit eigener Dashboard-Karte, Abwesenheitserkennung, Vorheizen, geplanten Abwesenheiten, Feiertagen, Boost und Fenster- und Türhinweisen.

> **Status:** Stabil. Es gilt die [Kompatibilität ab 1.0](#kompatibilität-ab-10).

## Voraussetzungen

- Home Assistant 2026.12 oder neuer
- Better Thermostat

## Installation

1. In Home Assistant **Marketplace (HACS) → ⋮ → Benutzerdefinierte Repositorys** öffnen und `https://github.com/jldillmann/ha-heizplan` mit Typ **Integration** eintragen.
2. **Heizplan** herunterladen.
3. **Home Assistant neu starten** (**Einstellungen → System → Neu starten**). Das gilt nach der Installation und nach jedem Update.
4. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Heizplan**. Heizplan steuert danach die Thermostate nach den Plänen, die du in der Karte anlegst.

## Dashboard-Karte

Die Karte `custom:heizplan-card` wird mit der Integration ausgeliefert und beim Einrichten automatisch als Dashboard-Ressource eingetragen; nach einem Update zieht die Adresse von selbst mit. Kein Kopieren nach `/config/www`, kein Loader, keine Ressource von Hand. Nach dem ersten Einrichten einmal die Seite neu laden.

### Dashboard „Heizung“ ohne YAML (empfohlen)

**Einstellungen → Dashboards → Dashboard hinzufügen → Heizplan** (unter den Community-Dashboards). „Heizplan“ erscheint dort erst, wenn die Integration eingerichtet ist und die Seite danach einmal neu geladen wurde. Heizplan baut das Dashboard selbst: Überschrift mit den Badges „Aktiv“, „Abwesend“, „Fenster offen“, „Türen offen“ und „Offline“ (die drei letzten nur, wenn etwas zu melden ist), die Heizplan-Karte und je Raum mit Plan eine Thermostat-Kachel mit Solltemperatur, Heizplan-Zeitstrahl und Presets – in der Raumreihenfolge aus den Heizplan-Einstellungen. Neue Räume erscheinen beim nächsten Öffnen von selbst; Entitäts-IDs musst du nirgends eintragen.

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

Die Karte liest ihre Daten über die WebSocket-Befehle `heizplan/state` und `heizplan/subscribe` (bei reinen Änderungen des Wärmebedarfs oder der Therme auf Wunsch nur der geänderte Teil, Feld `partial`) und schreibt über die Aktionen der Integration (einzige Ausnahme: Einstellungen der Therme, siehe „Therme“). Lesen dürfen alle angemeldeten Benutzer, wie bei den Zuständen der Entitäten: Pläne, Abwesenheiten und Einstellungen (darin auch die ausgewählten Personen, Sensoren und Benachrichtigungsziele) sind für alle sichtbar, die das Dashboard sehen. Einstellungen ändern, Pläne löschen und Importieren können nur Administratoren.

### Übersicht (`custom:heizplan-overview-card`)

Die erste Ansicht des Dashboards „Heizung“ zeigt nur, was gerade passiert: Außentemperatur, Zustand von Heizplan und Therme und den nächsten Wechsel, je Raum mit Plan Ist- und Solltemperatur und Status (heizt, Soll erreicht, Fenster offen, offline …). Mit eingerichteter Therme kommen die Brennerläufe der letzten 12 Stunden (aus dem Verlauf von Home Assistant), Vorlauf, Rücklauf, Modulation und Spreizung sowie die Rohrleitungen zu den Räumen dazu. Die langen Leitungen bewegen sich, solange die Pumpe läuft, die kurzen Stücke zu den Räumen nur, wenn außerdem das Thermostat dort heizt. Störungen der Therme und niedriger Wasserdruck stehen in einer Zeile oben. Ein Tipp auf die Therme öffnet den Dialog des Vorlaufs.

Ein Tipp auf einen Raum öffnet einen Dialog mit der [Better-Thermostat-Karte](https://github.com/KartoffelToby/better-thermostat-ui-card) (`better-thermostat-normal-climate-card`), wenn sie installiert ist – „Zurück“ schließt ihn, mit „Weitere Infos“ geht es weiter zum Dialog von Home Assistant. Ohne die Karte öffnet sich gleich dieser. Soll das immer so sein, die Option der Karte setzen:

```yaml
type: custom:heizplan-overview-card
room_dialog: more-info # Standard: auto
```

Die Karte lässt sich auch in eigene Dashboards einfügen, am besten in eine Ansicht über die ganze Breite (`type: panel`).

## Therme (Beobachten ab 1.2, Steuern ab 1.3)

Heizplan kann die Therme über [ebusd](https://github.com/john30/ebusd) mitlesen, einen Vorlauf vorschlagen und ihn im Modus „Aktiv“ selbst vorgeben (statt des Raumreglers). Dauerhafte Einstellungen der Therme ändert Heizplan nie von selbst, nur auf ausdrücklichen Befehl eines Administrators (siehe „Thermenwerte ändern“).

**Einrichten:** Voraussetzung sind ebusd mit MQTT-Anbindung und die MQTT-Integration in Home Assistant. Unter **Einstellungen → Geräte & Dienste → Heizplan → „Therme hinzufügen“** das MQTT-Präfix von ebusd (Standard `ebusd`) und den Kreis der Therme (Standard `bai`) angeben.

**Modi** (Entität „Thermensteuerung“ oder Schalter in der Karte):

- **Aus:** Heizplan liest und steuert die Therme nicht.
- **Beobachten:** Heizplan liest die Werte, berechnet den Vorschlag aus dem Wärmebedarf der Räume und zählt die Brennerläufe. Er sendet nichts an die Therme. Die Steuerung läuft dabei als **Probelauf** mit: Die Sensoren „Steuerung“ und „Vorlauf der Steuerung“ zeigen, was Heizplan im Modus „Aktiv“ senden würde.
- **Aktiv:** Heizplan gibt der Therme Vorlauf und Sperre vor, so wie es sonst der Raumregler tut (Nachricht `SetMode`, alle 2 Minuten wiederholt). Nur aus „Beobachten“ heraus und nur, wenn kein anderer Regler sendet.

### Modus „Aktiv“ einrichten

1. **Raumregler vom Bus nehmen.** Ein Raumregler wie der VRT 350 sendet alle paar Sekunden seine eigenen Vorgaben und würde Heizplan überschreiben. Klemme ihn an der Therme ab. Sendet er trotzdem (wieder), geht Heizplan nach der zweiten fremden Vorgabe auf „Beobachten“ zurück, meldet einen Reparaturhinweis und schickt eine Benachrichtigung.
2. **ebusd schreiben lassen:** In der Konfiguration des ebusd-Add-ons unter `commandline_options` die Zeile `- --accesslevel=*` ergänzen und ebusd neu starten. Ohne diese Option verwirft ebusd die Vorgaben ohne Meldung; Heizplan merkt das am fehlenden Echo, geht auf „Beobachten“ zurück und meldet es. Achtung: Damit darf jeder, der auf deinen MQTT-Broker schreiben kann, auch Einstellungen der Therme ändern – der Broker gehört ins Heimnetz und braucht ein Passwort.
3. **Drehknopf der Therme** so einstellen, dass das Haus warm bleibt, falls Heizplan ausfällt (z. B. auf den normalen Vorlauf). Er ist Rückfall und auch Obergrenze, solange Heizplan sendet: Die Therme nimmt den kleineren der beiden Werte. Nie an den linken Anschlag (Sommerbetrieb, keine Heizung).
4. **Optional: Pumpennachlauf verlängern** (Vaillant d.01 auf 15 bis 20 Minuten, von Hand oder durch den Heizungsbauer). Dann kommt nach einem Lauf mehr Restwärme aus Therme und Rohren in die Heizkörper.
5. In der Thermen-Karte auf „Aktiv“ schalten (nur Administratoren).

**Wann Heizplan freigibt:** Ob ein Raum Wärme braucht, entscheidet Better Thermostat. Heizplan gibt die Therme frei, sobald ein Raum heizt, und sperrt sie, wenn keiner mehr heizt. Gegen Takten (viele kurze Brennerläufe) gibt es einstellbare Regeln:

- **Mindest-Sperrzeit nach dem Heizen** (Standard 20 min): erst danach wieder freigeben. Ein geplanter Anstieg darf sie verkürzen, ein Boost nicht. Endet der Bedarf nur für einen Moment (bis 1 Minute, nach einem geplanten Anstieg bis 5 Minuten), heizt Heizplan durch.
- **Mindest-Brenndauer** (10 min, 0 = aus): ein Brennerlauf wird erst gesperrt, wenn er so lange gebrannt hat.
- **Sanfter Start** (15 K, 0 = aus): Ein Lauf beginnt mit einer Vorgabe so weit über dem Wasser, danach steigt sie mit dem gemessenen Wasser bis zum berechneten Vorlauf. Die Therme heizt dabei mit kleiner Leistung und länger am Stück. Ist das Wasser nach 30 Minuten noch nicht warm genug, darf sie mehr leisten. Unter 12 K kann sie zu früh abschalten.
- **Brennerpause nach einem Lauf** (Standard 0 = aus): So lange bleibt der Brenner nach einem Lauf aus, auch wenn ein Raum noch Wärme anfordert. Die Heizkörper sind noch warm, das Ventil bleibt offen. Die Pause dauert höchstens viermal so lang wie der Lauf; nach Läufen unter 5 Minuten gibt es keine.
- **Keine Brennerpause ab Bedarf** (1 K): Liegt ein Raum so weit unter seinem Soll, entfällt die Pause. Ein geplanter Anstieg beendet sie auch.
- Während der Brenner läuft, senkt Heizplan die Vorgabe nicht: Die Therme schaltet ab, sobald das Wasser 5 K wärmer ist als die Vorgabe.
- **Mindestbedarf** (0 = Better Thermostat entscheidet allein) und **Sammelzeit** (20 min): Freigabe erst ab dieser Summe an Kelvin – oder wenn ein Raum schon so lange anfordert.
- **Vorheizen vor geplantem Anstieg** (Standard 0 = aus): so viele Minuten vor einem geplanten Temperaturanstieg gibt Heizplan die Therme schon frei.
- Zwischen Heizen und Sperren liegen immer mindestens 5 Minuten; in der Sperr- und Nachlaufzeit der Therme hebt Heizplan den Vorlauf nicht an; nach einer Störung der Therme (z. B. Wassermangel) gibt Heizplan 30 Minuten lang nicht frei.

**Wenn die Therme viel taktet:** Braucht das Haus weniger, als die Therme mindestens liefert, hilft ein warmer Vorlauf mit langen Pausen: **„Vorlauf mindestens“ 48 bis 50 °C** und **„Brennerpause“ 45 Minuten**. Das passt zu Heizkörpern und besonders zu Heizwertgeräten (ohne Brennwertnutzung). Bei Fußbodenheizung und Brennwertgeräten sind niedrige Vorläufe meist besser, dort die Werte nicht so hoch stellen.

**Sicherheit:** Sind die Werte der Therme veraltet, die Verbindung weg, ein Raum länger als 10 Minuten nicht erreichbar oder hat die Therme ihren Frostschutz aktiv, sendet Heizplan nichts. Die Therme folgt dann nach 9–16 Minuten wieder ihrem Drehknopf und heizt; die Thermostate regeln die Räume über ihre Ventile weiter. Dasselbe passiert, wenn Home Assistant ausfällt oder du auf „Beobachten“ bzw. „Aus“ schaltest – eine zuletzt gesendete Sperre gilt bis dahin noch. Ist der Hauptschalter von Heizplan aus, gibt Heizplan die Therme weiter nach dem Bedarf der Thermostate frei, nur ohne geplante Anstiege.

**Gasverbrauch (geschätzt):** Die Therme zählt, wie viel Energie ihr Brenner umsetzt; aus Ablesungen des Gaszählers rechnet Heizplan das in m³ um. In der Thermen-Karte tragen Administratoren unter „Gasverbrauch“ mit **„Zählerstand eintragen“** einen Stand ein und ein paar Tage später einen zweiten (dazwischen mindestens 1 m³), am besten bei ausgeschaltetem Brenner. Nachtragen lassen sich Ablesungen der letzten 14 Tage, wenn Heizplan die Therme zu dem Zeitpunkt schon gelesen hat. Die Karte zeigt dann heute, gestern und die letzten Tage in m³ und kWh, die Genauigkeit und den erwarteten Zählerstand; im selben Dialog lassen sich Ablesungen löschen und der Energiegehalt (kWh/m³ = Brennwert × Zustandszahl der Gasrechnung) ändern. Hängt ein weiteres Gasgerät am Zähler, verfälscht es die Schätzung. Im Energie-Dashboard lässt sich „Gasverbrauch (geschätzt)“ (m³) oder „Gasverbrauch in kWh (geschätzt)“ als Gasquelle auswählen, nicht beide, sonst zählt das Gas doppelt. „Gaszählerstand (geschätzt)“ zeigt, was der Gaszähler gerade anzeigen müsste: Er zählt ab der letzten Ablesung weiter und springt auf jeden neu abgelesenen Stand. Bis zwischen den Ablesungen 1 m³ liegt, ist er nur grob aus der Teillast (d.00) gerechnet (unbekannt, wenn die Therme sie nicht meldet). Für das Energie-Dashboard ist er nicht gedacht, weil eine Korrektur dort als Verbrauch zählen würde.

**Statistik je Tag:** Heizplan zählt je Tag Brennerstarts, Laufzeit, den Anteil kleiner Leistung, die Außentemperatur und, mit Ablesungen des Gaszählers, das Gas (gut ein Jahr lang, auch über Neustarts). „Gas je Grad“ ist das Gas eines Tages geteilt durch die Grad, um die es draußen kälter als 20 °C war; gezählt werden vollständige Tage unter 15 °C. So lassen sich die Tage mit und ohne Heizplan (Modus „Aktiv“) vergleichen. Lagen die Räume an mehreren Tagen trotz langem Heizen unter dem Soll, empfiehlt die Karte eine steilere Heizkurve (bei wenig Bedarf eine flachere); geändert wird nichts von selbst.

**Warnungen der Therme:** Störung, Wasserdruck unter 0,8 bar und Abschalten des Temperaturbegrenzers melden die Benachrichtigungen, ebenso wenn Heizplan im Modus „Aktiv“ seit 30 Minuten nichts senden kann (Einstellung „Warnungen der Therme“, anfangs an); im Protokoll stehen sie immer.

**Entitäten** (am Gerät „Therme“): Gasverbrauch (geschätzt, m³), Gasverbrauch in kWh (geschätzt; m³ × Energiegehalt der Gasrechnung), Gasverbrauch heute (geschätzt, m³), Gaszählerstand (geschätzt, m³), Thermensteuerung, Steuerung (was Heizplan im Modus „Aktiv“ gerade tut bzw. beim Beobachten tun würde, mit Grund), Vorlauf der Steuerung (dessen Vorlauf), Vorlauf-Vorschlag, Vorschlag (Begründung), Brennerstarts 24 h, Brennerlaufzeit (Mittel 24 h), Verbindung zur Therme, Brenner und Heizungspumpe.

**Vorlauf-Parameter ändern:** Administratoren öffnen mit dem Zahnrad in der Thermen-Karte ein Formular für „Vorlauf mindestens“, „Vorlauf höchstens“, Grundwert, Raumtemperatur, Steigung und Krümmung der Heizkurve, Zuschlag je Kelvin Raumbedarf, Vorlaufzeit vor geplantem Anstieg sowie die Regeln der Steuerung (siehe oben). Die Heizkurve rechnet jeden Raum, der gerade Wärme braucht, mit seiner eigenen Solltemperatur und seinem Bedarf; der höchste Vorlauf zählt. Stattdessen kannst du die mittlere Solltemperatur oder eine feste Zahl wählen. Fällt der Außentemperatursensor aus, zählt sein letzter Wert noch 6 Stunden (nicht über einen Neustart hinweg). Gespeichert wird nur, was geändert wurde; die Werte gelten sofort, ohne Neuladen. In Automationen geht dasselbe mit der Aktion `heizplan.set_heat_source_params` (nur Administratoren, alle Felder optional). Die ⓘ-Knöpfe der Karte erklären die Begriffe.

**Thermenwerte ändern:** Administratoren können in der Thermen-Karte unter „Einstellungen der Therme“ vier Werte ändern, sofern die Therme sie meldet: Pumpennachlauf (d.01, 2–60 min), Sperrzeit (d.02, 2–60 min), Teillast (d.00, nur verringern und wieder bis zum ursprünglichen Wert anheben) und Betriebsart der Pumpe (d.18: Nachlauf, Dauerlauf, Winterbetrieb). Die Werte werden **dauerhaft in der Therme** gespeichert und bleiben auch ohne Heizplan. Geschrieben wird immer nur ein Wert und erst nach Bestätigung; danach liest Heizplan ihn zurück (meist 5 bis 20 Sekunden) und merkt sich den Wert von vor der ersten Änderung zum Zurücksetzen. Dafür gibt es **bewusst weder eine Aktion noch eine beschreibbare Entität**, damit keine Automation, kein Skript und kein Sprachassistent die Therme verstellen kann. (Ein Programm mit einem langlebigen Zugriffstoken eines Administrators hat dagegen dessen Rechte.) Wird die Therme gegen eine andere getauscht, entferne das Gerät „Therme“ in der Integration und richte es neu ein, sonst gelten die gemerkten Werte der alten. ebusd braucht dafür `--accesslevel=*` und darf nicht mit `--readonly` laufen.

**Anzeige:** Das Dashboard „Heizung“ bekommt die Ansicht „Therme“ (nach dem Einrichten die Seite neu laden). Sie zeigt die Karte `custom:heizplan-heat-source-card`, die sich auch in eigene Dashboards einfügen lässt. Oben steht, was gerade passiert, warum und bis spätestens wann; beim Beobachten zuerst, was die Therme wirklich tut, darunter, was Heizplan tun würde. Die Abschnitte darunter lassen sich ein- und ausklappen (je Browser gemerkt). Sie zeigen: aktuelle Werte, Verlauf der letzten 1, 2, 4, 8, 12 oder 24 Stunden (aus dem Verlauf von Home Assistant, mit dem Vorlauf der Steuerung als Stufenlinie – gesendet, beim Beobachten aus dem Probelauf – und der Außentemperatur mit eigener Skala rechts), Brennerstatistik, Einstellungen der Therme und Empfehlungen. Unter dem Verlauf zeigt ein Band den Zustand der Steuerung (Heizen, Warten, Gesperrt, Sendet nichts, Störung). Meldet die Therme eine Störung (F.xx), wartet oder testet sie (S.53, S.54 Wassermangel; S.96, S.98 Fühlertest) oder liegt der Wasserdruck unter 0,8 bar, zeigt die Karte das oben als Hinweis. Ein Tipp auf einen Wert öffnet seine Entität. Die Werte unter „Statistik“ (24 Stunden) beginnen nach einem Neustart von Home Assistant neu.

**Verlauf bedienen:** Ein Tipp auf einen Eintrag der Legende blendet die Linie aus oder ein (im Browser gemerkt). Vergrößern kannst du mit zwei Fingern, mit der Maus durch Ziehen über einen Abschnitt, mit Strg + Mausrad oder mit der Taste „+“; beim Vergrößern erscheinen Tasten zum Verschieben, Verkleinern und Zurücksetzen (auch Doppelklick).

## Entitäten und Aktionen

**Hausweit** (Entitäts-IDs für neue Installationen; Home Assistant macht aus „ä“, „ö“, „ü“ ein „a“, „o“, „u“):

| Entität | Bedeutung |
| --- | --- |
| `switch.heizplan_aktiv` | Hauptschalter |
| `switch.heizplan_abwesend` | Abwesend (automatisch erkannt oder von Hand gesetzt) |
| `sensor.heizplan_nachster_wechsel` | Zeitpunkt des nächsten Schaltwechsels (Attribute `thermostat`, `target`) |
| `sensor.heizplan_nachster_anstieg` | nächster geplanter Temperaturanstieg (Attribute `thermostat`, `temperature`, `delta`; für Wärmeerzeuger) |
| `sensor.heizplan_abweichungen` | Anzahl Räume, deren Thermostat nicht auf der Vorgabe steht (Attribut `rooms`) |
| `sensor.heizplan_fenster_offen` | Anzahl offener Fenster (Attribut `window_open` von Better Thermostat; Attribute `rooms`, `since`) |
| `sensor.heizplan_turen_offen` | Anzahl offener Türen (Attribut `door_open` von Better Thermostat; Attribute `rooms`, `since`) |
| `sensor.heizplan_thermostate_offline` | Anzahl nicht erreichbarer (offline) Thermostate mit Plan |
| `sensor.heizplan_warmebedarf` | größte Differenz Soll minus Ist in K (Attribut `rooms`) |
| `sensor.heizplan_raume_heizen` | Anzahl Räume, deren Thermostat gerade heizt (`hvac_action`; Attribut `rooms`) |
| `binary_sensor.heizplan_heizbedarf` | an, solange mindestens ein Thermostat heizt (Better Thermostat entscheidet mit seiner eigenen Toleranz) |

**Je Raum** (am Gerät des Better Thermostats; **mit dem Plan eines Raums verschwinden auch diese Entitäten**; bestehende Installationen behalten ihre Entitäts-IDs). Die Raum-Entitäten haben eine Entitätskategorie („Konfiguration“ bzw. „Diagnose“); dadurch erscheinen sie nicht in den automatisch erzeugten Bereichs-Dashboards, bleiben aber an der Geräteseite, im Logbuch und in der Heizplan-Karte erreichbar:

| Entität | Kategorie | Bedeutung |
| --- | --- | --- |
| `sensor.<gerät>_heizplan_soll` | Diagnose | gültige Solltemperatur (Attribut `preset`) |
| `sensor.<gerät>_heizplan_status` | Diagnose | Plan, Manuell, Boost, Geplante Abwesenheit, Abwesend, Offline, Pausiert oder Kein Plan |
| `sensor.<gerät>_heizplan_warmebedarf` | Diagnose | Soll minus Ist in K; 0 bei offenem Fenster, ausgeschaltetem Thermostat oder Sommerbetrieb, nicht verfügbar, wenn das Thermostat offline ist (Attribute „Heizt“ und „Blockiert durch“; 0 auch, solange Better Thermostat das Heizen aus einem anderen Grund blockiert) |
| `switch.<gerät>_heizplan_aktiv` | Konfiguration | Plan des Raums aktiv oder pausiert |

Ob ein Raum heizt, liest Heizplan nur aus `hvac_action` von Better Thermostat („heating“ oder „preheating“); ohne `hvac_action` zählt ein Raum nicht als heizend. `call_for_heat` ist nur das wetterabhängige Abschaltsignal (für alle Räume gleich) und dient Heizplan allein als Kennzeichen für Sommerbetrieb: Meldet Better Thermostat `call_for_heat: false`, hat kein Raum Wärmebedarf. Dasselbe gilt für jeden Grund in `heating_blocked_by` (z. B. Tür offen, Geräte freigegeben, Ventilwartung, Start). Pausierte Räume und Better-Thermostat-Thermostate ohne Plan zählen beim Wärmebedarf, bei „Räume heizen“ und beim Heizbedarf mit dem am Thermostat eingestellten Sollwert mit; bei Abwesend oder einer geplanten Abwesenheit zählt die Abwesend- bzw. Abwesenheitstemperatur. „Blockiert durch“ (aus `heating_blocked_by`, sonst abgeleitet: `hvac_off`, `window`, `no_call_for_heat` = Sommerbetrieb; unbekannte neue Werte erscheinen unübersetzt) erscheint nur, wenn wirklich etwas das Heizen verhindert; ein Raum, der sein Ziel erreicht hat und nur ruht, hat es nicht.

**Aktionen** (Domain `heizplan`):

| Aktion | Zweck |
| --- | --- |
| `set_plan`, `delete_plan`, `set_order` | Plan eines Raums speichern bzw. löschen, Raumreihenfolge setzen |
| `set_exception`, `set_today`, `set_tomorrow` | Ausnahme für ein Datum, heute oder morgen |
| `boost`, `reset_override` | Boost starten, manuelle Änderung oder Boost beenden |
| `set_absence`, `end_absence` | geplante Abwesenheit anlegen bzw. beenden |
| `set_settings` | Einstellungen ändern (Feld `values`) |
| `set_heat_source_params` | Vorlauf-Parameter der Therme ändern (nur Administratoren) |
| `add_gas_reading`, `remove_gas_reading` | Gaszählerstand (`value` in m³, Zeitpunkt `at`) eintragen bzw. löschen (nur Administratoren). Für Ablesungen, deren Zeitpunkt Heizplan nicht kennt, zusätzlich `counter`: Summe von `PrEnergySumHc1`–`3` und `PrEnergySumHwc1`–`3` der Therme zu diesem Zeitpunkt |
| `set_gas_energy` | Energiegehalt des Gases in kWh/m³ (nur Administratoren) |
| `export`, `import`, `backup` | Daten ausgeben, einspielen, in die Sicherungsdatei schreiben |

Außerdem schreibt Heizplan jede Schaltung ins Logbuch.

## Sicherung und Wiederherstellung

- **Einrichten (einmalig):** In `configuration.yaml` unter `homeassistant:` den eigenen Ordner freigeben (`allowlist_external_dirs: [/config/heizplan_backup]`) und Home Assistant neu starten. Dann die Integration **File** hinzufügen → **Einrichten eines Benachrichtigungsdienstes**, Dateipfad `/config/heizplan_backup/heizplan_sicherung.log`, Zeitstempel **aus**. Nie ein Verzeichnis unter `/config/www` verwenden, es wäre öffentlich erreichbar. Die Karte zeigt diese Anleitung in den Einstellungen unter **Sicherung**, solange noch keine Datei eingerichtet ist.
- **Sichern:** Die Datei in den Heizplan-Einstellungen wählen. Mit **Automatisch in Datei sichern** schreibt Heizplan 2 Minuten nach der letzten Änderung von Plänen, Ausnahmen, geplanten Abwesenheiten oder Einstellungen und täglich um 03:17 Uhr eine Zeile (nur, wenn sich der Inhalt geändert hat). Sofort sichern geht mit **Jetzt sichern** in der Karte oder der Aktion `heizplan.backup` (nur Administratoren). Eine Zeile ist ein Export mit Schemaversion (`version`, `minor_version`, `data`), ohne Schalter und Überschreibungen. Fehlt die Datei, erscheint ein Reparaturhinweis.
- **Wiederherstellen:** In der Karte die Datei importieren (die neueste Zeile gilt) oder die Aktion `heizplan.import` mit einer Zeile bzw. der Antwort von `heizplan.export` im Feld `data` aufrufen. Ältere Schemaversionen werden beim Import auf den aktuellen Stand gebracht, neuere abgelehnt.

## Einstellungen

Alle Einstellungen lassen sich auf zwei Wegen ändern, beide schreiben dieselben Werte:

- in der Karte über das Zahnrad ⚙ (nur Administratoren),
- unter **Einstellungen → Geräte & Dienste → Heizplan → Konfigurieren**. Das Formular ist in Bereiche gegliedert (Anwesenheit, Manuelle Änderung, Vorheizen, Benachrichtigungen, Fenster und Türen, Feiertage, Boost, Sicherung); nur der erste ist aufgeklappt.

Die Werte liegen in der Speicherdatei von Heizplan, nicht in den Optionen der Integration. Ein Speichern im Formular lädt die Integration nicht neu. Ist Heizplan nicht geladen, bricht „Konfigurieren“ mit einem Hinweis ab. Ungültige Werte (z. B. ein Sensor ohne Entfernung für das Vorheizen) zeigt das Formular am betroffenen Feld an.

## Einstellungsbereiche

Karte, Konfigurieren-Formular und Aktion `set_settings` prüfen dieselben Bereiche; gespeicherte Werte außerhalb werden beim Laden und beim Import in den Bereich geholt (mit einer Warnung im Protokoll). Innerhalb von 1.x werden die Bereiche höchstens erweitert.

| Einstellung | Bereich |
| --- | --- |
| `away_delay_minutes` (Abwesend nach) | 0–240 min |
| `away_temperature` | 5–22 °C |
| `override_hours` (manuelle Änderung) | 0,5–48 h |
| `preheat_km` | 0,5–50 km |
| `window_minutes` (Fenster- und Tür-Hinweis) | 1–120 min |
| `window_snooze_minutes` (Erinnern) | 5–120 min |
| `window_outdoor_max` | −20 bis 30 °C |
| `outage_minutes` (Warnung bei Ausfall) | 15–1440 min |
| `holiday_weekday` (Feiertag wie Wochentag) | 0–6 (0 = Montag … 6 = Sonntag) |
| `boost_minutes` | 5–180 min |
| `boost_temperature` | 15–30 °C |

## Fehlersuche

### Protokoll (Debug)

Über die Oberfläche: **Einstellungen → Geräte & Dienste → Heizplan → ⋮ → Debug-Protokollierung aktivieren**. Nach dem Nachstellen des Problems wieder deaktivieren; das Protokoll wird dann heruntergeladen. Dauerhaft in `configuration.yaml`:

```yaml
logger:
  logs:
    custom_components.heizplan: debug
```

### Diagnose herunterladen

**Einstellungen → Geräte & Dienste → Heizplan → ⋮ → Diagnose herunterladen** (oder beim Gerät). Die Datei enthält Pläne, Einstellungen, Raumzustände, Entscheidungen, das Ereignisprotokoll, aktive Reparaturhinweise, Räume mit fehlgeschlagenem Stellen, geladene Feiertage und die Versionen von Integration und Karte. Zum Schutz deiner Privatsphäre ersetzt Heizplan durch `**REDACTED**`: Benachrichtigungsziele, ausgewählte Personen, Sicherungsdatei und Sensoren des Vorheizens, Namen sowie Beginn und Ende geplanter Abwesenheiten, alle Zeitpunkte, die verraten, wann niemand zu Hause war (Anwesenheit, Vorheizen, Abwesend, „seit“/„bis“ bei Entscheidungen wegen Abwesenheit) und die Zeiten der zugehörigen Verlaufseinträge. Prüfe die Datei trotzdem, bevor du sie öffentlich in ein Issue stellst: Thermostat-Namen und Pläne bleiben sichtbar.

### Reparaturhinweise

Heizplan meldet Probleme unter **Einstellungen → System → Reparaturen**. Sobald die Ursache behoben ist, verschwindet der Hinweis von selbst.

| Hinweis | Ursache | Lösung |
| --- | --- | --- |
| Thermostat für Heizplan fehlt | Das Thermostat gibt es nicht mehr (entfernt oder umbenannt), sein Plan ist verwaist. | Das neue Thermostat wieder auf die alte Entitäts-ID umbenennen oder den Plan mit `set_plan` auf das neue Thermostat übertragen; sonst im Hinweis **Absenden**, um den Plan zu löschen. |
| Thermostat lässt sich nicht stellen | Heizplan konnte ein Thermostat dreimal hintereinander oder seit mindestens 10 Minuten nicht stellen; es gilt dort nicht die Vorgabe des Heizplans. Heizplan versucht es alle 5 Minuten erneut. | Better Thermostat und Thermostat prüfen (Batterie, Funk, Integration). Der Hinweis verschwindet, sobald das Stellen wieder klappt. |
| Feiertagskalender fehlt | Der gewählte Kalender existiert nicht. | Kalender (z. B. Integration „Holiday“) wieder einrichten oder in den Einstellungen einen anderen wählen. |
| Benachrichtigungs-Aktion fehlt | Die Aktion `notify.mobile_app_…` gibt es nicht mehr (Gerät in der Companion App umbenannt). | In den Einstellungen die passende Aktion wählen. |
| Benachrichtigungs-Entität fehlt | Eine gewählte `notify`-Entität gibt es nicht mehr. | Liste in den Einstellungen anpassen. |
| Entfernungssensor für das Vorheizen fehlt | Der Proximity-Sensor wurde entfernt. | Neuen Sensor wählen (`set_settings` mit `preheat_sensor`) oder Vorheizen ausschalten. |
| Heizplan-Karte als Dashboard-Ressource eintragen | Ressourcen werden im YAML-Modus verwaltet. | Die genannte Adresse unter `lovelace: resources:` als `type: module` eintragen. |
| Sicherungsdatei von Heizplan fehlt | Die automatische Sicherung ist an, die Datei der File-Integration fehlt. | Datei wie unter [Sicherung](#sicherung-und-wiederherstellung) einrichten und in den Einstellungen wählen oder die Sicherung ausschalten. |

### Karte erscheint nicht („Custom element doesn't exist“)

Nach Installation oder Update **Home Assistant neu starten** und danach die Seite im Browser neu laden (bei Bedarf mit Strg+F5 bzw. Cache leeren; in der Companion App „Frontend-Cache zurücksetzen“). Bei YAML-Ressourcen siehe den Reparaturhinweis zur Karte.

## Vollständig entfernen

Beim Entfernen der Integration bleiben Pläne, Ausnahmen, geplante Abwesenheiten und Einstellungen in der Speicherdatei `.storage/heizplan` erhalten. Wird Heizplan später wieder hinzugefügt, ist alles wieder da. Für einen sauberen Neustart:

1. Mit der Aktion `heizplan.export` (oder **Jetzt sichern**) eine Kopie anlegen.
2. Die Pläne löschen: `heizplan.delete_plan` je Raum, oder `heizplan.import` mit einem leeren Export und `allow_empty: true` (ersetzt alles; mit `include_settings: false` bleiben die Einstellungen):

   ```yaml
   action: heizplan.import
   data:
     allow_empty: true
     data:
       version: 1
       minor_version: 6
       data:
         rooms: {}
   ```

3. Die Integration unter **Einstellungen → Geräte & Dienste** entfernen. Die Karten-Ressource wird dabei gelöscht.

`.storage` darfst du nicht von Hand bearbeiten.

## Kompatibilität ab 1.0

In allen 1.x-Versionen gilt: Speicherdatei und Export bleiben abwärtskompatibel (ältere Schemaversionen werden beim Laden bzw. Import migriert, neuere abgelehnt; Exporte ohne Versionsangabe werden seit 1.1 nicht mehr angenommen), die WebSocket-Schnittstelle der Karte bleibt bei `API_VERSION` 1 (neue Schlüssel können hinzukommen), die Felder der Aktionen und die Namen der Einstellungen von `set_settings` bleiben stabil (neue Felder sind optional), und die Einstellungsbereiche werden höchstens erweitert. Entitäts-IDs bestehender Installationen ändern sich nicht.

## Entwicklung

Siehe [CLAUDE.md](CLAUDE.md) für Konventionen und Befehle. Die Karte liegt als TypeScript-Quelltext in [`frontend/`](frontend/) und wird mit `npm run build` nach `custom_components/heizplan/www/heizplan-card.js` gebaut; die gebaute Datei gehört mit in den Commit, weil der Marketplace die Quellen installiert.

## Lizenz

[MIT](LICENSE)
