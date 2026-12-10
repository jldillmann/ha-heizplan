"""Tests for the Heizplan diagnostics."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import REDACTED
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import STORAGE_KEY, STORAGE_VERSION
from custom_components.heizplan.diagnostics import async_get_config_entry_diagnostics


async def test_diagnostics_redacts_personal_data(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    stored_data: dict[str, Any],
) -> None:
    """Notify target, persons and backup target are redacted."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)

    diag = await async_get_config_entry_diagnostics(hass, mock_config_entry)

    settings = diag["data"]["settings"]
    assert settings["notify_target"] == REDACTED
    assert settings["persons"] == REDACTED
    assert settings["backup_target"] == REDACTED
    assert settings["away_temperature"] == 17.5
    assert "climate.wohnzimmer" in diag["data"]["rooms"]
    assert diag["mode"] == "observe"
    assert diag["entry"]["options"] == {"mode": "observe"}
    assert diag["storage"] == {"version": 1, "minor_version": 1, "save_pending": False}
