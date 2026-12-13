"""Quick actions: boost until the next change, ``set_today`` and ``set_tomorrow``."""

from __future__ import annotations

from datetime import date

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import probatio
import pytest

from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.models import OverrideKind

from .conftest import (
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    set_climate,
)
from .test_services import call, coordinator_of


async def setup(hass: HomeAssistant, setup_heizplan: SetupHeizplan) -> HeizplanCoordinator:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    return coordinator_of(await setup_heizplan())


# ---------------------------------------------------------------------------
# boost until the next change
# ---------------------------------------------------------------------------


async def test_boost_until_next_change(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    response = await call(
        hass,
        "boost",
        {"entity_id": WOHNZIMMER, "until_next_change": True},
        return_response=True,
    )
    # 05:00 local: the next slot of the plan is 06:00
    assert response == {"until": "2026-12-10T06:00:00+01:00"}
    override = coordinator.data.overrides[WOHNZIMMER]
    assert override.kind is OverrideKind.BOOST
    assert override.until is not None
    assert override.until.isoformat() == "2026-12-10T06:00:00+01:00"
    assert climate_calls.all()[-1] == (WOHNZIMMER, "preset", "boost")

    # at the slot change the boost ends and the plan applies
    await advance(hass, frozen, "2026-12-10T06:00:01+01:00")
    assert WOHNZIMMER not in coordinator.data.overrides
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 21.0)


async def test_boost_until_next_change_without_next_slot_takes_the_duration(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan({WOHNZIMMER: {"enabled": True, "days": [[]] * 7, "exceptions": {}}})
    response = await call(
        hass, "boost", {"entity_id": WOHNZIMMER, "until_next_change": True}, return_response=True
    )
    assert response == {"until": "2026-12-10T04:30:00+00:00"}  # boost_minutes (30)


async def test_boost_until_next_change_and_minutes_conflict(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    with pytest.raises(ServiceValidationError) as err:
        await call(
            hass, "boost", {"entity_id": WOHNZIMMER, "minutes": 20, "until_next_change": True}
        )
    assert err.value.translation_key == "boost_duration_conflict"
    assert WOHNZIMMER not in coordinator.data.overrides
    # without it nothing changes
    await call(hass, "boost", {"entity_id": WOHNZIMMER, "minutes": 20, "until_next_change": False})
    assert WOHNZIMMER in coordinator.data.overrides


# ---------------------------------------------------------------------------
# set_today / set_tomorrow
# ---------------------------------------------------------------------------


async def test_set_today_holds_a_temperature_until_the_end_of_the_day(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    climate_calls.update_state = True
    coordinator = await setup(hass, setup_heizplan)
    climate_calls.clear()
    response = await call(
        hass, "set_today", {"entity_id": WOHNZIMMER, "temperature": 22.5}, return_response=True
    )
    assert response == {"date": "2026-12-10", "effective": True}
    # from now (05:00): no slot before it, 22.5 from now, the evening setback (22:00) stays
    exception = coordinator.data.rooms[WOHNZIMMER].exceptions[date(2026, 12, 10)]
    assert [(s.start.strftime("%H:%M"), s.temperature, s.preset) for s in exception] == [
        ("05:00", 22.5, None),
        ("22:00", None, "sleep"),
    ]
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 22.5)]

    # the planned 06:00 does not apply; at 22:00 the setback of the plan does
    await advance(hass, frozen, "2026-12-10T06:05:00+01:00")
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 22.5)
    await advance(hass, frozen, "2026-12-10T22:00:30+01:00")
    assert climate_calls.all()[-1] == (WOHNZIMMER, "preset", "sleep")


async def test_set_today_replaces_a_boost_and_a_preset_is_checked(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    await call(hass, "boost", {"entity_id": WOHNZIMMER})
    assert WOHNZIMMER in coordinator.data.overrides
    climate_calls.clear()
    await call(hass, "set_today", {"entity_id": WOHNZIMMER, "preset": "eco"})
    assert WOHNZIMMER not in coordinator.data.overrides
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "eco")]

    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "set_today", {"entity_id": WOHNZIMMER, "preset": "party"})
    assert err.value.translation_key == "unknown_preset"


