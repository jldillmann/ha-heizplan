"""Translations match the entities' state attributes."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant
import pytest

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate

COMPONENT = Path(__file__).parents[2] / "custom_components" / "heizplan"
FILES = ["strings.json", "translations/de.json", "translations/en.json"]
SENSORS = {
    "next_change": "sensor.heizplan_nachster_wechsel",
    "deviations": "sensor.heizplan_abweichungen",
    "window_open": "sensor.heizplan_fenster_offen",
    "thermostats_offline": "sensor.heizplan_thermostate_offline",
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


def test_translation_files_are_identical() -> None:
    """strings.json is the source; de and en are copies (German only)."""
    strings = _load("strings.json")
    assert _load("translations/de.json") == strings
    assert _load("translations/en.json") == strings
