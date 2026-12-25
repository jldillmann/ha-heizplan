# Heizplan – Home Assistant custom integration

Weekly heating schedule for Better Thermostat climate entities. The integration
always controls the thermostats. Planning document: `docs/plan.md`.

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
  - `models.py`, `settings.py` – dataclasses, storage format. Shared contract;
    change only with a schema migration in `store.py` (`store.migrate`, also
    used for imported exports).
  - `engine.py` – pure functions, **no `homeassistant` imports**. Gets data and
    "now" passed in, returns targets and next switching time.
  - The runtime (`coordinator.py` + its components) is the only place that
    sets timers, listens to state changes and calls climate actions. The
    coordinator owns data, decisions and the mutation API; every listener or
    timer lives in a component (`runtime.Component`: `async_start`,
    `async_stop`; `runtime.ComponentBase` does the unsubscribe/timer
    bookkeeping): `scheduler`, `override_watch`, `registry_watch`,
    `deviations`, `holidays`, `room_watch` (open windows, unreachable
    thermostats), `heat_watch` (heat demand per room), `notifications`
    (notices), `presence`, `preheat`, `backup`, `retry` (re-evaluates failing
    rooms). Tasks of a component go through `ComponentBase.spawn(coro, name,
    background=False)`; never call `entry.async_create_task` directly. Repeated
    failures with a repair issue use `runtime.FailureStreak`.
    `climate_writer` is the only place that calls climate actions on
    thermostats (own contexts, timeout, failures); heat-source adapters
    (Phase 4) are the only writers to the heat source. Listeners get a `ChangeKind`
    (and the rooms it is about). Entities read the coordinator's data and
    component state (house-wide ones) or `coordinator.room_snapshot(entity_id)`
    (per room, `HeizplanRoomEntity`); `coordinator.snapshot()` is the typed
    view of everything for diagnostics and the websocket payload.
  - platforms (`switch.py`, `sensor.py`, …) – thin wrappers.
  - card interface: `websocket.py` (`heizplan/state`, `heizplan/subscribe`,
    payload from `snapshot()`, versioned by `API_VERSION`) and `frontend.py`
    (serves `www/heizplan-card.js`, registers the dashboard resource). The card
    writes only through actions. The one exception: `heizplan/set_boiler_parameter`
    (settings stored in the boiler) is a websocket command for administrators, never an
    action or a writable entity, so that nothing automatic can reach it.
- **Priority** (highest first): manual override/boost → planned absence →
  away → date exception → holiday (plan of configured weekday) → weekday.
  Exception: when an automatic source (presence detection or preheat, i.e. not
  `AwaySource.MANUAL`) switches away from off to on, all manual
  overrides and boosts of all rooms are cleared first (persisted, one history
  entry), so automatic away beats manual. A manually set away state never
  clears them.
- **Better Thermostat stays in charge** of window detection, outdoor
  temperature, calibration and HVAC mode. Heizplan only sets preset and target
  temperature. Changes caused by BT (window_open, call_for_heat,
  heating_blocked_by, hvac state) are never treated as manual overrides.
  "Heating" means BT's `hvac_action` is "heating"/"preheating" and nothing
  blocks (`heating_blocked_by`); `call_for_heat` is only used as the
  summer-mode flag.
- Local wall-clock times use the HA time zone (`dt_util`); engine functions
  take aware datetimes and a `tzinfo` – handle DST explicitly.
- Typing: full type hints, `mypy --strict` clean for `custom_components/`.
- Frontend (`frontend/`, from phase 2): TypeScript `strict` + Lit, bundled with
  esbuild into `custom_components/heizplan/www/heizplan-card.js`; ESLint + Prettier
  clean, Vitest for logic, Playwright for desktop/mobile rendering. Card types
  must mirror `models.py`.
- Style: `ruff check` and `ruff format` clean.

## Workflow

- `main` is always green. Work on short-lived feature branches, merge via PR.
- Every PR: tests for new behaviour, `ruff`, `mypy`, `pytest` pass locally.
- Every PR gets a code review (correctness, HA best practices, tests) before merge.
- Conventional commit messages (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `chore:`).
- Security (`.github/workflows/security.yml`, on every PR, weekly and as a
  release gate): ruff `S` (bandit) rules, `pip-audit` on `manifest.json`
  requirements, `npm audit --omit=dev --audit-level=high` on the frontend,
  gitleaks secret scan. Test tooling is audited informationally only (it is
  never installed on users' systems). A release is only created when the
  security job is green.
  Bypass for a new advisory that blocks a release but does not affect us:
  `pip-audit --ignore-vuln <ID>` (with a comment why) or, for an already
  rotated old leak, an entry in `.gitleaksignore` – never disable the job.
- CodeQL (`.github/workflows/codeql.yml`, advanced setup, on every PR and
  weekly; not a release gate). The generated card bundle is excluded in
  `.github/codeql/codeql-config.yml`; its TypeScript sources are analysed.

### Recurring structural reviews

At the end of every phase (and before v1.0, and before starting the heat-source
module) a fresh agent that did not write the code runs two reviews over the whole
code base. Findings go into a `refactor:` PR before the next phase starts.

1. **Extensibility** – can likely next features be added without touching the
   core? Check against concrete upcoming features (presence/preheat, holiday
   calendar, notifications, websocket/card, per-room entities, heat-source
   adapters for ebusd/vendor integrations): clear module boundaries, engine
   stays HA-free, new settings only need a field in `Settings` plus a store
   migration, coordinator does not grow into a god object (split into
   components when a feature adds its own listeners/timers), entity platforms
   stay thin, interfaces documented.
2. **Simplification** – remove overhead: duplicated logic, dead code, unused
   settings/constants, wrappers that only forward, abstractions with a single
   trivial user, needlessly complex functions (high cyclomatic complexity),
   tests that test the framework instead of our code. Keep code as compact as
   sensible; split a module only when it mixes responsibilities or becomes
   hard to follow, never just to meet a line count. The per-function
   complexity check (ruff C90) stays; a justified exception may use a
   targeted `# noqa: C901` with a reason.
   Prefer deleting code over adding configuration.

Each review reports concrete file:line findings with a proposed change and an
estimate of effort; trivial ones are fixed directly in the refactor PR.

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
