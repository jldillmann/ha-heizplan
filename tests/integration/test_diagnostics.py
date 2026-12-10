"""Tests for the Heizplan diagnostics."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import REDACTED
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.diagnostics import (
    get_diagnostics_for_config_entry,
)
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import STORAGE_KEY, STORAGE_VERSION


async def test_diagnostics(
    hass: HomeAssistant,
    hass_client: ClientSessionGenerator,
    hass_storage: dict[str, Any],
    mock_config_entry: MockConfigEntry,
    stored_data: dict[str, Any],
    snapshot: SnapshotAssertion,
) -> None:
    """Diagnostics contain the data with personal details redacted."""
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": stored_data,
    }
    mock_config_entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(mock_config_entry.entry_id)

    diag = await get_diagnostics_for_config_entry(hass, hass_client, mock_config_entry)

    assert diag == snapshot
    # The redaction is the point of this test; keep it visible next to the snapshot.
    settings = diag["data"]["settings"]
    for key in (
        "notify_target",
        "persons",
        "backup_target",
        "preheat_sensor",
        "preheat_direction_sensor",
    ):
        assert settings[key] == REDACTED
    assert diag["data"]["absences"][0]["name"] == REDACTED
