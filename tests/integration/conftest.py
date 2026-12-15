"""Fixtures for the Home Assistant integration tests."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Generator
from dataclasses import dataclass
from typing import Any
from unittest.mock import AsyncMock, patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant, ServiceCall, State
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.syrupy import HomeAssistantSnapshotExtension
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import (
    DOMAIN,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.entity import entity_unique_id


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Load integrations from ``custom_components`` in every test."""


@pytest.fixture(autouse=True)
def no_settle_delay(request: pytest.FixtureRequest) -> Generator[None]:
    """Detect manual changes right after setup, unless marked ``settle_delay``."""
    if request.node.get_closest_marker("settle_delay") is not None:
        yield
        return
    with patch("custom_components.heizplan.override_watch.MANUAL_SETTLE_SECONDS", 0):
        yield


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
    """Return a Heizplan config entry."""
    return MockConfigEntry(domain=DOMAIN, title="Heizplan", data={}, version=1, minor_version=2)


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
            "notify_action": "notify.mobile_app_pixel",
            "notify_entities": ["notify.jo"],
            "backup_target": "/config/heizplan_backup.json",
            "preheat": True,
            "preheat_sensor": "sensor.home_jo_distance",
            "preheat_direction_sensor": "sensor.home_jo_direction_of_travel",
            "away_temperature": 17.5,
        },
        "order": ["climate.wohnzimmer"],
    }


# ---------------------------------------------------------------------------
# runtime tests: fake Better Thermostat entities and a configured Heizplan
# ---------------------------------------------------------------------------

WOHNZIMMER = "climate.wohnzimmer"
BAD = "climate.bad"
PRESET_MODES = ["none", "eco", "away", "sleep", "boost"]
# Thursday 2026-12-10, 05:00 local: the last slot of Wednesday (22:00 sleep) applies.
START = "2026-12-10T05:00:00+01:00"


def every_day(*slots: dict[str, Any]) -> list[list[dict[str, Any]]]:
    """Plan days with the same slots on every weekday."""
    return [list(slots) for _ in range(7)]


def room(*slots: dict[str, Any], enabled: bool = True) -> dict[str, Any]:
    return {"enabled": enabled, "days": every_day(*slots), "exceptions": {}}


DEFAULT_PLAN = room({"t": "06:00", "temp": 21.0}, {"t": "22:00", "preset": "sleep"})


def set_climate(
    hass: HomeAssistant,
    entity_id: str,
    *,
    state: str = "heat",
    temperature: float | None = 20.0,
    preset_mode: str = "none",
    context: Context | None = None,
    **attributes: Any,
) -> None:
    """Write the state of a fake Better Thermostat climate entity."""
    attrs: dict[str, Any] = {
        "temperature": temperature,
        "preset_mode": preset_mode,
        "preset_modes": PRESET_MODES,
        "window_open": False,
        "call_for_heat": True,
        "hvac_action": "idle",
        **attributes,
    }
    hass.states.async_set(entity_id, state, attrs, context=context)


class ClimateCalls:
    """Fake climate actions: record every call in order.

    With ``update_state`` the fake thermostat takes the new value, writing
    its state with the caller's context like a real climate entity does.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.calls: list[ServiceCall] = []
        self.update_state = False

    def all(self) -> list[tuple[str, str, Any]]:
        """All calls as (entity_id, action, value), in call order."""
        return [
            (
                c.data["entity_id"],
                "preset" if c.service == "set_preset_mode" else "temp",
                c.data.get("preset_mode", c.data.get("temperature")),
            )
            for c in self.calls
        ]

    def clear(self) -> None:
        self.calls.clear()

    async def handle(self, call: ServiceCall) -> None:
        self.calls.append(call)
        if not self.update_state:
            return
        entity_id = call.data["entity_id"]
        state = self.hass.states.get(entity_id)
        assert state is not None
        attrs = dict(state.attributes)
        if call.service == "set_preset_mode":
            attrs["preset_mode"] = call.data["preset_mode"]
        else:
            attrs["temperature"] = call.data["temperature"]
        self.hass.states.async_set(entity_id, state.state, attrs, context=call.context)


@pytest.fixture
def climate_calls(hass: HomeAssistant) -> ClimateCalls:
    """Register fake climate.set_preset_mode and climate.set_temperature actions."""
    calls = ClimateCalls(hass)
    for service in ("set_preset_mode", "set_temperature"):
        hass.services.async_register("climate", service, calls.handle)
    return calls


@pytest.fixture
async def frozen(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> FrozenDateTimeFactory:
    """Berlin time zone, clock frozen at START."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to(START)
    return freezer


