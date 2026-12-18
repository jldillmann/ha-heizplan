"""The 1.x compatibility contract, checked against frozen fixtures.

From 1.0 on, every 1.x release keeps these promises:

* **Storage is backward compatible.** ``.storage/heizplan`` written by any
  earlier 1.x release (schema 1.6 and later) loads without loss; a schema
  change needs a migration branch in ``store.migrate``.
* **Exports are backward compatible.** A line of the backup file or the
  response of the ``export`` action of any earlier 1.x release can be
  imported (``import`` action, same ``store.migrate``).
* **The websocket API stays at** ``API_VERSION = 1``. New keys may be added;
  removing or changing one needs a new major API version.
* **The payload keeps its nested keys.** The keys of a room's ``heat`` entry,
  of a room decision, of ``next_change`` and ``next_rise`` and the unique-ID
  suffixes (keys) of the house-wide and per-room entities of 1.0 stay (more may
  be added; frozen below as superset checks).
* **Setting ranges only get wider.** No min of ``SETTING_BOUNDS`` rises and no
  max falls (stored settings of an earlier release would be clamped otherwise).
* **Action fields stay stable.** Fields of the ``heizplan.*`` actions and the
  setting names of ``set_settings`` are never removed or renamed in 1.x
  (new optional ones may be added).

The files in ``fixtures/`` are frozen: never edit them. When the storage
schema changes, add new fixtures for the new version (``storage_v1.<minor>_full.json``
and ``export_v1.<minor>_full.jsonl``, written by the new code) next to the old ones;
:func:`test_current_schema_has_a_frozen_fixture` fails until they exist.
"""

from __future__ import annotations

from datetime import date, datetime, time
import json
from pathlib import Path
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import probatio
import pytest
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
import yaml

