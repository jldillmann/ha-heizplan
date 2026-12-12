"""Tests for the actions of the Heizplan integration."""

from __future__ import annotations

from datetime import date
import json
from typing import Any
from unittest.mock import patch

from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.setup import async_setup_component
import probatio
import pytest
from pytest_homeassistant_custom_component.common import MockUser, async_mock_service

from custom_components.heizplan.const import (
    DOMAIN,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
    Mode,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.legacy_backup import to_legacy_backup
from custom_components.heizplan.models import HeizplanData, OverrideKind
from custom_components.heizplan.transfer import export_payload

from .conftest import (
    BAD,
    DEFAULT_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    room,
    set_climate,
)


async def call(
    hass: HomeAssistant, service: str, data: dict[str, Any] | None = None, **kwargs: Any
) -> Any:
    return await hass.services.async_call(DOMAIN, service, data or {}, blocking=True, **kwargs)


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def exported_data(coordinator: HeizplanCoordinator) -> dict[str, Any]:
    """The data as exported (without the runtime state of presence detection)."""
    content: dict[str, Any] = export_payload(coordinator.data)["data"]
    return content


async def test_not_loaded(hass: HomeAssistant) -> None:
    """Actions exist without a loaded entry but fail with a translated error."""
    assert await async_setup_component(hass, DOMAIN, {})
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "export", return_response=True)
    assert err.value.translation_key == "not_loaded"


async def test_set_and_delete_plan(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    hass_storage: dict[str, Any],
) -> None:
    """set_plan stores the plan, adds it to the order and sets the room at once."""
    set_climate(hass, BAD, temperature=18.0)
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    plan = room({"t": "04:00", "temp": 22.5})

    await call(hass, "set_plan", {"entity_id": BAD, "plan": plan})
    assert coordinator.data.rooms[BAD].to_dict() == plan
    assert coordinator.data.order == [BAD]
    assert climate_calls.all() == [(BAD, "temp", 22.5)]

    # the new room is watched for manual changes
    set_climate(hass, BAD, temperature=25.0)
    await hass.async_block_till_done()
    assert BAD in coordinator.data.overrides

    await call(hass, "delete_plan", {"entity_id": BAD})
    assert BAD not in coordinator.data.rooms
    assert BAD not in coordinator.data.overrides
    assert coordinator.data.order == []
    await coordinator.async_save()
    assert BAD not in hass_storage["heizplan"]["data"]["rooms"]


@pytest.mark.parametrize(
    "plan",
    [
        pytest.param({}, id="days_missing"),
        pytest.param({"days": []}, id="days_empty"),
        pytest.param({"days": "mo-fr"}, id="days_not_a_list"),
        pytest.param({"days": [[{"t": "kaputt", "temp": 20}]] * 7}, id="bad_time"),
        pytest.param({"days": [[{"t": "06:00"}]] * 7}, id="no_target"),
        pytest.param({"days": [[{"t": "06:00", "temp": 35}]] * 7}, id="too_hot"),
        pytest.param({"days": [[]] * 7, "exceptions": {"morgen": []}}, id="bad_date"),
    ],
)
async def test_set_plan_invalid(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    plan: dict[str, Any],
) -> None:
    """Invalid plans are rejected with a translated error."""
    await setup_heizplan({})
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "set_plan", {"entity_id": WOHNZIMMER, "plan": plan})
    assert err.value.translation_key == "invalid_plan"


@pytest.mark.parametrize(
    ("service", "data"),
    [
        ("delete_plan", {}),
        ("set_exception", {"date": "2026-12-24"}),
        ("boost", {}),
        ("reset_override", {}),
    ],
)
async def test_room_without_plan(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    service: str,
    data: dict[str, Any],
) -> None:
    """Room actions need a plan."""
    await setup_heizplan()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, service, {"entity_id": BAD, **data})
    assert err.value.translation_key == "no_plan"
    assert err.value.translation_placeholders == {"entity_id": BAD}


