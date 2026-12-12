"""Tests for the Heizplan config and options flow."""

from __future__ import annotations

from typing import Any

from homeassistant import config_entries
from homeassistant.components.repairs import ConfirmRepairFlow
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.heizplan.config_flow import CONF_REIMPORT, CONF_TURN_OFF
from custom_components.heizplan.const import (
    CONF_IMPORT_LEGACY,
    CONF_MODE,
    DOMAIN,
    ISSUE_LEGACY_IMPORT_WARNINGS,
    LEGACY_STORAGE_ENTITY,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
    Mode,
)
from custom_components.heizplan.repairs import async_create_fix_flow

from .conftest import LEGACY_PLAN, WOHNZIMMER, set_climate, set_legacy


@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow_creates_entry(hass: HomeAssistant) -> None:
    """The user step creates an entry with the chosen mode as option."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert result["errors"] is None

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Heizplan"
    assert result["data"] == {}
    assert result["options"] == {CONF_MODE: Mode.CONTROL.value}


async def test_user_flow_defaults_to_observe(hass: HomeAssistant) -> None:
    """Observe is the preselected mode."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    schema = result["data_schema"]
    assert schema is not None
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value}


async def test_legacy_package_not_detected(hass: HomeAssistant) -> None:
    """Without the YAML package the plain user step is shown."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert not result["description_placeholders"]


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_package_detected(hass: HomeAssistant) -> None:
    """An existing YAML package routes to the legacy step with its own description."""
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "5.5", {"plans": {}, "einstellungen": {}})
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "legacy"
    assert result["description_placeholders"] == {
        "entity_id": LEGACY_STORAGE_ENTITY,
        "automation": "automation.heizplan_steuerung",
    }
    schema = result["data_schema"]
    assert schema is not None
    # importing is preselected
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: True}

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {}
    assert result["options"] == {CONF_MODE: Mode.OBSERVE.value}


async def test_options_flow_changes_mode(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """The options flow switches the mode and reloads the entry."""
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    assert mock_config_entry.runtime_data.mode is Mode.OBSERVE

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "init"
    assert result["description_placeholders"] == {"automation": "automation.heizplan_steuerung"}
    schema = result["data_schema"]
    assert schema is not None
    assert schema({}) == {CONF_MODE: Mode.OBSERVE.value}

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert mock_config_entry.options == {CONF_MODE: Mode.CONTROL.value}
    # reloaded with the new mode
    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert mock_config_entry.runtime_data.mode is Mode.CONTROL


LEGACY_PLANS = {
    "climate.wohnzimmer": {
        "enabled": True,
        "days": [[{"t": "06:00", "temp": 21.0}] for _ in range(7)],
        "ausnahmen": {},
    },
    "light.kein_thermostat": {"enabled": True, "days": [[]] * 7, "ausnahmen": {}},
}


async def _legacy_flow(hass: HomeAssistant, *, import_legacy: bool) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: import_legacy}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["options"] == {CONF_MODE: Mode.OBSERVE.value}  # the checkbox is not stored


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_stores_initial_data(
    hass: HomeAssistant, hass_storage: dict[str, Any], caplog: pytest.LogCaptureFixture
) -> None:
    """The checkbox stores the package data as initial data; skipped entries are reported."""
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "5.5",
        {
            "plans": LEGACY_PLANS,
            "einstellungen": {"away_delay_unknown": 1, "abwesend_verzoegerung": 7},
        },
    )
    await _legacy_flow(hass, import_legacy=True)

    content = hass_storage[STORAGE_KEY]["data"]
    assert list(content["rooms"]) == ["climate.wohnzimmer"]
    assert content["settings"]["away_delay_minutes"] == 7
    issue = ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS)
    assert issue is not None
    assert issue.is_fixable
    # the repair only counts; the details are in the log
    assert issue.translation_placeholders == {"count": "1"}
    assert "light.kein_thermostat" in caplog.text


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_without_warnings_creates_no_issue(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A clean import leaves no repair issue behind."""
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "5.5",
        {"plans": {"climate.wohnzimmer": LEGACY_PLANS["climate.wohnzimmer"]}, "einstellungen": {}},
    )
    await _legacy_flow(hass, import_legacy=True)
    assert list(hass_storage[STORAGE_KEY]["data"]["rooms"]) == ["climate.wohnzimmer"]
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS) is None


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_unchecked_stores_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Without the checkbox nothing is written."""
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "5.5", {"plans": LEGACY_PLANS})
    await _legacy_flow(hass, import_legacy=False)
    assert STORAGE_KEY not in hass_storage


def _add_automation(
    hass: HomeAssistant, entity_id: str, unique_id: str | None, state: str = "on"
) -> None:
    if unique_id is not None:
        er.async_get(hass).async_get_or_create(
            "automation", "automation", unique_id, suggested_object_id=entity_id.split(".")[1]
        )
    hass.states.async_set(entity_id, state)


async def _options_to_control(hass: HomeAssistant, entry: MockConfigEntry) -> Any:
    result = await hass.config_entries.options.async_init(entry.entry_id)
    return await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )


async def test_options_control_offers_to_turn_off_package_automations(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Choosing "Steuern" lists the package's running automations and turns them off on request."""
    mock_config_entry.add_to_hass(hass)
    # the entity id derives from the alias, the package is found by its id
    _add_automation(
        hass, "automation.heizplan_manuelle_anderung_erkennen", "heizplan_override_erkennung"
    )
    _add_automation(hass, "automation.heizplan_steuerung", "heizplan_steuerung")
    _add_automation(hass, "automation.heizplan_anwesenheit", "heizplan_anwesenheit", "off")
    _add_automation(hass, "automation.meine_heizung", "meine_heizung")  # the user's own
    _add_automation(hass, "automation.ohne_registry", None)
    turned_off = async_mock_service(hass, "automation", "turn_off")

    result = await _options_to_control(hass, mock_config_entry)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "control"
    placeholders = result["description_placeholders"]
    assert placeholders is not None
    assert placeholders["automations"] == (
        "- `automation.heizplan_manuelle_anderung_erkennen`\n- `automation.heizplan_steuerung`"
    )

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_TURN_OFF: True}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert [c.data["entity_id"] for c in turned_off] == [
        ["automation.heizplan_manuelle_anderung_erkennen", "automation.heizplan_steuerung"]
    ]
    assert mock_config_entry.options == {CONF_MODE: Mode.CONTROL.value}