from custom_components.heizplan.const import (
    DOMAIN,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.engine import Rise
from custom_components.heizplan.entity import room_of_unique_id
from custom_components.heizplan.models import (
    AwaySource,
    HeizplanData,
    OverrideKind,
    Slot,
)
from custom_components.heizplan.runtime import ChangeKind, NextChange
from custom_components.heizplan.settings import (
    SETTING_BOUNDS,
    SETTING_NAMES,
    AwayMode,
    OverrideMode,
)
from custom_components.heizplan.store import HeizplanStore
from custom_components.heizplan.websocket import API_VERSION

from .conftest import (
    BAD,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    fixture,
    set_climate,
)

FIXTURES = Path(__file__).parent / "fixtures"
SERVICES_YAML = Path(__file__).parents[2] / "custom_components" / DOMAIN / "services.yaml"
BUERO = "climate.buero"

# Fields of the actions in 1.0; 1.x may add optional fields, never remove one.
ACTION_FIELDS_1_0 = {
    "set_plan": {"entity_id", "plan"},
    "delete_plan": {"entity_id"},
    "set_exception": {"entity_id", "date", "slots"},
    "set_today": {"entity_id", "temperature", "preset"},
    "set_tomorrow": {"entity_id", "temperature", "preset"},
    "set_settings": {"values"},
    "boost": {"entity_id", "minutes", "temperature", "until_next_change"},
    "reset_override": {"entity_id"},
    "export": set(),
    "import": {"data", "allow_empty", "include_settings"},
    "backup": set(),
    "set_absence": {"id", "name", "start", "end", "temperature", "temperatures"},
    "end_absence": {"id"},
    "set_order": {"entity_id"},
}
SETTINGS_1_0 = set(
    json.loads((FIXTURES / "storage_v1.6_full.json").read_text())["data"]["settings"]
)
# Settings renamed since 1.6 (old name -> current name); a rename needs a migration.
RENAMED_SETTINGS: dict[str, str] = {}
# Top-level keys of the websocket/diagnostics runtime state in 1.0 (more may come).
SNAPSHOT_KEYS_1_0 = {
    "active",
    "away",
    "holidays",
    "next_change",
    "decisions",
    "deviations",
    "orphaned",
    "windows_open",
    "thermostats_offline",
    "heat",
    "next_rise",
    "history",
    "away_source",
    "away_since",
    "away_due",
    "backup_last",
}
# Nested keys of the websocket/diagnostics runtime state in 1.0 (more may come).
HEAT_KEYS_1_0 = {  # snapshot["heat"][entity_id]
    "current_temperature",
    "target_temperature",
    "demand",
    "heating",
    "blocked_by",
    "preset_temperatures",
}
DECISION_KEYS_1_0 = {  # snapshot["decisions"][entity_id]
    "reason",
    "target",
    "actions",
    "timestamp",
    "since",
    "status",
    "until",
    "next_at",
    "next_target",
    "can_boost",
}
DEVIATION_KEYS_1_0 = {  # snapshot["deviations"][entity_id]
    "entity_id",
    "target",
    "preset_mode",
    "temperature",
    "since",
}
NEXT_RISE_KEYS_1_0 = {"at", "entity_id", "temperature", "delta"}
NEXT_CHANGE_KEYS_1_0 = {"at", "entity_id", "target"}
# Unique-ID suffixes (keys) of the entities in 1.0: ``<entry>_<key>`` and per room
# ``<entry>_<climate registry id>_<key>``. A key must not be renamed (the registry
# would orphan the entity).
HOUSE_ENTITY_KEYS_1_0 = {
    "active",
    "away",
    "next_change",
    "next_rise",
    "deviations",
    "window_open",
    "thermostats_offline",
    "heat_demand",
    "rooms_heating",
    "heat_needed",
}
ROOM_ENTITY_KEYS_1_0 = {"plan_enabled", "target", "status", "room_heat_demand"}


def _storage(name: str) -> dict[str, Any]:
    raw: dict[str, Any] = json.loads((FIXTURES / name).read_text(encoding="utf-8"))
    return raw


def assert_settings(data: HeizplanData, name: str) -> None:
    """Every setting of the fixture arrives with its value (under its current name)."""
    stored = _storage(name)["data"]["settings"]
    loaded = data.settings.to_dict()
    for key, value in stored.items():
        assert loaded[RENAMED_SETTINGS.get(key, key)] == value, key


def _export_line(name: str) -> dict[str, Any]:
    lines = (FIXTURES / name).read_text(encoding="utf-8").splitlines()
    assert len(lines) == 1  # one line of the backup file
    line: dict[str, Any] = json.loads(lines[0])
    return line


def _slots(*slots: tuple[str, float | str]) -> tuple[Slot, ...]:
    return tuple(
        Slot(time.fromisoformat(t), preset=v)
        if isinstance(v, str)
        else Slot(time.fromisoformat(t), v)
        for t, v in slots
    )


WORKDAY = _slots(("06:00", 21.0), ("22:00", "sleep"))
WEEKEND = _slots(("08:00", 21.5), ("23:00", "sleep"))
BATH = _slots(("05:30", 23.0), ("08:00", "eco"))


def assert_baseline(data: HeizplanData) -> None:
    """Content of ``*_v1.6_baseline``: a sparse 1.6 file, missing keys get their defaults."""
    assert list(data.rooms) == [WOHNZIMMER, BAD]
    living, bath = data.rooms[WOHNZIMMER], data.rooms[BAD]
    assert living.enabled
    assert living.days == (WORKDAY,) * 5 + (WEEKEND,) * 2
    assert living.exceptions == {date(2026, 12, 24): _slots(("07:00", 22.0))}
    assert not bath.enabled
    assert bath.days == (BATH,) * 7
    assert data.order == [BAD, WOHNZIMMER]
    (absence,) = data.absences
    assert (absence.id, absence.name, absence.temperature) == ("a1", "", 15.0)
    assert (absence.start, absence.end) == (
        datetime(2027, 2, 1, 8, 0),
        datetime(2027, 2, 8, 18, 0),
    )
    assert absence.temperatures == {}
    settings = data.settings
    assert settings.persons == ["person.jo"]
    assert settings.away_temperature == 16.5
    assert settings.override_mode is OverrideMode.DURATION
    assert settings.override_hours == 2.0
    assert settings.boost_minutes == 30  # not in the file: default
    assert_settings(data, "storage_v1.6_baseline.json")


def assert_full(data: HeizplanData, *, state: bool = True) -> None:
    """Content of ``*_v1.6_full``: every key of schema 1.6 set."""
    assert list(data.rooms) == [WOHNZIMMER, BAD, BUERO]
    assert data.rooms[WOHNZIMMER].exceptions == {
        date(2026, 12, 24): _slots(("07:00", 22.0)),
        date(2026, 12, 31): (),
    }
    assert data.rooms[BAD].days == (BATH,) * 7
    assert not data.rooms[BUERO].enabled
    assert data.rooms[BUERO].days == ((),) * 7
    assert data.order == [WOHNZIMMER, BAD, BUERO]
    assert [(a.id, a.name, a.temperature, a.temperatures) for a in data.absences] == [
        ("a1", "Skiurlaub", 15.0, {BAD: 18.0}),
        ("a2", "", 16.0, {}),
    ]
    settings = data.settings
    assert settings.away_mode is AwayMode.TEMPERATURE
    assert (settings.preheat, settings.preheat_km) == (True, 8.0)
    assert settings.notify_entities == ["notify.jo"]
    assert (settings.holidays, settings.holiday_calendar, settings.holiday_weekday) == (
        True,
        "calendar.feiertage",
        5,
    )
    assert (settings.backup, settings.backup_target) == (True, "notify.heizplan_sicherung")
    assert_settings(data, "storage_v1.6_full.json")
    if not state:
        return
    assert (data.active, data.away, data.away_source) == (True, True, AwaySource.PRESENCE)
    assert data.away_since == datetime.fromisoformat("2026-12-10T03:00:00+00:00")
    manual, boost = data.overrides[WOHNZIMMER], data.overrides[BAD]
    assert (manual.kind, manual.until) == (OverrideKind.MANUAL, None)
    assert (boost.kind, boost.temperature) == (OverrideKind.BOOST, 25.0)
    assert boost.until == datetime.fromisoformat("2026-12-10T07:00:00+00:00")


# ---------------------------------------------------------------------------
# storage
# ---------------------------------------------------------------------------


@pytest.mark.parametrize(
    ("name", "check"),
    [("storage_v1.6_baseline.json", assert_baseline), ("storage_v1.6_full.json", assert_full)],
)
async def test_frozen_storage_loads(
    hass: HomeAssistant, hass_storage: dict[str, Any], name: str, check: Any
) -> None:
    hass_storage[STORAGE_KEY] = _storage(name)
    check(await HeizplanStore(hass).async_load_data())


async def test_frozen_storage_sets_up_the_integration(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Heizplan starts from a frozen file and writes it back in the current schema."""
    for entity_id in (WOHNZIMMER, BAD, BUERO):
        set_climate(hass, entity_id)
    entry = await setup_heizplan()  # writes the default storage, replaced below
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass_storage[STORAGE_KEY] = _storage("storage_v1.6_full.json")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert_full(entry.runtime_data.data)

    await entry.runtime_data.async_save()
    written = hass_storage[STORAGE_KEY]
    assert (written["version"], written["minor_version"]) == (
        STORAGE_VERSION,
        STORAGE_MINOR_VERSION,
    )
    assert_full(HeizplanData.from_dict(written["data"]))


def test_current_schema_has_a_frozen_fixture() -> None:
    """A schema change needs new frozen fixtures; the newest one is what the code writes."""
    version = f"v{STORAGE_VERSION}.{STORAGE_MINOR_VERSION}"
    storage = FIXTURES / f"storage_{version}_full.json"
    export = FIXTURES / f"export_{version}_full.jsonl"
    assert storage.exists(), f"add the frozen fixture {storage.name}"
    assert export.exists(), f"add the frozen fixture {export.name}"
    raw = _storage(storage.name)
    assert (raw["version"], raw["minor_version"]) == (STORAGE_VERSION, STORAGE_MINOR_VERSION)
    # every key of the current schema is in it (and written back the same)
    assert HeizplanData.from_dict(raw["data"]).to_dict() == raw["data"]
    assert _export_line(export.name)["data"] == raw["data"]


# ---------------------------------------------------------------------------
# export lines (import action)
# ---------------------------------------------------------------------------


async def test_frozen_backup_line_imports(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A backup line (no runtime state): the live switches and away state stay."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan(active=False)
    line = _export_line("export_v1.6_baseline.jsonl")
    assert "active" not in line["data"]

    await hass.services.async_call(DOMAIN, "import", {"data": line}, blocking=True)
    data = entry.runtime_data.data
    assert_baseline(data)
    assert (data.active, data.away) == (False, False)


async def test_frozen_export_imports(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A full export carries its runtime state."""
    for entity_id in (WOHNZIMMER, BAD, BUERO):
        set_climate(hass, entity_id)
    entry = await setup_heizplan()

    await hass.services.async_call(
        DOMAIN, "import", {"data": _export_line("export_v1.6_full.jsonl")}, blocking=True
    )
    assert_full(entry.runtime_data.data)


async def test_frozen_export_imports_without_settings(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan(settings={"boost_minutes": 15})
    await hass.services.async_call(
        DOMAIN,
        "import",
        {"data": _export_line("export_v1.6_full.jsonl"), "include_settings": False},
        blocking=True,
    )
    data = entry.runtime_data.data
    assert list(data.rooms) == [WOHNZIMMER, BAD, BUERO]
    assert data.settings.boost_minutes == 15


# ---------------------------------------------------------------------------
# websocket and actions
# ---------------------------------------------------------------------------


def test_websocket_api_version_is_1() -> None:
    assert API_VERSION == 1


async def test_old_subscribe_still_gets_the_full_state(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """A 1.0 card subscribes without ``partial``: every event, also HEAT, carries ``state``."""
    entry = await setup_heizplan()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/subscribe"})
    assert (await client.receive_json())["success"]
    first = (await client.receive_json())["event"]
    entry.runtime_data.notify(ChangeKind.HEAT)
    heat = (await client.receive_json())["event"]
    for event in (first, heat):
        assert set(event) == {"kinds", "entity_ids", "state"}
        assert event["state"]["api_version"] == API_VERSION
    assert heat["kinds"] == ["heat"]


def test_action_fields_are_stable() -> None:
    """No action or field of 1.0 disappears (new optional ones may come)."""
    services = yaml.safe_load(SERVICES_YAML.read_text(encoding="utf-8"))
    for action, fields in ACTION_FIELDS_1_0.items():
        assert action in services, action
        assert fields <= set((services[action] or {}).get("fields", {})), action


async def test_new_action_fields_are_optional(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A field added to an action of 1.0 must not be required (old calls keep working)."""
    await setup_heizplan()
    services = yaml.safe_load(SERVICES_YAML.read_text(encoding="utf-8"))
    registered = hass.services.async_services_for_domain(DOMAIN)
    for action, fields in ACTION_FIELDS_1_0.items():
        described = (services[action] or {}).get("fields", {})
        for name, field in described.items():
            if name not in fields:
                assert not field.get("required"), f"{action}.{name}"
        schema = registered[action].schema
        assert schema is not None
        required = {str(k) for k in schema.schema if isinstance(k, probatio.Required)}
        assert required <= fields, action


async def test_snapshot_keys_are_stable(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The runtime state the card and diagnostics read keeps every key of 1.0."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan()
    assert set(entry.runtime_data.snapshot().as_dict()) >= SNAPSHOT_KEYS_1_0


async def test_nested_snapshot_keys_are_stable(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Heat entry and decision of a room keep every key of 1.0."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan()
    state = entry.runtime_data.snapshot().as_dict()
    assert set(state["heat"][WOHNZIMMER]) >= HEAT_KEYS_1_0
    assert set(state["decisions"][WOHNZIMMER]) >= DECISION_KEYS_1_0


async def test_deviation_keys_are_stable(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """An entry of ``deviations`` (and of the sensor's ``rooms``) keeps every key of 1.0."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")  # new target; thermostat stays
    await advance(hass, frozen, "2026-12-10T06:03:00+01:00")  # grace period over
    state = entry.runtime_data.snapshot().as_dict()
    assert list(state["deviations"]) == [WOHNZIMMER]
    assert set(state["deviations"][WOHNZIMMER]) >= DEVIATION_KEYS_1_0


def test_next_change_and_next_rise_keys_are_stable() -> None:
    """The (not always present) next switching point and next rise keep their keys."""
    at = datetime(2026, 12, 10, 6, 0)
    assert set(NextChange(at=at, entity_id=WOHNZIMMER, target=None).as_dict()) >= (
        NEXT_CHANGE_KEYS_1_0
    )
    assert set(Rise(at, WOHNZIMMER, 21.0, 4.0).as_dict()) >= NEXT_RISE_KEYS_1_0


async def test_entity_keys_are_stable(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """House-wide and per-room entities keep the unique-ID keys of 1.0."""
    entry = (await fixture(hass, setup_heizplan)).entry  # thermostat in the registry
    house: set[str] = set()
    room: set[str] = set()
    for registered in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id):
        rest = registered.unique_id.removeprefix(f"{entry.entry_id}_")
        if room_of_unique_id(entry.entry_id, registered.unique_id) is None:
            house.add(rest)
        else:
            room.add(rest.partition("_")[2])
    assert house >= HOUSE_ENTITY_KEYS_1_0
    assert room >= ROOM_ENTITY_KEYS_1_0


def test_setting_names_are_stable() -> None:
    """``set_settings`` takes the setting names of 1.0 (a flat object)."""
    assert set(SETTING_NAMES) >= SETTINGS_1_0


# ranges of the numeric settings in 1.0 (min, max): 1.x may only widen them
SETTING_BOUNDS_1_0 = {
    "away_delay_minutes": (0, 240),
    "away_temperature": (5.0, 22.0),
    "override_hours": (0.5, 48.0),
    "preheat_km": (0.5, 50.0),
    "window_minutes": (1, 120),
    "window_snooze_minutes": (5, 120),
    "window_outdoor_max": (-20.0, 30.0),
    "outage_minutes": (15, 1440),
    "holiday_weekday": (0, 6),
    "boost_minutes": (5, 180),
    "boost_temperature": (15.0, 30.0),
}


@pytest.mark.parametrize(("name", "bounds"), SETTING_BOUNDS_1_0.items())
def test_setting_ranges_only_get_wider(name: str, bounds: tuple[float, float]) -> None:
    """A stored value valid in 1.0 is still valid (never clamped on load)."""
    low, high = bounds
    assert SETTING_BOUNDS[name].min <= low, f"{name}: min rose"
    assert SETTING_BOUNDS[name].max >= high, f"{name}: max fell"
