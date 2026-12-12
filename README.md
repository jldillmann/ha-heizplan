# Heizplan für Home Assistant

Dynamischer Wochenplan für alle Thermostate von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat), mit eigener Dashboard-Karte, Abwesenheitserkennung, Vorheizen, Urlaubsplanung, Feiertagen, Boost und Fensterhinweisen.

> **Status:** in Entwicklung (Phase 1: Kern, Beobachtungsmodus). Für den produktiven Einsatz bis zur Version 1.0 weiterhin das YAML-Paket in [`legacy/`](legacy/) verwenden.

## Voraussetzungen

- Home Assistant 2026.12 oder neuer
- Better Thermostat

## Installation (ab Version 0.x)

Solange das Repository privat ist:

1. In Home Assistant unter **Einstellungen → Marketplace** GitHub verbinden (Konto mit Zugriff auf dieses Repository).
2. **Add from link** wählen und die Adresse dieses Repositorys eintragen.
3. Home Assistant neu starten.
4. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Heizplan**.

## Dashboard-Karte

Die Karte `custom:heizplan-card` wird mit der Integration ausgeliefert und beim Einrichten automatisch als Dashboard-Ressource eingetragen; nach einem Update zieht die Adresse von selbst mit. Kein Kopieren nach `/config/www`, kein Loader, keine Ressource von Hand. Nach dem ersten Einrichten einmal die Seite neu laden.

- Karte hinzufügen: Dashboard bearbeiten → **Karte hinzufügen** → **Heizplan** (mit visuellem Editor).
- Ein fertiger Entwurf mit Überschrift und Badges liegt in [`examples/dashboard.yaml`](examples/dashboard.yaml) (Abschnittsansicht, nur eingebaute Karten außer der Heizplan-Karte).
- Werden die Dashboard-Ressourcen im YAML-Modus verwaltet (`lovelace: resource_mode: yaml`), kann Heizplan sie nicht selbst eintragen. Ein Reparaturhinweis nennt dann die Adresse `/heizplan_static/heizplan-card.js`, die unter `resources:` als `type: module` eingetragen werden muss; sie bleibt bei Updates gleich.
- Steht noch die alte Karte des YAML-Pakets (`/local/heizplan/…`) in den Ressourcen, meldet ein Reparaturhinweis das. Die alte Ressource bitte von Hand entfernen.
- Beim Entfernen der Integration wird die Ressource wieder gelöscht.

Die Karte liest ihre Daten über die WebSocket-Befehle `heizplan/state` und `heizplan/subscribe` und schreibt über die Aktionen der Integration. Lesen dürfen alle angemeldeten Benutzer, wie bei den Zuständen der Entitäten: Pläne, Abwesenheiten und Einstellungen (darin auch die ausgewählten Personen, Sensoren und Benachrichtigungsziele) sind für alle sichtbar, die das Dashboard sehen. Einstellungen ändern, Pläne löschen und Importieren können nur Administratoren.

## Sicherung und Wiederherstellung

- **Einrichten (einmalig):** In `configuration.yaml` unter `homeassistant:` den eigenen Ordner freigeben (`allowlist_external_dirs: [/config/heizplan_backup]`) und Home Assistant neu starten. Dann die Integration **File** hinzufügen → **Einrichten eines Benachrichtigungsdienstes**, Dateipfad `/config/heizplan_backup/heizplan_sicherung.log`, Zeitstempel **aus**. Nie ein Verzeichnis unter `/config/www` verwenden, es wäre öffentlich erreichbar. Die Karte zeigt diese Anleitung in den Einstellungen unter **Sicherung**, solange noch keine Datei eingerichtet ist.
- **Sichern:** Die Datei in den Heizplan-Einstellungen wählen. Mit **Automatisch in Datei sichern** schreibt Heizplan im Modus „Steuern“ 2 Minuten nach der letzten Änderung von Plänen, Ausnahmen, Urlauben oder Einstellungen und täglich um 03:17 Uhr eine Zeile (nur, wenn sich der Inhalt geändert hat); im Beobachtungsmodus sichert das YAML-Paket. Sofort sichern geht (im Modus „Steuern“) mit **Jetzt sichern** in der Karte oder der Aktion `heizplan.backup` (nur Administratoren) sofort. Das Format ist das der Sicherung des YAML-Pakets (eine JSON-Zeile je Sicherung). Fehlt die Datei, oder läuft die Sicherungs-Automation des Pakets noch, erscheint ein Reparaturhinweis.
- **Wiederherstellen:** In der Karte die Datei importieren (die neueste Zeile gilt) oder die Aktion `heizplan.import` mit dem Dateiinhalt im Feld `text` aufrufen. Ein Export im Format des Pakets liefert `heizplan.export` mit `format: legacy`.

## Entfernen

Beim Entfernen der Integration bleiben Pläne, Ausnahmen, Urlaube und Einstellungen in der Speicherdatei erhalten. Wird Heizplan später wieder hinzugefügt, ist alles wieder da.

## Umstieg vom YAML-Paket

Beim Einrichten erkennt die Integration ein vorhandenes Paket und bietet an, Pläne, Ausnahmen, Urlaube und Einstellungen zu übernehmen (Häkchen, standardmäßig an; ausgelassene Einträge meldet ein Reparaturhinweis). Alternativ lässt sich eine Sicherungsdatei des Pakets mit der Aktion `heizplan.import` einspielen. Heizplan startet im Beobachtungsmodus und schaltet erst nach deiner Freigabe selbst. Wählst du in den Optionen „Steuern“, bietet ein Schritt an, die Daten erneut aus dem Paket zu übernehmen (Änderungen, die du seit dem Einrichten im Paket gemacht hast) und Automationen des Pakets, die noch laufen, auszuschalten; deine eigenen Automationen bleiben unberührt. Details: [docs/plan.md](docs/plan.md).

## Entwicklung

Siehe [CLAUDE.md](CLAUDE.md) für Konventionen und Befehle. Die Karte liegt als TypeScript-Quelltext in [`frontend/`](frontend/) und wird mit `npm run build` nach `custom_components/heizplan/www/heizplan-card.js` gebaut; die gebaute Datei gehört mit in den Commit, weil der Marketplace die Quellen installiert.

## Lizenz

[MIT](LICENSE)
