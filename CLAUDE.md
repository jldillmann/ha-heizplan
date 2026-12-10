# Heizplan – Home Assistant custom integration

Weekly heating schedule for Better Thermostat climate entities. Replaces the
YAML package in `legacy/` (frozen at 5.5 – do not change it, it is the
behavioural reference). Planning document: `docs/plan.md`.

## Conventions

- **Language:** code, identifiers, comments, commit messages in English.
  User-facing text (UI strings, translations, README, docs) in **German only**.
- **Home Assistant:** minimum 2026.12. Follow HA developer best practices:
  async only, no blocking I/O in the event loop, `ConfigEntry.runtime_data`,
  `entity.has_entity_name = True` with translation keys, unique IDs,
  `hass.data` only where unavoidable, services registered in `async_setup`,
  `Store` for persistence (never edit `.storage` by hand), repairs instead of
  log spam, diagnostics with redaction.
- **Layers** (see `docs/plan.md`):
  - `models.py` – dataclasses, storage format. Shared contract; change only
    with a schema migration in `store.py`.
  - `engine.py` – pure functions, **no `homeassistant` imports**. Gets data and
    "now" passed in, returns targets and next switching time.
  - `coordinator.py` – the only place that sets timers, listens to state
    changes and calls climate actions.
  - platforms (`switch.py`, `sensor.py`, …) – thin wrappers.
- **Priority** (highest first): manual override/boost → planned absence →
  away → date exception → holiday (plan of configured weekday) → weekday.
- **Better Thermostat stays in charge** of window detection, outdoor
  temperature, calibration and HVAC mode. Heizplan only sets preset and target
  temperature. Changes caused by BT (window_open, call_for_heat, hvac state)
  are never treated as manual overrides.
- Local wall-clock times use the HA time zone (`dt_util`); engine functions
  take aware datetimes and a `tzinfo` – handle DST explicitly.
- Typing: full type hints, `mypy --strict` clean for `custom_components/`.
- Style: `ruff check` and `ruff format` clean.

## Workflow

- `main` is always green. Work on short-lived feature branches, merge via PR.
- Every PR: tests for new behaviour, `ruff`, `mypy`, `pytest` pass locally.
- Every PR gets a code review (correctness, HA best practices, tests) before merge.
- Conventional commit messages (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `chore:`).

## Commands

Python 3.14 (Home Assistant 2026.12 needs >= 3.14.2).

```bash
pip install -r requirements_test.txt
ruff check . && ruff format --check .
mypy custom_components/heizplan
pytest
```

Tests run against `pytest-homeassistant-custom-component==0.13.375`, which pins
Home Assistant **2026.10.4** – there is no release for 2026.11 or 2026.12 yet. Bump the pin
as soon as one exists; until then, code that needs 2026.11+ cannot be tested at runtime; the `typecheck-latest` CI job runs mypy against the newest Home Assistant release.
