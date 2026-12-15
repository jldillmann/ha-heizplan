"""Heat demand: target minus current temperature, and the temperature of a target."""

from __future__ import annotations

import pytest

from custom_components.heizplan.engine import (
    BLOCKED_DOOR,
    BLOCKED_HVAC_OFF,
    BLOCKED_NO_CALL_FOR_HEAT,
    BLOCKED_WINDOW,
    HEAT_OFF_THRESHOLD,
    HEAT_ON_THRESHOLD,
    HeatDemand,
    Target,
    heat_demand,
    needs_heat,
    target_temperature,
)

PRESETS = {"eco": 18.0, "sleep": 17.0}


def test_target_temperature() -> None:
    assert target_temperature(None, PRESETS) is None
    assert target_temperature(Target(temperature=21.5), PRESETS) == 21.5
    assert target_temperature(Target(preset="eco"), PRESETS) == 18.0
    assert target_temperature(Target(preset="boost"), PRESETS) is None  # not told
    assert target_temperature(Target(preset="eco"), {}) is None
    assert target_temperature(Target(preset="Eco"), PRESETS) == 18.0  # keys are lower case


def test_demand_is_target_minus_current() -> None:
    demand = heat_demand(
        Target(temperature=21.0), current=19.25, call_for_heat=True, hvac_action="heating"
    )
    assert demand == HeatDemand(19.25, 21.0, 21.0, 1.8, True)  # rounded to 0.1 K
    assert demand.as_dict() == {
        "current_temperature": 19.25,
        "target_temperature": 21.0,
        "demand": 1.8,
        "heating": True,
        "blocked_by": None,
        "preset_temperatures": {},
    }


def test_demand_of_a_preset() -> None:
    demand = heat_demand(Target(preset="eco"), current=16.0, preset_temperatures=PRESETS)
    assert (demand.target_temperature, demand.kelvin) == (18.0, 2.0)
    # the card shows the temperatures of the other presets of the plan with them
    assert demand.as_dict()["preset_temperatures"] == {"eco": 18.0, "sleep": 17.0}
    offline = heat_demand(Target(preset="eco"), online=False, preset_temperatures=PRESETS)
    assert offline.preset_temperatures == PRESETS


def test_demand_is_never_negative() -> None:
    assert heat_demand(Target(temperature=18.0), current=21.0).kelvin == 0.0


@pytest.mark.parametrize(
    ("case", "blocked_by"),
    [
        ({"hvac_on": False}, BLOCKED_HVAC_OFF),
        ({"window_open": True}, BLOCKED_WINDOW),
        ({"call_for_heat": False}, BLOCKED_NO_CALL_FOR_HEAT),  # summer mode of BT
        ({"online": False}, None),
    ],
)
def test_no_demand_when_there_is_nothing_to_heat(
    case: dict[str, object], blocked_by: str | None
) -> None:
    arguments: dict[str, object] = {
        "current": 18.0,
        "call_for_heat": True,
        "hvac_action": "heating",
        **case,
    }
    demand = heat_demand(Target(temperature=21.0), **arguments)  # type: ignore[arg-type]
    assert demand.kelvin == 0.0
    assert not demand.heating
    assert demand.blocked_by == blocked_by
    assert not needs_heat(demand, was_needed=True)
    assert demand.online == (case.get("online", True))
    if not demand.online:
        assert demand.goal is None


@pytest.mark.parametrize(
    ("hvac_action", "call_for_heat", "heating"),
    [
        pytest.param("heating", True, True, id="heating"),
        # the beta-test case: BT calls for heat (outdoor temperature), the room is satisfied
        pytest.param("idle", True, False, id="idle_with_call_for_heat"),
        pytest.param("heating", None, True, id="heating_without_call_for_heat"),
        pytest.param("off", True, False, id="action_off"),
        pytest.param("preheating", True, True, id="preheating"),
        # without hvac_action the room does not heat: call_for_heat is shared by all rooms
        pytest.param(None, True, False, id="no_action_with_call_for_heat"),
        pytest.param(None, None, False, id="no_action"),
        # summer mode beats everything
        pytest.param("heating", False, False, id="summer"),
        pytest.param(None, False, False, id="summer_fallback"),
    ],
)
def test_heating_follows_hvac_action(
    hvac_action: str | None, call_for_heat: bool | None, heating: bool
) -> None:
    demand = heat_demand(
        Target(temperature=21.0),
        current=20.0,
        call_for_heat=call_for_heat,
        hvac_action=hvac_action,
    )
    assert demand.heating is heating
    assert demand.kelvin == (0.0 if call_for_heat is False else 1.0)


