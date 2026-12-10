"""Fixtures for the Home Assistant integration tests."""

from __future__ import annotations

from collections.abc import Generator
from typing import Any
from unittest.mock import AsyncMock, patch

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.syrupy import HomeAssistantSnapshotExtension
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import CONF_MODE, DOMAIN, Mode


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Load integrations from ``custom_components`` in every test."""


@pytest.fixture
def snapshot(snapshot: SnapshotAssertion) -> SnapshotAssertion:
    """Snapshot assertion that always uses Home Assistant's extension.

    Both syrupy and pytest-homeassistant-custom-component define a ``snapshot``
    fixture; which one wins depends on the order in which pytest loads the two
    plugins, and that order follows the (unsorted) directory listing of
    site-packages. With syrupy's fixture the snapshots live in
    ``__snapshots__/``, with the Home Assistant one in ``snapshots/``, so a
    different plugin order made the test fail with "Snapshot does not exist".
    A conftest fixture always overrides plugin fixtures, which pins the
    extension (and the ``snapshots/`` directory) regardless of that order.
    """
    return snapshot.use_extension(HomeAssistantSnapshotExtension)


@pytest.fixture
def mock_config_entry() -> MockConfigEntry:
    """Return a Heizplan config entry in observe mode."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Heizplan",
        data={},
        options={CONF_MODE: Mode.OBSERVE.value},
        version=1,
        minor_version=1,
    )


@pytest.fixture
def mock_setup_entry() -> Generator[AsyncMock]:
    """Skip the real setup while testing the config flow."""
    with patch("custom_components.heizplan.async_setup_entry", return_value=True) as mock_setup:
        yield mock_setup


@pytest.fixture
def stored_data() -> dict[str, Any]:
    """Return storage content in the current schema."""
    return {
        "rooms": {
            "climate.wohnzimmer": {
                "enabled": True,
                "days": [
                    [{"t": "06:00", "temp": 21.0}, {"t": "22:00", "preset": "sleep"}]
                    for _ in range(7)
                ],
                "exceptions": {"2026-12-24": [{"t": "07:00", "temp": 22.0}]},
            }
        },
        "overrides": {},
        "absences": [
            {
                "id": "a1",
                "name": "Skiurlaub",
                "start": "2027-02-01T08:00",
                "end": "2027-02-08T18:00",
                "temp": 16.0,
                "temps": {},
            }
        ],
        "settings": {
            "persons": ["person.jo", "person.anna"],
            "notify_target": "notify.mobile_app_pixel",
            "backup_target": "/config/heizplan_backup.json",
            "preheat": True,
            "preheat_sensor": "sensor.home_jo_distance",
            "preheat_direction_sensor": "sensor.home_jo_direction_of_travel",
            "away_temperature": 17.5,
        },
        "order": ["climate.wohnzimmer"],
    }
