"""Fixtures for the Home Assistant integration tests."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Generator
from typing import Any
from unittest.mock import AsyncMock, patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant, ServiceCall
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.syrupy import HomeAssistantSnapshotExtension
from syrupy.assertion import SnapshotAssertion

from custom_components.heizplan.const import (
    CONF_MODE,
    DOMAIN,
    LEGACY_STORAGE_ENTITY,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
    Mode,
)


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


def legacy_plan(*slots: dict[str, Any]) -> dict[str, Any]:
    """A plan in the YAML package's format."""
    return {"enabled": True, "days": every_day(*slots), "ausnahmen": {}}


LEGACY_PLAN = legacy_plan({"t": "06:00", "temp": 21.0}, {"t": "22:00", "preset": "sleep"})


def set_legacy(
    hass: HomeAssistant,
    plans: dict[str, Any],
    *,
    einstellungen: dict[str, Any] | None = None,
    overrides: dict[str, Any] | None = None,
    feiertage: dict[str, str] | None = None,
) -> None:
    """Write the storage sensor of the YAML package (``sensor.heizplan_speicher``)."""
    hass.states.async_set(
        LEGACY_STORAGE_ENTITY,
        "2026-12-10T04:00:00+00:00",
        {
            "plans": plans,
            "overrides": overrides or {},
            "einstellungen": einstellungen or {},
            "feiertage": feiertage or {},
        },
    )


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
        *,
        mode: Mode = Mode.CONTROL,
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
        entry = MockConfigEntry(
            domain=DOMAIN, title="Heizplan", data={}, options={CONF_MODE: mode.value}
        )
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