async def test_options_control_can_keep_package_automations(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Declining keeps the automations on; the mode is saved all the same."""
    mock_config_entry.add_to_hass(hass)
    _add_automation(hass, "automation.heizplan_steuerung", "heizplan_steuerung")
    turned_off = async_mock_service(hass, "automation", "turn_off")

    result = await _options_to_control(hass, mock_config_entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_TURN_OFF: False}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert turned_off == []
    assert mock_config_entry.options == {CONF_MODE: Mode.CONTROL.value}


async def test_options_control_without_package_automations_saves_directly(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """No confirmation step when no package automation is on, or in observe mode."""
    mock_config_entry.add_to_hass(hass)
    _add_automation(hass, "automation.heizplan_steuerung", "heizplan_steuerung", "off")
    result = await _options_to_control(hass, mock_config_entry)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()

    hass.states.async_set("automation.heizplan_steuerung", "on")
    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    await hass.config_entries.async_unload(mock_config_entry.entry_id)


async def test_import_warnings_repair_is_confirmed_by_the_user(hass: HomeAssistant) -> None:
    """The repair is fixable with a plain confirmation ("Gelesen")."""
    flow = await async_create_fix_flow(hass, ISSUE_LEGACY_IMPORT_WARNINGS, None)
    assert isinstance(flow, ConfirmRepairFlow)


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_step_without_package_data_shows_error(hass: HomeAssistant) -> None:
    """A sensor without plans or settings: ticking the import is an error, not silence."""
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "unknown")
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: True}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "legacy_no_data"}
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.usefixtures("mock_setup_entry")
async def test_legacy_import_default_off_with_existing_data(
    hass: HomeAssistant, hass_storage: dict[str, Any], caplog: pytest.LogCaptureFixture
) -> None:
    """Adding the integration again: existing data is kept unless the import is ticked,
    and what an import replaces is logged."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": {"rooms": {"climate.altbestand": LEGACY_PLANS["climate.wohnzimmer"]}},
    }
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "5.5",
        {"plans": {"climate.wohnzimmer": LEGACY_PLANS["climate.wohnzimmer"]}, "einstellungen": {}},
    )
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    schema = result["data_schema"]
    assert schema is not None
    assert schema({})[CONF_IMPORT_LEGACY] is False
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_MODE: Mode.OBSERVE.value, CONF_IMPORT_LEGACY: False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert list(hass_storage[STORAGE_KEY]["data"]["rooms"]) == ["climate.altbestand"]

    # ticked anyway: replaced, the previous data goes to the log
    await hass.config_entries.async_remove(hass.config_entries.async_entries(DOMAIN)[0].entry_id)
    await _legacy_flow(hass, import_legacy=True)
    assert list(hass_storage[STORAGE_KEY]["data"]["rooms"]) == ["climate.wohnzimmer"]
    assert "climate.altbestand" in caplog.text


