"""Tests for the options flow (Konfigurieren): it edits the settings in the store."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers.selector import SelectSelector
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.options_flow import (
    ERROR_KEYS,
    SECTIONS,
    build_schema,
    flatten,
    notify_action_options,
)
from custom_components.heizplan.runtime import ChangeKind
from custom_components.heizplan.settings import SETTING_BOUNDS, SETTING_NAMES, Settings

from .conftest import ClimateCalls, SetupHeizplan

COMPONENT = Path(__file__).parents[2] / "custom_components" / "heizplan"


def _coordinator(entry: MockConfigEntry) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def _form_values(result: Any) -> dict[str, dict[str, Any]]:
    """Defaults and suggested values per section of a shown form."""
    values: dict[str, dict[str, Any]] = {}
    for key, sec in result["data_schema"].schema.items():
        values[str(key)] = {}
        for field in sec.schema.schema:
            suggested = (field.description or {}).get("suggested_value")
            default = field.default() if callable(field.default) else None
            values[str(key)][str(field)] = suggested if suggested is not None else default
    return values


def _submit(**changes: Any) -> dict[str, dict[str, Any]]:
    """A full submission of the default settings with ``changes`` (flat) applied."""
    current = {**Settings().to_dict(), **changes}
    # like the frontend: empty entity fields are not sent
    return {
        key: {
            n: str(current[n]) if n == "holiday_weekday" else current[n]
            for n in names
            if current[n] not in ("", [])
        }
        for key, names in SECTIONS.items()
    }


async def _open(hass: HomeAssistant, entry: MockConfigEntry) -> Any:
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    return result


def test_sections_cover_every_setting_once() -> None:
    names = [n for group in SECTIONS.values() for n in group]
    assert sorted(names) == sorted(SETTING_NAMES)
    assert set(SETTING_BOUNDS) <= set(names)


def test_error_keys_and_labels_are_translated() -> None:
    strings = json.loads((COMPONENT / "strings.json").read_text(encoding="utf-8"))
    options = strings["options"]
    assert set(options["error"]) == set(ERROR_KEYS) | {"invalid_value"}
    sections = options["step"]["init"]["sections"]
    assert set(sections) == set(SECTIONS)
    for key, names in SECTIONS.items():
        assert set(sections[key]["data"]) == set(names), key
        assert set(sections[key]["data_description"]) <= set(names), key
    # "adapter", "curve_reference" belongs to the subentry flow of the heat source
    choices = {"adapter", "curve_reference", "away_mode", "override_mode", "weekday"}
    assert set(strings["selector"]) == choices


def test_flatten_empty_entities() -> None:
    flat = flatten({"presence": {"persons": None}, "preheat": {"preheat": True}})
    assert flat["persons"] == []
    assert flat["preheat_sensor"] == ""
    assert flat["notify_action"] == ""
    assert flat["preheat"] is True


async def test_form_shows_current_values(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan(
        settings={
            "boost_minutes": 45,
            "away_mode": "eco",
            "holiday_weekday": 5,
            "persons": ["person.anna"],
            "backup_target": "notify.sicherung",
        }
    )
    result = await _open(hass, entry)
    assert result["step_id"] == "init"
    values = _form_values(result)
    assert list(values) == list(SECTIONS)
    assert values["boost"]["boost_minutes"] == 45
    assert values["presence"]["away_mode"] == "eco"
    assert values["presence"]["persons"] == ["person.anna"]
    assert values["holidays"]["holiday_weekday"] == "5"
    assert values["backup"]["backup_target"] == "notify.sicherung"
    assert values["presence"]["away_delay_minutes"] == 20
    collapsed = [s.options["collapsed"] for s in result["data_schema"].schema.values()]
    assert collapsed == [False] + [True] * (len(SECTIONS) - 1)


async def test_submit_changes_the_store_and_notifies(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan()
    coordinator = _coordinator(entry)
    seen: list[ChangeKind] = []
    coordinator.async_add_room_listener(lambda kind, _ids: seen.append(kind), ChangeKind.SETTINGS)

    result = await _open(hass, entry)
    submission = _submit(
        boost_minutes=60, away_mode="temperature", holiday_weekday=5, away_delay_minutes=30
    )
    result = await hass.config_entries.options.async_configure(result["flow_id"], submission)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    settings = coordinator.data.settings
    assert settings.boost_minutes == 60
    assert isinstance(settings.boost_minutes, int)
    assert settings.away_delay_minutes == 30
    assert settings.away_mode == "temperature"
    assert settings.holiday_weekday == 5
    assert any(kind & ChangeKind.SETTINGS for kind in seen)


async def test_change_made_elsewhere_while_the_form_is_open_survives(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The form still shows the old value of a setting the card changed meanwhile: a
    submit applies only what the user changed in the form, never the stale value."""
    entry = await setup_heizplan()
    coordinator = _coordinator(entry)
    result = await _open(hass, entry)
    await hass.services.async_call(
        "heizplan", "set_settings", {"values": {"away_temperature": 16.0}}, blocking=True
    )
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], _submit(boost_minutes=60)
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    settings = coordinator.data.settings
    assert settings.boost_minutes == 60
    assert settings.away_temperature == 16.0


