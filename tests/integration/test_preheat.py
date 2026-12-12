"""Preheating on the way home: proximity sensors, the three triggers, repairs."""

from __future__ import annotations

from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.heizplan.const import (
    DOMAIN,
    ISSUE_PREHEAT_SENSOR_MISSING,
    LEGACY_AWAY_ENTITY,
    Mode,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.models import AwaySource
from custom_components.heizplan.preheat import (
    detect_direction_sensor,
    direction_sensor,
    distance_km,
    is_distance_sensor,
    proximity_distance_sensors,
)
from custom_components.heizplan.settings import Settings

from .conftest import (
    LEGACY_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    set_climate,
    set_legacy,
)

JO = "person.jo"
DISTANCE = "sensor.home_jo_distance"
DIRECTION = "sensor.home_jo_direction_of_travel"
PREHEAT = {"preheat": True, "preheat_sensor": DISTANCE, "preheat_km": 5.0}
ABSENCE = {
    "id": "a1",
    "start": "2026-12-09T08:00",
    "end": "2026-12-20T18:00",
    "temp": 16.0,
}


def coordinator_of(entry: MockConfigEntry) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def set_distance(hass: HomeAssistant, meters: float | str, unit: str | None = "m") -> None:
    attributes = {"unit_of_measurement": unit} if unit else {}
    hass.states.async_set(DISTANCE, str(meters), attributes)


def set_direction(hass: HomeAssistant, direction: str) -> None:
    hass.states.async_set(DIRECTION, direction)


async def wait(hass: HomeAssistant, freezer: FrozenDateTimeFactory, local: str) -> None:
    await advance(hass, freezer, f"2026-12-10T{local}+01:00")


async def setup_preheat(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    *,
    meters: float = 20000,
    direction: str = "away_from",
    settings: dict[str, Any] | None = None,
    **data: Any,
) -> HeizplanCoordinator:
    set_climate(hass, WOHNZIMMER, preset_mode="away")
    hass.states.async_set(JO, "not_home")
    set_distance(hass, meters)
    set_direction(hass, direction)
    entry = await setup_heizplan(settings={**PREHEAT, **(settings or {})}, **data)
    return coordinator_of(entry)


def add_proximity(hass: HomeAssistant) -> er.EntityRegistry:
    """Register a proximity config entry with per-person and nearest sensors."""
    registry = er.async_get(hass)
    entry = MockConfigEntry(domain="proximity", entry_id="prox")
    entry.add_to_hass(hass)
    for unique_id, key, object_id in (
        ("prox_abc_dist_to_zone", "dist_to_zone", "home_jo_distance"),
        ("prox_abc_dir_of_travel", "dir_of_travel", "home_jo_direction_of_travel"),
        ("prox_dist_to_zone", "nearest_dist_to_zone", "home_nearest_distance"),
        ("prox_dir_of_travel", "nearest_dir_of_travel", "home_nearest_direction"),
        ("prox_nearest", "nearest", "home_nearest_device"),
    ):
        registry.async_get_or_create(
            "sensor",
            "proximity",
            unique_id,
            config_entry=entry,
            translation_key=key,
            suggested_object_id=object_id,
        )
    return registry


# ---------------------------------------------------------------------------
# the three triggers
# ---------------------------------------------------------------------------


async def test_enter_radius_with_hold(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Into the radius and 45 s there: away off and the absence ends."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True, absences=[ABSENCE])
    set_distance(hass, 4900)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:44")
    assert coordinator.data.away is True
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is False
    assert coordinator.data.away_source is AwaySource.PREHEAT
    assert coordinator.data.absences[0].end.isoformat() == "2026-12-10T05:00:00"


async def test_flapping_near_radius_does_not_fire(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """GPS jumps across the radius restart the hold time."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)
    for minute in (1, 2):
        await wait(hass, frozen, f"05:0{minute}:00")
        set_distance(hass, 4900)
        await hass.async_block_till_done()
        await wait(hass, frozen, f"05:0{minute}:30")
        set_distance(hass, 5100)
        await hass.async_block_till_done()
    await wait(hass, frozen, "05:05:00")
    assert coordinator.data.away is True


async def test_unit_conversion(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Miles are converted (3 mi = 4.8 km is within 5 km)."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)
    set_distance(hass, 3, "mi")
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is False


async def test_towards_within_radius(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Already inside the radius: 2 minutes towards home switch away off."""
    coordinator = await setup_preheat(hass, setup_heizplan, meters=3000, away=True)
    await wait(hass, frozen, "05:05:00")
    assert coordinator.data.away is True  # inside at start: no trigger
    set_direction(hass, "towards")
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:06:59")
    assert coordinator.data.away is True
    await wait(hass, frozen, "05:07:00")
    assert coordinator.data.away is False


async def test_far_away_lowers_again(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Beyond twice the radius for 3 minutes, nobody home: away on again."""
    coordinator = await setup_preheat(
        hass, setup_heizplan, meters=3000, settings={"presence_auto": True}
    )
    set_distance(hass, 9000)  # between radius and 2x radius: nothing
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:10:00")
    set_distance(hass, 10100)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:12:59")
    assert coordinator.data.away_source is not AwaySource.PREHEAT
    await wait(hass, frozen, "05:13:00")
    assert coordinator.data.away is True
    assert coordinator.data.away_source is AwaySource.PREHEAT


@pytest.mark.parametrize(("person", "direction"), [("home", "away_from"), ("not_home", "towards")])
async def test_far_away_needs_nobody_home_and_not_towards(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
    person: str,
    direction: str,
) -> None:
    """Someone at home, or heading home: no re-lowering."""
    coordinator = await setup_preheat(
        hass, setup_heizplan, meters=3000, settings={"away_delay_minutes": 600}
    )
    hass.states.async_set(JO, person)
    set_direction(hass, direction)
    set_distance(hass, 10100)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:03:00")
    assert coordinator.data.away is False


async def test_disabled_without_presence_auto(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Preheating needs presence_auto, like the package."""
    coordinator = await setup_preheat(
        hass, setup_heizplan, away=True, settings={"presence_auto": False}
    )
    set_distance(hass, 1000)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:01:00")
    assert coordinator.data.away is True


async def test_radius_change_re_evaluates(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A new radius keeps the conditions: now inside it, the hold time starts."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)  # 20 km away
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_km": 25.0}}, blocking=True
    )
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:44")
    assert coordinator.data.away is True
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is False


async def test_radius_change_keeps_running_hold(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A condition that still holds with the new radius keeps its hold time."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)
    set_distance(hass, 4000)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:30")
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_km": 6.0}}, blocking=True
    )
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is False


async def test_sensor_change_starts_over(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Another sensor resets the conditions: inside the radius at once does not fire."""
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)
    hass.states.async_set("sensor.car_distance", "1000", {"unit_of_measurement": "m"})
    await hass.services.async_call(
        DOMAIN,
        "set_settings",
        {"values": {"preheat_sensor": "sensor.car_distance"}},
        blocking=True,
    )
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:01:00")
    assert coordinator.data.away is True


async def test_observe_mode_only_logs(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Observe mode: the package's settings decide, own data stays untouched."""
    set_legacy(
        hass,
        {WOHNZIMMER: LEGACY_PLAN},
        einstellungen={"vorheizen": True, "vorheizen_sensor": DISTANCE, "vorheizen_km": 5},
    )
    hass.states.async_set(LEGACY_AWAY_ENTITY, "on")
    coordinator = await setup_preheat(
        hass, setup_heizplan, mode=Mode.OBSERVE, away=True, settings={"preheat": False}
    )
    set_distance(hass, 4000)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is True
    logged = [h for h in coordinator.history if h["event"] == "would_set_away"]
    assert logged == [
        {**logged[0], "away": False, "source": "preheat"},
    ]
    assert climate_calls.all() == []


# ---------------------------------------------------------------------------
# sensors: detection, validation, repairs
# ---------------------------------------------------------------------------


async def test_proximity_sensors_are_detected(hass: HomeAssistant) -> None:
    """Distance and direction sensors are found by translation key and unique id."""
    registry = add_proximity(hass)
    assert proximity_distance_sensors(hass) == [
        "sensor.home_jo_distance",
        "sensor.home_nearest_distance",
    ]
    assert detect_direction_sensor(hass, DISTANCE) == DIRECTION
    assert detect_direction_sensor(hass, "sensor.home_nearest_distance") == (
        "sensor.home_nearest_direction"
    )
    assert detect_direction_sensor(hass, DIRECTION) is None
    assert detect_direction_sensor(hass, "sensor.unknown") is None
    # a direction sensor of another config entry does not belong to it
    other = MockConfigEntry(domain="proximity", entry_id="other")
    other.add_to_hass(hass)
    registry.async_update_entity(DIRECTION, config_entry_id=other.entry_id)
    assert detect_direction_sensor(hass, DISTANCE) is None


async def test_direction_sensor_fallbacks(hass: HomeAssistant) -> None:
    """Configured beats detected beats the package's name rule."""
    add_proximity(hass)
    configured = Settings(preheat_sensor=DISTANCE, preheat_direction_sensor="sensor.x")
    assert direction_sensor(hass, configured) == "sensor.x"
    assert direction_sensor(hass, Settings(preheat_sensor=DISTANCE)) == DIRECTION
    assert (
        direction_sensor(hass, Settings(preheat_sensor="sensor.car_distance"))
        == "sensor.car_direction_of_travel"
    )


@pytest.mark.parametrize(
    ("state", "unit", "expected"),
    [
        ("1500", "m", 1.5),
        ("2", None, 2.0),
        ("unknown", "m", None),
        ("-1", "km", None),
        ("3", "parsec", None),
    ],
)
async def test_distance_km(
    hass: HomeAssistant, state: str, unit: str | None, expected: float | None
) -> None:
    attributes = {"unit_of_measurement": unit} if unit else {}
    hass.states.async_set(DISTANCE, state, attributes)
    assert distance_km(hass, DISTANCE) == expected
    assert distance_km(hass, "sensor.missing") is None


async def test_is_distance_sensor(hass: HomeAssistant) -> None:
    add_proximity(hass)
    assert is_distance_sensor(hass, "sensor.home_nearest_distance")  # no state yet
    hass.states.async_set("sensor.car_range", "300", {"unit_of_measurement": "km"})
    assert is_distance_sensor(hass, "sensor.car_range")
    hass.states.async_set("sensor.temperature", "20", {"unit_of_measurement": "°C"})
    assert not is_distance_sensor(hass, "sensor.temperature")
    assert not is_distance_sensor(hass, "sensor.missing")


async def test_set_settings_detects_direction_sensor(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Choosing a distance sensor stores its direction sensor."""
    add_proximity(hass)
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan(settings={"preheat_direction_sensor": "sensor.old"})
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_sensor": DISTANCE}}, blocking=True
    )
    assert coordinator_of(entry).data.settings.preheat_direction_sensor == DIRECTION
    # clearing the distance sensor drops the direction sensor with it
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_sensor": ""}}, blocking=True
    )
    assert coordinator_of(entry).data.settings.preheat_direction_sensor == ""
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_sensor": DISTANCE}}, blocking=True
    )
    # an explicit direction sensor wins
    await hass.services.async_call(
        DOMAIN,
        "set_settings",
        {
            "values": {
                "preheat_sensor": DISTANCE,
                "preheat_direction_sensor": "sensor.home_nearest_direction",
            }
        },
        blocking=True,
    )
    assert (
        coordinator_of(entry).data.settings.preheat_direction_sensor
        == "sensor.home_nearest_direction"
    )
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            "set_settings",
            {"values": {"preheat_direction_sensor": "sensor.nope"}},
            blocking=True,
        )
    assert err.value.translation_key == "invalid_preheat_direction_sensor"
    # empty: detect again at runtime
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat_direction_sensor": ""}}, blocking=True
    )
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN, "set_settings", {"values": {"preheat_sensor": "sensor.nope"}}, blocking=True
        )
    assert err.value.translation_key == "invalid_preheat_sensor"


async def test_missing_sensor_repair(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
) -> None:
    """A configured sensor that disappears is reported; it clears when it is back."""
    await setup_preheat(hass, setup_heizplan)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING) is None

    hass.states.async_remove(DISTANCE)
    await hass.async_block_till_done()
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING)
    assert issue is not None
    assert issue.translation_placeholders == {"entity_id": DISTANCE}

    set_distance(hass, 1000)
    await hass.async_block_till_done()
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING) is None


async def test_missing_sensor_at_start_and_disabling_clears(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Missing at start: repair; switching preheating off removes it."""
    set_climate(hass, WOHNZIMMER)
    await setup_heizplan(settings=PREHEAT)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING) is not None
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"preheat": False}}, blocking=True
    )
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING) is None


async def test_renamed_sensor_is_followed(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Renaming the distance sensor updates the settings and the watch."""
    registry = add_proximity(hass)
    coordinator = await setup_preheat(hass, setup_heizplan, away=True)
    registry.async_update_entity(DISTANCE, new_entity_id="sensor.jo_distance")
    await hass.async_block_till_done()
    assert coordinator.data.settings.preheat_sensor == "sensor.jo_distance"
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_PREHEAT_SENSOR_MISSING) is None
    hass.states.async_set("sensor.jo_distance", "1000", {"unit_of_measurement": "m"})
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:00:45")
    assert coordinator.data.away is False


async def test_far_away_clears_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Preheat switching away on is automatic too: manual changes and boosts end."""
    coordinator = await setup_preheat(
        hass,
        setup_heizplan,
        meters=3000,
        settings={"presence_auto": True},
        overrides={
            WOHNZIMMER: {
                "since": "2026-12-10T03:00:00+00:00",
                "until": None,
                "kind": "manual",
                "temperature": None,
            }
        },
    )
    set_distance(hass, 10100)
    await hass.async_block_till_done()
    await wait(hass, frozen, "05:03:00")
    assert coordinator.data.away_source is AwaySource.PREHEAT
    assert coordinator.data.overrides == {}
    assert [h for h in coordinator.history if h["event"] == "overrides_cleared"]
