# Heizplan-Karte – UI/UX-Review

Stand: `main` a93ddaf, 13.12.2026. Unabhängiges Review mit 78 zusätzlichen Screenshots (1280, 390, 320 und 280 px, hell und dunkel) und Kontrastwerten nach WCAG. Am Code wurde nichts geändert. Die Vorher/Nachher-Bilder (`UX-*.png`) sind durch echte Nachher-Screenshots in `docs/screenshots/ux-*` ersetzt.

**Was gut ist:** Nordisch-Logik (sanft/kräftig), Jetzt-Linie und Wärmebedarf-Ring sind auf einen Blick lesbar. Ziehgriffe sind per Tastatur bedienbar, der Fokus ist sichtbar, reduzierte Bewegung wird beachtet, Animationen sind dezent.

| # | Bereich | Vorschlag | Prio | Aufwand |
|---|---|---|---|---|
| 1 | Übersicht | Raumkopf auf schmalen Breiten zweizeilig, ohne Überlauf | Hoch | M |
| 2 | Allgemein | Textfarbe auf Segmenten nach dem höheren Kontrast | Hoch | S |
| 3 | Wochenansicht | Schraffur nur für Abwesenheit, Presets einfarbig mit Symbol | Hoch | S–M |
| 4 | Wochenansicht | Keine Plan-Beschriftungen unter der Abwesenheits-Überlagerung | Hoch | S |
| 5 | Editor | Feste Spalten, Zieh-Hinweis in eigener Zeile mit „Rückgängig“ | Hoch | M |
| 6 | Allgemein | Tippflächen mindestens 40 px | Hoch | S |
| 7 | Übersicht | „Nicht erreichbar“ ehrlich darstellen (grauer Ring, „zuletzt …“) | Mittel | S |
| 8 | Übersicht | Abwesenheit nicht mehrfach melden | Mittel | S |
| 9 | Übersicht | Kopfzeile: Zuhause/Abwesend und Koffer klarer trennen | Mittel | S |
| 10 | Wochenansicht | Details per Antippen auf der ganzen Zeile, Tooltip über dem Balken | Mittel | S–M |
| 11 | Wochenansicht | Einheitliche Segment-Beschriftung, ruhigere Heute-Zeile | Mittel | S |
| 12 | Editor | Einheitliche Höhen, lesbare deaktivierte Knöpfe, feste Fußleiste | Mittel | M |
| 13 | Einstellungen | Höchstens zwei Spalten, Sicherungsanleitung zuklappbar, „Fertig“ | Mittel | M |
| 14 | Allgemein | Screenreader-Beschriftungen mit Raumnamen, Zeitstrahl als Text | Mittel | S |
| 15 | Allgemein | Leer-, Lade- und Fehlerzustände mit klarer Handlung | Mittel | S |
| 16 | Allgemein | Typografie und Radien auf HA-Tokens | Niedrig | M |
| 17 | Verlauf | 7-Tage-Ansicht: größere Achsen, Mini-Balken weglassen | Niedrig | S |
| 18 | Kachel | Statuszeile ohne Doppelung | Niedrig | S |
| 19 | Allgemein | Gewählte Chips und Links im dunklen Theme lesbar | Niedrig | S |
| 20 | Allgemein | Wortwahl vereinheitlichen (Glossar, immer „Abbrechen“) | Niedrig | S |

## Hoch

**1. Raumkopf auf dem Handy.** Bei 390 px wird „Fenster offen“ zu einer leeren Fläche, „nicht erreichbar seit …“ und „Manuell bis Zurücksetzen“ überdecken den Sollwert. Bei 320 px werden Namen auf „B…“ gekürzt, die Seite scrollt seitlich, im Editor fehlt der Tab „So“. *Vorschlag:* unter ~400 px Kartenbreite zweizeilig – Zeile 1 Ring, Name (bis zwei Zeilen), Ist/Soll; Zeile 2 umbrechende Badges, Schalter und Pfeil. Badges nie abschneiden, notfalls nur Icon. → nachher: `docs/screenshots/ux-many-mobile-light.png`, `ux-offline-mobile-dark.png`

**2. Kontrast der Segment-Beschriftungen.** Weiße Schrift auf hellen Farben erreicht nur 2,5–2,9 : 1 (nötig 4,5 : 1). *Vorschlag:* die Textfarbe mit dem höheren Kontrast wählen; dann liegen fast alle Farben bei ≥ 4,66 : 1. 16° und Schlafen bräuchten einen etwas dunkleren Ton. → nachher: `docs/screenshots/ux-absence-week-desktop-light.png`

**3. Schraffur überall.** Schraffur bedeutet heute „Preset“ und „geplante Abwesenheit“ – bis zur Hälfte der Woche ist gestreift. *Vorschlag:* Presets einfarbig mit Symbol (Mond = Schlafen, Blatt = Eco), Schraffur nur für Abwesenheit. → nachher: `docs/screenshots/ux-absence-week-desktop-light.png`

**4. Überlappende Beschriftungen.** Unter der Abwesenheits-Überlagerung bleiben Plan-Labels sichtbar („21,0°[Koffer]16,0°“). *Vorschlag:* verdeckte Segmente nicht beschriften, Überlagerung mit einem Label. → nachher: `docs/screenshots/ux-absence-week-desktop-light.png`