async def test_set_exception(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """An exception for today applies at once; without slots it is removed again."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    plan = coordinator_of(entry).data.rooms

    await call(
        hass,
        "set_exception",
        {"entity_id": WOHNZIMMER, "date": "2026-12-10", "slots": [{"t": "04:30", "temp": 19}]},
    )
    assert [s.to_dict() for s in plan[WOHNZIMMER].exceptions[date(2026, 12, 10)]] == [
        {"t": "04:30", "temp": 19.0}
    ]
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 19.0)]

    await call(hass, "set_exception", {"entity_id": WOHNZIMMER, "date": "2026-12-10"})
    assert plan[WOHNZIMMER].exceptions == {}

    with pytest.raises(ServiceValidationError) as err:
        await call(
            hass,
            "set_exception",
            {"entity_id": WOHNZIMMER, "date": "2026-12-11", "slots": [{"t": "x", "temp": 1}]},
        )
    assert err.value.translation_key == "invalid_slots"


async def test_set_settings(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Settings are merged, converted and re-evaluate all rooms."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(away=True, settings={"away_mode": "away"})
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "away")]
    climate_calls.clear()
    set_climate(hass, WOHNZIMMER, preset_mode="away")
    await hass.async_block_till_done()
    coordinator = coordinator_of(entry)
    coordinator.data.overrides.clear()  # that change was "manual"

    await call(
        hass,
        "set_settings",
        {"values": {"away_mode": "temperature", "away_temperature": 16, "persons": ["person.a"]}},
    )
    settings = coordinator.data.settings
    assert settings.away_temperature == 16.0
    assert isinstance(settings.away_temperature, float)
    assert settings.persons == ["person.a"]
    assert settings.override_hours == 3.0  # untouched
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 16.0)]


@pytest.mark.parametrize(
    ("values", "key"),
    [
        ({"unknown": 1}, "unknown_setting"),
        ({"preheat": "yes"}, "invalid_setting"),
        ({"preheat": "on"}, "invalid_setting"),
        ({"preheat": 1}, "invalid_setting"),
        ({"away_delay_minutes": "25"}, "invalid_setting"),
        ({"away_temperature": "17.5"}, "invalid_setting"),
        ({"away_delay_minutes": 1.5}, "invalid_setting"),
        ({"away_delay_minutes": True}, "invalid_setting"),
        ({"away_temperature": "warm"}, "invalid_setting"),
        ({"notify_action": 5}, "invalid_setting"),
        ({"notify_action": "notify.familie"}, "invalid_setting"),
        ({"notify_entities": ["light.flur"]}, "invalid_setting"),
        ({"notify_target": "notify.jo"}, "unknown_setting"),
        ({"persons": "person.a"}, "invalid_setting"),
        ({"away_mode": "beach"}, "invalid_setting"),
        ({"holiday_weekday": 7}, "invalid_setting"),
        ({"holiday_weekday": -1}, "invalid_setting"),
        ({"boost_minutes": -5}, "invalid_setting"),
        ({"preheat_km": 0}, "invalid_setting"),
        ({"away_temperature": 31}, "invalid_setting"),
    ],
)
async def test_set_settings_invalid(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    values: dict[str, Any],
    key: str,
) -> None:
    """Unknown keys and wrong types are rejected; nothing is changed."""
    entry = await setup_heizplan()
    before = coordinator_of(entry).data.settings.to_dict()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "set_settings", {"values": values})
    assert err.value.translation_key == key
    assert coordinator_of(entry).data.settings.to_dict() == before


async def test_set_settings_accepts_whole_numbers_for_integers(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """2.0 is a valid integer setting (JSON from the card)."""
    entry = await setup_heizplan()
    await call(hass, "set_settings", {"values": {"boost_minutes": 45.0, "holiday_weekday": 5}})
    assert coordinator_of(entry).data.settings.boost_minutes == 45


async def test_boost_with_temperature(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Boost stores a boost override and sets the temperature; manual changes are ignored."""
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)

    response = await call(
        hass,
        "boost",
        {"entity_id": WOHNZIMMER, "minutes": 20, "temperature": 23.5},
        return_response=True,
    )
    assert response == {"until": "2026-12-10T04:20:00+00:00"}
    override = coordinator.data.overrides[WOHNZIMMER]
    assert override.kind is OverrideKind.BOOST
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 23.5)]

    # a change during the boost does not replace it
    set_climate(hass, WOHNZIMMER, temperature=25.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides[WOHNZIMMER].kind is OverrideKind.BOOST


async def test_boost_preset_and_default_duration(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Without temperature the thermostat's boost preset is used, for boost_minutes."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    await call(hass, "boost", {"entity_id": WOHNZIMMER})
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "boost")]
    until = coordinator_of(entry).data.overrides[WOHNZIMMER].until
    assert until is not None
    assert until.isoformat() == "2026-12-10T04:30:00+00:00"