async def test_set_tomorrow_holds_from_the_first_slot(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    climate_calls.clear()
    response = await call(
        hass, "set_tomorrow", {"entity_id": WOHNZIMMER, "temperature": 19.0}, return_response=True
    )
    assert response == {"date": "2026-12-11", "effective": False}  # tomorrow
    exception = coordinator.data.rooms[WOHNZIMMER].exceptions[date(2026, 12, 11)]
    assert [(s.start.strftime("%H:%M"), s.temperature, s.preset) for s in exception] == [
        ("06:00", 19.0, None),  # the first slot of the plan
        ("22:00", None, "sleep"),
    ]
    assert date(2026, 12, 10) not in coordinator.data.rooms[WOHNZIMMER].exceptions
    assert climate_calls.calls == []  # today is untouched


async def test_quick_actions_need_a_plan_and_one_target(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    await setup(hass, setup_heizplan)
    for service in ("set_today", "set_tomorrow"):
        with pytest.raises(ServiceValidationError) as err:
            await call(hass, service, {"entity_id": "climate.bad", "temperature": 20})
        assert err.value.translation_key == "no_plan"
        for data in ({}, {"temperature": 20.0, "preset": "eco"}):
            with pytest.raises(ServiceValidationError) as err:
                await call(hass, service, {"entity_id": WOHNZIMMER, **data})
            assert err.value.translation_key == "temperature_or_preset"
        with pytest.raises(probatio.Invalid):
            await call(hass, service, {"entity_id": WOHNZIMMER, "temperature": 50})
    # a thermostat that is offline cannot be asked for its presets: the preset is taken
    hass.states.async_set(WOHNZIMMER, "unavailable")
    await call(hass, "set_tomorrow", {"entity_id": WOHNZIMMER, "preset": "eco"})


async def test_set_today_with_nothing_left_of_today(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    await advance(hass, frozen, "2026-12-10T23:59:10+01:00")
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "set_today", {"entity_id": WOHNZIMMER, "temperature": 22.0})
    assert err.value.translation_key == "nothing_left_today"
    assert date(2026, 12, 10) not in coordinator.data.rooms[WOHNZIMMER].exceptions
    # tomorrow still works
    await call(hass, "set_tomorrow", {"entity_id": WOHNZIMMER, "temperature": 22.0})


async def test_set_today_is_not_effective_while_something_takes_precedence(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    coordinator = await setup(hass, setup_heizplan)
    data = {"entity_id": WOHNZIMMER, "temperature": 22.0}
    await coordinator.async_set_away(True)
    assert (await call(hass, "set_today", data, return_response=True))["effective"] is False
    await coordinator.async_set_away(False)
    assert (await call(hass, "set_today", data, return_response=True))["effective"] is True
    await coordinator.async_set_room_enabled(WOHNZIMMER, False)
    assert (await call(hass, "set_today", data, return_response=True))["effective"] is False
    await coordinator.async_set_room_enabled(WOHNZIMMER, True)
    hass.states.async_set(WOHNZIMMER, "unavailable")
    assert (await call(hass, "set_today", data, return_response=True))["effective"] is False


async def test_boost_until_next_change_is_at_most_a_day(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A plan that switches on Mondays only: the next change is days away."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    monday = [[{"t": "06:00", "temp": 21.0}], [], [], [], [], [], []]
    await setup_heizplan({WOHNZIMMER: {"enabled": True, "days": monday, "exceptions": {}}})
    response = await call(
        hass, "boost", {"entity_id": WOHNZIMMER, "until_next_change": True}, return_response=True
    )
    assert response == {"until": "2026-12-11T04:00:00+00:00"}