**5. Editor verrutscht.** Der Hinweis „per Ziehen geändert …“ verschiebt am Desktop die Spalten und quetscht auf dem Handy die Auswahl auf einen Strich; bei 320 px zeigt sie nur „Te“. *Vorschlag:* festes Raster (Zeit | Art | Löschen), Temperatur in eigener Zeile, Hinweis in eigener Zeile mit „Rückgängig“. → nachher: `docs/screenshots/ux-editor-hint-mobile-light.png`

**6. Tippflächen.** „Beenden“ / „Zurück zum Plan“ sind 54 × 15 px, Tag-Beschriftungen 28 px. *Vorschlag:* Umriss-Knöpfe mit 40 px Trefferfläche, Icon-Knöpfe 40 px.

## Mittel

**7. Nicht erreichbar.** Ein Raum ohne Verbindung zeigt weiter die rote Flamme, den Zeitstrahl und den Sollwert plus einen langen roten Banner. *Vorschlag:* Ring grau, „zuletzt 24,0°“, Zeitstrahl gedämpft, kurzes Badge „offline seit 07:10“; Banner nur bei mehreren Räumen.

**8. Abwesenheit mehrfach.** Bei offenem Urlaubs-Panel steht dieselbe Abwesenheit im Panel, im Banner und in jedem Raum. *Vorschlag:* Banner ausblenden, solange das Panel offen ist; Badge auf „bis Mo 18:00“ kürzen. *Offene Frage:* Die Überlagerung erscheint auch bei pausierten Räumen – senkt die Integration pausierte Räume wirklich ab? Wird geprüft.

**9. Kopfzeile.** Das Zähler-Badge am Koffer sieht aus wie eine ungelesene Benachrichtigung, „Zuhause/Abwesend“ hat in beiden Zuständen das Haus-Icon. *Vorschlag:* je Zustand ein eigenes Icon, Abwesend als getönte Fläche, am Koffer nur ein Punkt bei laufendem Urlaub; ohne Räume die Knöpfe ausblenden.

**10. Details nur am kleinen Tag-Label.** Auf dem Handy gibt es über dem Balken keine Details, und der Tooltip verdeckt die nächste Zeile. *Vorschlag:* ganze Zeile antippbar, Tooltip über dem Balken mit Datum, Herkunft und Segment unter dem Finger.

**11. Uneinheitliche Beschriftung.** „Schlafen 17,0°“ neben „Schlafen 17°“; die Heute-Zeile ist dreifach betont. *Vorschlag:* „17°“ für ganze, „21,5°“ für halbe Grad; Innenrahmen weglassen. Ob der Zeilenrahmen aus dem Entwurf bleibt, entscheidest du.

**12. Uneinheitliche Steuerelemente im Editor.** Vier verschiedene Höhen, deaktivierte Knöpfe kaum lesbar (1,6 : 1), „Abbrechen“ und „Verwerfen“ für denselben Knopf. *Vorschlag:* 36/40 px, deaktiviert als Umriss mit grauer Schrift, feste Fußleiste „Abbrechen | Speichern“, seltene Aktionen unter „Mehr“.

**13. Einstellungen.** Am Desktop vier Spalten mit ungleichen Höhen, die Sicherungsanleitung ist der stärkste Block, kein „Fertig“. *Vorschlag:* höchstens zwei Spalten oder Dialog, Anleitung zuklappbar, Knopf „Fertig“.

**14. Screenreader.** „Plan aktiv“, „aufklappen“ und „Boost“ heißen in jedem Raum gleich, die Zeitstrahlen haben keine Textalternative. *Vorschlag:* Beschriftungen mit Raumnamen, Zeitstrahl als Text („Heute: bis 16:30 18 Grad, dann 21,5 Grad …“).

**15. Leer-, Lade- und Fehlerzustände.** Leer: technischer Satz, Knöpfe aktiv; Laden: graue Zeile; Versionskonflikt: ohne Knopf. *Vorschlag:* „Noch keine Thermostate“ mit Knopf „Better Thermostat einrichten“, Platzhalterzeilen beim Laden, Knopf „Seite neu laden“. → nachher: `docs/screenshots/ux-empty-mobile-light.png`

## Niedrig

**16.** 23 Schriftgrößen und 11 Radien → HA-Größen (12/14/16/22 px) und HA-Radien, kleinste Schrift 11 px, Versionsanzeige in die Einstellungen.
**17.** 7-Tage-Verlauf: Achsenschrift ≥ 12 px, Heizphasen als 4-px-Leiste, Mini-Balken weglassen.
**18.** Kachel: „Plan · ab 16:30“ neben „Status: Plan“ → eine einzige Aussage.
**19.** Dunkles Theme: gewählte Chips und Links nur 2,0–2,6 : 1 → getönte Fläche mit normaler Schrift.
**20.** Wortwahl: „Beenden“, „Jetzt beenden“, „Zurück zum Plan“ für ähnliche Aktionen; „Manuell bis Zurücksetzen“ → „Manuell, ohne Ende“; ein Glossar mit festen Begriffen.