EDITED_PLAN = {
    "enabled": True,
    "days": [[{"t": "06:30", "temp": 22.0}] for _ in range(7)],
    "ausnahmen": {},
}


async def _observe_with_package(hass: HomeAssistant, setup_heizplan: Any) -> MockConfigEntry:
    set_legacy(hass, {WOHNZIMMER: LEGACY_PLAN})
    set_climate(hass, WOHNZIMMER)
    entry: MockConfigEntry = await setup_heizplan(mode=Mode.OBSERVE, away=True)
    return entry


async def test_options_switch_to_control_takes_over_package_edits(
    hass: HomeAssistant, setup_heizplan: Any, hass_storage: dict[str, Any]
) -> None:
    """Plans edited in the package while observing are re-imported through the coordinator."""
    entry = await _observe_with_package(hass, setup_heizplan)
    set_legacy(hass, {WOHNZIMMER: EDITED_PLAN})  # edited in the package after the setup
    stale = entry.runtime_data

    result = await _options_to_control(hass, entry)
    assert result["step_id"] == "control"
    schema = result["data_schema"]
    assert schema is not None
    assert schema({}) == {CONF_REIMPORT: True}  # no package automation is on
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_REIMPORT: True}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY

    assert entry.runtime_data is not stale  # reloaded in control mode
    slots = entry.runtime_data.data.rooms[WOHNZIMMER].days[0]
    assert (slots[0].start.isoformat(), slots[0].temperature) == ("06:30:00", 22.0)
    assert entry.runtime_data.data.away is True  # runtime state kept
    # the unload save wrote the coordinator's data, nothing overwrote it
    saved = hass_storage[STORAGE_KEY]["data"]["rooms"][WOHNZIMMER]["days"][0][0]
    assert saved["t"] == "06:30"


async def test_options_switch_to_control_can_skip_reimport(
    hass: HomeAssistant, setup_heizplan: Any
) -> None:
    """Without the tick the own data stays; no offer when staying in control mode."""
    entry = await _observe_with_package(hass, setup_heizplan)
    set_legacy(hass, {WOHNZIMMER: EDITED_PLAN})
    result = await _options_to_control(hass, entry)
    await hass.config_entries.options.async_configure(result["flow_id"], {CONF_REIMPORT: False})
    await hass.async_block_till_done()
    slots = entry.runtime_data.data.rooms[WOHNZIMMER].days[0]
    assert slots[0].start.isoformat() == "06:00:00"

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_MODE: Mode.CONTROL.value}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY


async def test_options_reimport_without_package_data_shows_error(
    hass: HomeAssistant, setup_heizplan: Any
) -> None:
    """A sensor without attributes cannot be re-imported."""
    entry = await _observe_with_package(hass, setup_heizplan)
    hass.states.async_set(LEGACY_STORAGE_ENTITY, "unknown")
    result = await _options_to_control(hass, entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_REIMPORT: True}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "legacy_no_data"}