async def test_boost_rejected_in_observe_mode(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Observe mode refuses a boost: nothing is set, nothing is stored."""
    set_climate(hass, WOHNZIMMER, preset_modes=["none"])
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    coordinator = coordinator_of(entry)
    stored = dict(hass_storage["heizplan"]["data"])
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "boost", {"entity_id": WOHNZIMMER})
    assert err.value.translation_key == "boost_observe_mode"
    assert climate_calls.all() == []
    assert coordinator.data.overrides == {}
    await coordinator.async_save()
    assert hass_storage["heizplan"]["data"]["overrides"] == stored.get("overrides", {})


async def test_switch_from_observe_to_control_leaves_no_stale_override(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """After a refused boost in observe mode, control mode sets the plan's target."""
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    with pytest.raises(ServiceValidationError):
        await call(hass, "boost", {"entity_id": WOHNZIMMER})

    hass.config_entries.async_update_entry(entry, options={"mode": Mode.CONTROL.value})
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    coordinator = coordinator_of(entry)
    assert coordinator.data.overrides == {}
    assert coordinator.decisions[WOHNZIMMER].reason == "schedule"
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]


async def test_boost_falls_back_to_boost_temperature(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Without boost preset the configured boost temperature is set."""
    set_climate(hass, WOHNZIMMER, preset_modes=["none"], temperature=20.0)
    await setup_heizplan(settings={"boost_temperature": 25.0})
    climate_calls.clear()
    await call(hass, "boost", {"entity_id": WOHNZIMMER})
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 25.0)]


async def test_reset_override(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """reset_override ends one or all overrides and sets the plan again."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    set_climate(hass, BAD, preset_mode="eco")
    await hass.async_block_till_done()
    assert set(coordinator.data.overrides) == {WOHNZIMMER, BAD}

    response = await call(hass, "reset_override", {"entity_id": WOHNZIMMER}, return_response=True)
    assert response == {"entity_ids": [WOHNZIMMER]}
    assert set(coordinator.data.overrides) == {BAD}
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]

    response = await call(hass, "reset_override", return_response=True)
    assert response == {"entity_ids": [BAD]}
    assert coordinator.data.overrides == {}