SetupHeizplan = Callable[..., Awaitable[MockConfigEntry]]


@pytest.fixture
def setup_heizplan(
    hass: HomeAssistant, hass_storage: dict[str, Any], frozen: FrozenDateTimeFactory
) -> SetupHeizplan:
    """Return a coroutine function that sets up Heizplan with given data."""

    async def _setup(
        rooms: dict[str, Any] | None = None,
        **data: Any,
    ) -> MockConfigEntry:
        stored: dict[str, Any] = {
            "rooms": {WOHNZIMMER: DEFAULT_PLAN} if rooms is None else rooms,
            "order": [],
            **data,
        }
        hass_storage[STORAGE_KEY] = {
            "version": STORAGE_VERSION,
            "minor_version": STORAGE_MINOR_VERSION,
            "key": STORAGE_KEY,
            "data": stored,
        }
        entry = MockConfigEntry(domain=DOMAIN, title="Heizplan", data={}, minor_version=2)
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        return entry

    return _setup


async def advance(hass: HomeAssistant, freezer: FrozenDateTimeFactory, to: str) -> None:
    """Move the clock to the local ISO time ``to`` and fire due timers."""
    freezer.move_to(to)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


# ---------------------------------------------------------------------------
# Heizplan with Better Thermostat devices in the registry
# ---------------------------------------------------------------------------

PRESET_TEMPERATURES = {"sleep": 17.0, "eco": 18.0}


def register_thermostat(
    hass: HomeAssistant, config_entry: MockConfigEntry, object_id: str, name: str
) -> er.RegistryEntry:
    """A Better Thermostat climate entity on a device of its own."""
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=config_entry.entry_id,
        identifiers={("better_thermostat", object_id)},
        name=name,
    )
    return er.async_get(hass).async_get_or_create(
        "climate",
        "better_thermostat",
        f"uid_{object_id}",
        suggested_object_id=object_id,
        device_id=device.id,
        config_entry=config_entry,
    )


@dataclass
class Fixture:
    """Heizplan with thermostats for living room and bathroom; a plan for the living room."""

    hass: HomeAssistant
    entry: MockConfigEntry
    wohnzimmer: er.RegistryEntry
    bad: er.RegistryEntry

    @property
    def coordinator(self) -> HeizplanCoordinator:
        coordinator: HeizplanCoordinator = self.entry.runtime_data
        return coordinator

    def entity_id(self, platform: str, thermostat: er.RegistryEntry, key: str) -> str | None:
        unique_id = entity_unique_id(self.entry.entry_id, key, thermostat)
        return er.async_get(self.hass).async_get_entity_id(platform, DOMAIN, unique_id)

    def state(self, platform: str, key: str, thermostat: er.RegistryEntry | None = None) -> State:
        """State of a room entity (default: living room)."""
        entity_id = self.entity_id(platform, thermostat or self.wohnzimmer, key)
        assert entity_id is not None, key
        state = self.hass.states.get(entity_id)
        assert state is not None
        return state


async def fixture(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    rooms: dict[str, Any] | None = None,
    **living_room: Any,
) -> Fixture:
    bt = MockConfigEntry(domain="better_thermostat")
    bt.add_to_hass(hass)
    wohnzimmer = register_thermostat(hass, bt, "wohnzimmer", "Wohnzimmer BT")
    bad = register_thermostat(hass, bt, "bad", "Bad BT")
    attributes: dict[str, Any] = {
        "preset_mode": "sleep",
        "current_temperature": 19.0,
        "bt_preset_temperatures": PRESET_TEMPERATURES,
        **living_room,
    }
    set_climate(hass, WOHNZIMMER, **attributes)
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=22.0)
    entry = await setup_heizplan(rooms)
    return Fixture(hass, entry, wohnzimmer, bad)
