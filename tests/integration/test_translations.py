"""Translations match the entities' state attributes."""

from __future__ import annotations

import ast
import json
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant
import pytest
import yaml

from custom_components.heizplan import const, services
from custom_components.heizplan.engine import RoomStatus

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, fixture, set_climate

COMPONENT = Path(__file__).parents[2] / "custom_components" / "heizplan"
FILES = ["strings.json", "translations/de.json", "translations/en.json"]
SENSORS = {
    "next_change": "sensor.heizplan_nachster_wechsel",
    "deviations": "sensor.heizplan_abweichungen",
    "window_open": "sensor.heizplan_fenster_offen",
    "doors_open": "sensor.heizplan_turen_offen",
    "thermostats_offline": "sensor.heizplan_thermostate_offline",
    "heat_demand": "sensor.heizplan_warmebedarf",
    "rooms_heating": "sensor.heizplan_raume_heizen",
}
# heating_blocked_by of Better Thermostat (also derived by Heizplan: hvac_off, window,
# no_call_for_heat); unknown future values are shown as they are
BLOCKED_BY = {
    "hvac_off",
    "window",
    "no_call_for_heat",
    "door",
    "devices_released",
    "valve_maintenance",
    "startup",
}
# set by Home Assistant itself, not translated by the integration
BUILT_IN = {"device_class", "friendly_name", "state_class", "options", "unit_of_measurement"}


def _load(name: str) -> dict[str, Any]:
    result: dict[str, Any] = json.loads((COMPONENT / name).read_text(encoding="utf-8"))
    return result


@pytest.mark.parametrize("name", FILES)
async def test_state_attributes_are_translated(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    name: str,
) -> None:
    """Every attribute of the sensors has a translation, and no stale one exists."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan()
    sensors = _load(name)["entity"]["sensor"]
    for key, entity_id in SENSORS.items():
        state = hass.states.get(entity_id)
        assert state is not None
        attributes = set(state.attributes) - BUILT_IN
        assert set(sensors[key].get("state_attributes", {})) == attributes, key


@pytest.mark.parametrize("name", FILES)
async def test_room_entity_attributes_are_translated(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    name: str,
) -> None:
    """The attributes of the binary sensor and the room entities have translations."""
    # summer mode of Better Thermostat: the heat demand sensor also has blocked_by
    f = await fixture(hass, setup_heizplan, call_for_heat=False)
    entity = _load(name)["entity"]
    checks = {
        ("binary_sensor", "heat_needed"): hass.states.get("binary_sensor.heizplan_heizbedarf"),
        ("sensor", "target"): f.state("sensor", "target"),
        ("sensor", "status"): f.state("sensor", "status"),
        ("sensor", "room_heat_demand"): f.state("sensor", "room_heat_demand"),
    }
    for (platform, key), state in checks.items():
        assert state is not None
        attributes = set(state.attributes) - BUILT_IN
        assert set(entity[platform][key].get("state_attributes", {})) == attributes, key
    # every state of the status sensor has a name
    assert set(entity["sensor"]["status"]["state"]) == set(map(str, RoomStatus))
    # every reason Better Thermostat (or Heizplan) reports for a blocked room has a name
    blocked_by = entity["sensor"]["room_heat_demand"]["state_attributes"]["blocked_by"]
    assert set(blocked_by["state"]) == BLOCKED_BY


def test_translation_files_are_identical() -> None:
    """strings.json is the source; de and en are copies (German only)."""
    strings = _load("strings.json")
    assert _load("translations/de.json") == strings
    assert _load("translations/en.json") == strings


# ---------------------------------------------------------------------------
# keys used in the code exist, and strings.json holds nothing unused
# ---------------------------------------------------------------------------


def _calls(module: str) -> list[ast.Call]:
    tree = ast.parse((COMPONENT / module).read_text(encoding="utf-8"))
    return [node for node in ast.walk(tree) if isinstance(node, ast.Call)]


def _callee(call: ast.Call) -> str:
    func = call.func
    return func.id if isinstance(func, ast.Name) else getattr(func, "attr", "")


def _constant(node: ast.expr | None) -> str | None:
    return node.value if isinstance(node, ast.Constant) and isinstance(node.value, str) else None


def _exception_keys() -> set[str]:
    """Keys of raised translated errors: ``service_error("key")`` and ``translation_key="key"``."""
    keys: set[str] = set()
    for path in COMPONENT.rglob("*.py"):
        for call in _calls(str(path.relative_to(COMPONENT))):
            if _callee(call) == "service_error" and call.args:
                key = _constant(call.args[0])
                if key:
                    keys.add(key)
            if _callee(call).endswith("Error"):
                keys |= {
                    key
                    for kw in call.keywords
                    if kw.arg == "translation_key" and (key := _constant(kw.value))
                }
    return keys


def _entity_keys(platform: str) -> set[str]:
    """Keys given to the entities of a platform.

    ``SomeEntity(entry, "key")`` (house-wide) and ``SomeEntity(entry, climate, "key")`` (per room).
    """
    calls = _calls(f"{platform}.py")
    return {
        key
        for call in calls
        if call.args
        and isinstance(call.args[0], ast.Name)
        and call.args[0].id == "entry"
        and (key := _constant(call.args[-1]))
    } | {
        # boiler values: BoilerSensorSpec("key", …) and _temperature("key", …)
        key
        for call in calls
        if isinstance(call.func, ast.Name)
        and call.func.id in ("BoilerSensorSpec", "_temperature")
        and call.args
        and (key := _constant(call.args[0]))
    }


def test_every_exception_key_exists_and_none_is_unused() -> None:
    translated = set(_load("strings.json")["exceptions"])
    used = _exception_keys()
    assert used - translated == set(), "raised, but not in strings.json"
    assert translated - used == set(), "in strings.json, but never raised"


def test_every_issue_has_text_and_every_text_an_issue() -> None:
    issue_ids = {
        value for name, value in vars(const).items() if name.startswith("ISSUE_") and value
    }
    assert issue_ids == set(_load("strings.json")["issues"])


@pytest.mark.parametrize("platform", ["binary_sensor", "sensor", "switch"])
def test_entity_translations_match_the_entities(platform: str) -> None:
    assert _entity_keys(platform) == set(_load("strings.json")["entity"][platform])


def test_services_are_described_and_translated() -> None:
    registered = {value for name, value in vars(services).items() if name.startswith("SERVICE_")}
    described = set(yaml.safe_load((COMPONENT / "services.yaml").read_text(encoding="utf-8")))
    translated = _load("strings.json")["services"]
    assert registered == described == set(translated)


def test_service_fields_match_services_yaml() -> None:
    described = yaml.safe_load((COMPONENT / "services.yaml").read_text(encoding="utf-8"))
    translated = _load("strings.json")["services"]
    for service, spec in described.items():
        fields = set((spec or {}).get("fields", {}))
        assert set(translated[service].get("fields", {})) == fields, service


def test_config_flow_has_only_the_user_step() -> None:
    assert set(_load("strings.json")["config"]["step"]) == {"user"}


def test_icons_cover_the_entities_services_and_states() -> None:
    icons = _load("icons.json")
    strings = _load("strings.json")
    for platform in ("binary_sensor", "sensor", "switch"):
        assert set(icons["entity"][platform]) == set(strings["entity"][platform])
    assert set(icons["services"]) == set(strings["services"])
    for platform, keys in icons["entity"].items():
        for key, icon in keys.items():
            states = set(icon.get("state", {}))
            translated = set(strings["entity"][platform][key].get("state", {}))
            assert states <= translated | {"on", "off"}, f"{platform}.{key}"