async def test_export_import_round_trip(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    stored_data: dict[str, Any],
) -> None:
    """export returns the data with its schema version; import replaces everything with it."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(**{k: v for k, v in stored_data.items() if k != "rooms"})
    exported = await call(hass, "export", return_response=True)
    assert exported == {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "data": exported_data(coordinator_of(entry)),
    }

    other = HeizplanData.from_dict({"rooms": {BAD: room({"t": "06:00", "temp": 19.0})}})
    other.away = True
    response = await call(hass, "import", {"data": other.to_dict()}, return_response=True)
    assert response == {"rooms": 1, "warnings": [], "previous": exported}
    coordinator = coordinator_of(entry)
    assert list(coordinator.data.rooms) == [BAD]
    assert coordinator.data.away is True
    # the thermostat of the imported plan does not exist
    assert coordinator.registry.orphaned == {BAD}

    await call(hass, "import", {"data": exported})
    assert exported_data(coordinator) == exported["data"]
    assert coordinator.registry.orphaned == set()


async def test_export_legacy_format(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The package's backup format can be exported (and imported again)."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    exported = await call(hass, "export", {"format": "legacy"}, return_response=True)
    assert exported is not None
    assert exported["heizplan_backup"] == 5
    assert list(exported["plans"]) == [WOHNZIMMER]

    before = coordinator.data.to_dict()
    await call(hass, "import", {"data": exported})
    assert coordinator.data.to_dict() == before


async def test_import_migrates_older_exports(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """An export of an older schema runs through the store migration."""
    entry = await setup_heizplan()
    old = {
        "version": 1,
        "minor_version": 1,  # before active/away (1.2) and without backup_last (1.3)
        "data": {"rooms": {BAD: DEFAULT_PLAN}, "settings": {"backup_last": "gestern"}},
    }
    await call(hass, "import", {"data": old})
    data = coordinator_of(entry).data
    assert list(data.rooms) == [BAD]
    assert (data.active, data.away) == (True, False)

    # exports from before the schema version (bare data) are still accepted
    await call(hass, "import", {"data": {"rooms": {WOHNZIMMER: DEFAULT_PLAN}, "away": True}})
    data = coordinator_of(entry).data
    assert list(data.rooms) == [WOHNZIMMER]
    assert data.away is True


@pytest.mark.parametrize(
    ("data", "key"),
    [
        pytest.param(
            {"version": STORAGE_VERSION + 1, "minor_version": 0, "data": {"rooms": {}}},
            "import_newer_version",
            id="newer",
        ),
        pytest.param({"version": 1, "minor_version": 3, "data": []}, "import_no_rooms", id="list"),
        pytest.param({"version": 1, "data": {"room": {}}}, "import_no_rooms", id="typo"),
        pytest.param({"version": "eins", "data": {"rooms": {}}}, "invalid_import", id="bad"),
    ],
)
async def test_import_versioned_rejected(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
    key: str,
) -> None:
    """Newer or broken exports are rejected; nothing is replaced."""
    entry = await setup_heizplan()
    before = coordinator_of(entry).data.to_dict()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "import", {"data": data})
    assert err.value.translation_key == key
    assert coordinator_of(entry).data.to_dict() == before


async def test_import_backup_file_text(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The text of the package's backup file is read; the newest backup wins."""
    entry = await setup_heizplan()
    old = to_legacy_backup(HeizplanData.from_dict({"rooms": {BAD: DEFAULT_PLAN}}))
    new = to_legacy_backup(HeizplanData.from_dict({"rooms": {WOHNZIMMER: DEFAULT_PLAN}}))
    text = (
        "Home Assistant notifications (Log started: 2026-12-01T03:00:00+00:00)\n"
        + "-" * 80
        + f"\n2026-12-08T03:17:00+00:00 {json.dumps(old)}\n"
        + f"2026-12-09T03:17:00+00:00 {json.dumps(new)}\n"
    )
    response = await call(hass, "import", {"text": text}, return_response=True)
    assert response is not None
    assert response["rooms"] == 1
    assert list(coordinator_of(entry).data.rooms) == [WOHNZIMMER]

    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "import", {"text": "keine Sicherung"})
    assert err.value.translation_key == "invalid_import"


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({}, id="nothing"),
        pytest.param({"data": {"rooms": {}}, "text": "{}"}, id="both"),
    ],
)
async def test_import_needs_data_or_text(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
) -> None:
    await setup_heizplan()
    with pytest.raises(probatio.Invalid):
        await call(hass, "import", data)


async def test_import_legacy_backup(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A backup of the YAML package is converted; switches and overrides are kept."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(active=True, away=False)
    coordinator = coordinator_of(entry)
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    await hass.async_block_till_done()
    assert WOHNZIMMER in coordinator.data.overrides

    backup = to_legacy_backup(
        HeizplanData.from_dict({"rooms": {WOHNZIMMER: room({"t": "05:30", "temp": 20.0})}})
    )
    backup["plans"]["climate.kaputt"] = {"days": []}
    previous = exported_data(coordinator)
    response = await call(hass, "import", {"data": backup}, return_response=True)
    assert response is not None
    assert response["warnings"] == ["climate.kaputt: plan needs 7 days, skipped"]
    assert response["previous"]["data"] == previous
    assert WOHNZIMMER in coordinator.data.overrides
    assert coordinator.data.active is True
    assert coordinator.data.rooms[WOHNZIMMER].days[0][0].temperature == 20.0


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({"heizplan_backup": 5, "plans": []}, id="legacy_without_plans"),
        pytest.param({"rooms": {WOHNZIMMER: {"days": [[{"t": "x"}]] * 7}}}, id="bad_slot"),
        pytest.param(
            {"rooms": {}, "overrides": {WOHNZIMMER: {"since": "2026-12-10T05:00"}}},
            id="naive_override",
        ),
    ],
)
async def test_import_invalid(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
) -> None:
    """Invalid import data is rejected and nothing is replaced."""
    entry = await setup_heizplan()
    before = coordinator_of(entry).data.to_dict()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "import", {"data": data})
    assert err.value.translation_key == "invalid_import"
    assert coordinator_of(entry).data.to_dict() == before


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({}, id="empty"),
        pytest.param({"room": {WOHNZIMMER: DEFAULT_PLAN}}, id="typo"),
        pytest.param({"heizplan_backup": 5, "einstellungen": {}}, id="legacy_without_plans"),
    ],
)
async def test_import_without_rooms_is_rejected(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
) -> None:
    """Data without rooms (or plans) never wipes the plans."""
    entry = await setup_heizplan()
    before = coordinator_of(entry).data.to_dict()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "import", {"data": data})
    assert err.value.translation_key == "import_no_rooms"
    assert coordinator_of(entry).data.to_dict() == before


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({"rooms": {}}, id="new_format"),
        pytest.param({"heizplan_backup": 5, "plans": {}}, id="legacy"),
    ],
)
async def test_import_empty_needs_allow_empty(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
) -> None:
    """Importing no rooms at all needs allow_empty; the response holds the old data."""
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    before = exported_data(coordinator)
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "import", {"data": data})
    assert err.value.translation_key == "import_empty"
    assert exported_data(coordinator) == before

    response = await call(hass, "import", {"data": data, "allow_empty": True}, return_response=True)
    assert response["rooms"] == 0
    assert response["previous"]["data"] == before
    assert coordinator.data.rooms == {}