def test_blocked_by_comes_from_better_thermostat() -> None:
    def blocked(**kwargs: object) -> str | None:
        return heat_demand(Target(temperature=21.0), current=20.0, **kwargs).blocked_by  # type: ignore[arg-type]

    # a room that is idle because its target is reached is not blocked
    assert blocked(call_for_heat=True, hvac_action="idle") is None
    # BT's own reason wins, also one Heizplan does not know
    assert blocked(blocked_by="window", window_open=False) == "window"
    assert blocked(blocked_by="calibration", call_for_heat=False) == "calibration"
    # derived without heating_blocked_by: off, then window, then summer mode
    assert blocked(hvac_on=False, window_open=True, call_for_heat=False) == BLOCKED_HVAC_OFF
    assert blocked(window_open=True, call_for_heat=False) == BLOCKED_WINDOW
    assert blocked(call_for_heat=False) == BLOCKED_NO_CALL_FOR_HEAT


@pytest.mark.parametrize(
    "blocked_by", ["door", "devices_released", "valve_maintenance", "startup", "window"]
)
def test_any_reason_of_better_thermostat_blocks_heating(blocked_by: str) -> None:
    demand = heat_demand(
        Target(temperature=21.0),
        current=18.0,
        call_for_heat=True,
        hvac_action="heating",
        blocked_by=blocked_by,
    )
    assert (demand.kelvin, demand.heating, demand.blocked_by) == (0.0, False, blocked_by)
    assert not needs_heat(demand, was_needed=True)


def test_summer_mode_from_blocked_by_alone() -> None:
    demand = heat_demand(
        Target(temperature=21.0), current=18.0, hvac_action="idle", blocked_by="no_call_for_heat"
    )
    assert (demand.kelvin, demand.heating, demand.blocked_by) == (0.0, False, "no_call_for_heat")


def test_unknown_current_temperature_is_no_demand_but_keeps_heating() -> None:
    demand = heat_demand(Target(temperature=21.0), hvac_action="heating")
    assert (demand.kelvin, demand.heating) == (0.0, True)


def test_unknown_preset_temperature_falls_back_to_the_setpoint() -> None:
    demand = heat_demand(Target(preset="boost"), current=19.0, setpoint=24.0)
    assert (demand.target_temperature, demand.goal) == (None, None)  # unknown
    assert demand.kelvin == 5.0
    # without a planned target (manual change, paused): what the thermostat is set to
    without = heat_demand(None, current=19.0, setpoint=20.0)
    assert (without.target_temperature, without.goal, without.kelvin) == (None, 20.0, 1.0)
    assert heat_demand(None, current=19.0).kelvin == 0.0
    # the planned target wins over the setpoint
    assert heat_demand(Target(temperature=21.0), current=19.0, setpoint=25.0).goal == 21.0


def test_needs_heat_with_hysteresis() -> None:
    def demand(current: float, *, action: str | None = "idle") -> HeatDemand:
        return heat_demand(
            Target(temperature=21.0), current=current, call_for_heat=True, hvac_action=action
        )

    # on from 0.5 K, or while the thermostat heats
    assert not needs_heat(demand(20.6), False)
    assert needs_heat(demand(20.5), False)
    assert needs_heat(demand(20.9, action="heating"), False)
    assert needs_heat(demand(21.5, action="heating"), False)
    # call_for_heat alone (outdoor temperature) is no need while hvac_action says idle
    assert not needs_heat(demand(20.9), False)
    # once on, it stays on down to 0.2 K and goes off below
    assert needs_heat(demand(20.7), True)
    assert needs_heat(demand(20.8), True)
    assert not needs_heat(demand(20.9), True)
    assert not needs_heat(demand(21.5), True)
    assert (HEAT_OFF_THRESHOLD, HEAT_ON_THRESHOLD) == (0.2, 0.5)


def test_open_door_blocks_heat_like_a_window() -> None:
    """Without heating_blocked_by an open door is no demand; the reason is "door"."""
    demand = heat_demand(
        Target(temperature=21.0), current=18.0, door_open=True, hvac_action="heating"
    )
    assert (demand.kelvin, demand.heating, demand.blocked_by) == (0.0, False, BLOCKED_DOOR)
    assert not needs_heat(demand, was_needed=True)
    # a window comes first, hvac off before both; BT's own reason always wins
    window = heat_demand(Target(temperature=21.0), current=18.0, door_open=True, window_open=True)
    assert window.blocked_by == BLOCKED_WINDOW
    off = heat_demand(Target(temperature=21.0), current=18.0, door_open=True, hvac_on=False)
    assert off.blocked_by == BLOCKED_HVAC_OFF
    own = heat_demand(Target(temperature=21.0), current=18.0, door_open=True, blocked_by="startup")
    assert own.blocked_by == "startup"
    # closed again: demand is back
    closed = heat_demand(Target(temperature=21.0), current=18.0, door_open=False)
    assert (closed.kelvin, closed.blocked_by) == (3.0, None)