async def test_options_stay_empty_and_entry_is_not_reloaded(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan()
    coordinator = _coordinator(entry)
    result = await _open(hass, entry)
    with patch.object(hass.config_entries, "async_reload") as reload:
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], _submit(boost_minutes=60)
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    reload.assert_not_called()
    assert entry.options == {}
    assert entry.runtime_data is coordinator
    assert coordinator.data.settings.boost_minutes == 60


async def test_invalid_value_is_a_form_error(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan()
    result = await _open(hass, entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], _submit(notify_action="notify.send_message")
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_setting"}
    assert _coordinator(entry).data.settings.notify_action == ""
    # the form keeps what was entered
    assert _form_values(result)["notifications"]["notify_action"] == "notify.send_message"


async def test_invalid_preheat_sensor_is_a_form_error(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    hass.states.async_set("sensor.wohnzimmer_temperatur", "21", {"unit_of_measurement": "°C"})
    entry = await setup_heizplan()
    result = await _open(hass, entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], _submit(preheat_sensor="sensor.wohnzimmer_temperatur")
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_preheat_sensor"}
    assert result["description_placeholders"]["entity_id"] == "sensor.wohnzimmer_temperatur"
    assert _coordinator(entry).data.settings.preheat_sensor == ""


async def test_empty_optional_entities_are_stored_empty(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan(
        settings={
            "outdoor_sensor": "weather.home",
            "holiday_calendar": "calendar.feiertage",
            "persons": ["person.anna"],
            "notify_entities": ["notify.telefon"],
        }
    )
    result = await _open(hass, entry)
    # cleared fields are missing from the submission
    submission = {key: {} for key in SECTIONS}
    submission["boost"] = {"boost_minutes": 30, "boost_temperature": 24.0}
    result = await hass.config_entries.options.async_configure(result["flow_id"], submission)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    settings = _coordinator(entry).data.settings
    assert settings.outdoor_sensor == ""
    assert settings.holiday_calendar == ""
    assert settings.persons == []
    assert settings.notify_entities == []


async def test_unchanged_submit_does_not_touch_the_settings(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan()
    coordinator = _coordinator(entry)
    result = await _open(hass, entry)
    with patch.object(coordinator, "async_set_settings") as apply:
        result = await hass.config_entries.options.async_configure(result["flow_id"], _submit())
    assert result["type"] is FlowResultType.CREATE_ENTRY
    apply.assert_not_called()


async def test_not_loaded_aborts(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan()
    assert await hass.config_entries.async_unload(entry.entry_id)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "not_loaded"


async def test_notify_action_options(hass: HomeAssistant) -> None:
    async_mock_service(hass, "notify", "mobile_app_pixel")
    async_mock_service(hass, "notify", "send_message")
    options = notify_action_options(hass, "notify.mobile_app_altes_handy")
    assert [o["value"] for o in options] == [
        "notify.mobile_app_altes_handy",
        "notify.mobile_app_pixel",
    ]
    schema = build_schema(hass, Settings().to_dict())
    selector = schema.schema["notifications"].schema.schema
    action = next(v for k, v in selector.items() if str(k) == "notify_action")
    assert isinstance(action, SelectSelector)
    assert action.config["custom_value"] is True
