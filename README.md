# Heizplan für Home Assistant

Dynamischer Wochenplan für alle Thermostate von [Better Thermostat](https://github.com/KartoffelToby/better_thermostat), mit eigener Dashboard-Karte, Abwesenheitserkennung, Vorheizen, Urlaubsplanung, Feiertagen, Boost und Fensterhinweisen.

> **Status:** in Entwicklung (Phase 1: Kern, Beobachtungsmodus). Für den produktiven Einsatz bis zur Version 1.0 weiterhin das YAML-Paket in [`legacy/`](legacy/) verwenden.

## Voraussetzungen

- Home Assistant 2026.11 oder neuer
- Better Thermostat

## Installation (ab Version 0.x)

Solange das Repository privat ist:

1. In Home Assistant unter **Einstellungen → Marketplace** GitHub verbinden (Konto mit Zugriff auf dieses Repository).
2. **Add from link** wählen und die Adresse dieses Repositorys eintragen.
3. Home Assistant neu starten.
4. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Heizplan**.

## Entfernen

Beim Entfernen der Integration bleiben Pläne, Ausnahmen, Urlaube und Einstellungen in der Speicherdatei erhalten. Wird Heizplan später wieder hinzugefügt, ist alles wieder da.

## Umstieg vom YAML-Paket

Beim Einrichten erkennt die Integration ein vorhandenes Paket und übernimmt Pläne, Ausnahmen, Urlaube und Einstellungen. Sie startet im Beobachtungsmodus und schaltet erst nach deiner Freigabe selbst. Details: [docs/plan.md](docs/plan.md).

## Entwicklung

Siehe [CLAUDE.md](CLAUDE.md) für Konventionen und Befehle.

## Lizenz

[MIT](LICENSE)
