"""Heat demand: target minus current temperature, and the temperature of a target."""

from __future__ import annotations

import pytest

from custom_components.heizplan.engine import (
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
    demand = heat_demand(Target(temperature=21.0), current=19.25, call_for_heat=True)
    assert demand == HeatDemand(19.25, 21.0, 21.0, 1.8, True)  # rounded to 0.1 K
    assert demand.as_dict() == {
        "current_temperature": 19.25,
        "target_temperature": 21.0,
        "demand": 1.8,
        "call_for_heat": True,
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
    "case",
    [
        {"hvac_on": False},
        {"window_open": True},
        {"online": False},
    ],
)
def test_no_demand_when_there_is_nothing_to_heat(case: dict[str, object]) -> None:
    arguments: dict[str, object] = {"current": 18.0, "call_for_heat": True, **case}
    demand = heat_demand(Target(temperature=21.0), **arguments)  # type: ignore[arg-type]
    assert demand.kelvin == 0.0
    assert not demand.call_for_heat
    assert not needs_heat(demand, was_needed=True)
    assert demand.online == (case.get("online", True))
    if not demand.online:
        assert demand.goal is None


def test_unknown_current_temperature_is_no_demand_but_keeps_the_call_for_heat() -> None:
    demand = heat_demand(Target(temperature=21.0), call_for_heat=True)
    assert (demand.kelvin, demand.call_for_heat) == (0.0, True)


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
    def demand(current: float, *, call: bool | None = None) -> HeatDemand:
        return heat_demand(Target(temperature=21.0), current=current, call_for_heat=call)

    # on from 0.5 K, or with a call for heat
    assert not needs_heat(demand(20.6), False)
    assert needs_heat(demand(20.5), False)
    assert needs_heat(demand(20.9, call=True), False)
    assert not needs_heat(demand(20.9, call=None), False)
    # once on, it stays on down to 0.2 K and goes off below
    assert needs_heat(demand(20.7), True)
    assert needs_heat(demand(20.8), True)
    assert not needs_heat(demand(20.9), True)
    assert not needs_heat(demand(21.5), True)
    assert (HEAT_OFF_THRESHOLD, HEAT_ON_THRESHOLD) == (0.2, 0.5)