@pytest.mark.parametrize(
    ("service", "data"),
    [
        ("import", {"data": {"rooms": {}}, "allow_empty": True}),
        ("set_settings", {"values": {"boost_minutes": 10}}),
        ("delete_plan", {"entity_id": WOHNZIMMER}),
        ("backup", {}),
    ],
)
async def test_admin_actions(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    hass_read_only_user: MockUser,
    hass_admin_user: MockUser,
    service: str,
    data: dict[str, Any],
) -> None:
    """Import, backup, settings and deleting a plan need an administrator."""
    hass.states.async_set("notify.sicherung", "unknown")
    sent = async_mock_service(hass, "notify", "send_message")
    entry = await setup_heizplan(settings={"backup_target": "notify.sicherung"})
    before = coordinator_of(entry).data.to_dict()
    with pytest.raises(Unauthorized):
        await call(hass, service, data, context=Context(user_id=hass_read_only_user.id))
    assert coordinator_of(entry).data.to_dict() == before
    assert sent == []

    await call(hass, service, data, context=Context(user_id=hass_admin_user.id))
    # a backup writes the file instead of changing the data
    assert coordinator_of(entry).data.to_dict() != before or len(sent) == 1


async def test_import_response_for_admin(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    hass_admin_user: MockUser,
) -> None:
    """The admin-only import still returns its response."""
    entry = await setup_heizplan()
    before = exported_data(coordinator_of(entry))
    response = await call(
        hass,
        "import",
        {"data": {"rooms": {BAD: DEFAULT_PLAN}}},
        context=Context(user_id=hass_admin_user.id),
        return_response=True,
    )
    assert response is not None
    assert response["previous"]["data"] == before


async def test_reset_override_without_override_does_not_save(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Nothing to reset: nothing is written."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    with patch.object(coordinator.store, "async_delay_save") as save:
        response = await call(hass, "reset_override", return_response=True)
        await call(hass, "reset_override", {"entity_id": WOHNZIMMER})
    assert response == {"entity_ids": []}
    save.assert_not_called()


async def test_set_order(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    hass_read_only_user: MockUser,
) -> None:
    """The order is stored without duplicates; an empty list is alphabetical; no admin needed."""
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    kinds: list[Any] = []
    coordinator.async_add_listener(kinds.append)
    context = Context(user_id=hass_read_only_user.id)
    set_climate(hass, BAD)  # a thermostat without plan, but existing
    await call(
        hass,
        "set_order",
        {"entity_id": [BAD, "climate.gibts_nicht", WOHNZIMMER, BAD]},
        context=context,
    )
    assert coordinator.data.order == [BAD, WOHNZIMMER]
    assert kinds
    await call(hass, "set_order", {"entity_id": []})
    assert coordinator.data.order == []
    with pytest.raises(probatio.Invalid):
        await call(hass, "set_order", {"entity_id": ["light.x"]})


async def test_import_without_settings(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """include_settings=false restores plans but keeps the current settings."""
    entry = await setup_heizplan(settings={"boost_minutes": 45})
    other = HeizplanData.from_dict(
        {"rooms": {BAD: room({"t": "06:00", "temp": 19.0})}, "settings": {"boost_minutes": 10}}
    )
    await call(hass, "import", {"data": other.to_dict(), "include_settings": False})
    coordinator = coordinator_of(entry)
    assert list(coordinator.data.rooms) == [BAD]
    assert coordinator.data.settings.boost_minutes == 45
    await call(hass, "import", {"data": other.to_dict()})
    assert coordinator.data.settings.boost_minutes == 10
