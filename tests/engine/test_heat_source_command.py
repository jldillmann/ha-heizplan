"""Active control: what is sent when (pure, see heat_source/command.py)."""

from __future__ import annotations

from dataclasses import replace

import pytest

from custom_components.heizplan.heat_source.command import (
    DWELL,
    ECHO_MISSES,
    ECHO_WINDOW,
    FAULT_HOLD,
    LATE_ECHO,
    REPEAT,
    Command,
    Echo,
    Inputs,
    Status,
    Why,
    WriterState,
    command,
    payload,
    sent,
)
from custom_components.heizplan.heat_source.logic import FlowParams, Proposal, Reason

PARAMS = FlowParams()  # block_min 20, min_burn 10, lower_below 0.3 K, demand_min 0
DEMAND = Proposal(Reason.DEMAND, 45.0, ("climate.a",), 0.5, 0.5)
NONE = Proposal(Reason.NO_DEMAND)
IDLE = Inputs(flame=False, state_number=0, flow=40.0, flow_cap=75.0)


class Run:
    """Calls command() like the runtime does: remembers the state, marks sends."""

    def __init__(self, params: FlowParams = PARAMS) -> None:
        self.params = params
        self.state = WriterState()
        self.now = 1000.0

    def __call__(self, proposal: Proposal, inp: Inputs = IDLE, *, after: float = 0.0) -> Command:
        self.now += after
        cmd, self.state = command(proposal, inp, self.params, self.state, self.now)
        if cmd.send:
            self.state = sent(self.state, cmd, self.now)
        return cmd


def test_blocks_without_demand_and_repeats_every_two_minutes() -> None:
    run = Run()
    cmd = run(NONE)
    assert (cmd.status, cmd.send, payload(cmd)) == (Status.BLOCKED, True, (0.0, True))
    assert not run(NONE, after=REPEAT - 1).send
    assert run(NONE, after=1).send


def test_heats_at_once_when_nothing_was_decided_yet() -> None:
    run = Run()
    cmd = run(DEMAND)
    assert cmd.status is Status.HEATING
    # the first phase starts at least 10 K above the measured flow (40 + 10)
    assert payload(cmd) == (50.0, False)


def test_minimum_block_time_after_heating_and_rise_skips_it() -> None:
    run = Run()
    run(DEMAND)
    run(NONE, after=DWELL)  # no flame: blocks after the dwell
    assert run.state.phase == "block"
    cmd = run(DEMAND, after=DWELL)
    assert (cmd.status, cmd.why) == (Status.WAITING, Why.BLOCK_MIN)
    assert run(DEMAND, after=20 * 60 - DWELL).status is Status.HEATING
    run(NONE, after=DWELL)
    rise = replace(DEMAND, reason=Reason.RISE)
    assert run(rise, after=DWELL).status is Status.HEATING  # only the dwell for a rise


def test_switches_at_most_every_five_minutes() -> None:
    run = Run()
    run(DEMAND)
    cmd = run(NONE, after=60)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.DWELL)
    assert run(NONE, after=DWELL - 60).status is Status.BLOCKED
    cmd = run(DEMAND, after=60)
    assert (cmd.status, cmd.why) == (Status.WAITING, Why.DWELL)


def test_a_young_run_burns_its_minimum_and_demand_may_come_back() -> None:
    run = Run()  # min_burn 10 min
    run(DEMAND)
    young = replace(IDLE, flame=True, burning_for=4 * 60.0)
    cmd = run(NONE, young, after=DWELL)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.MIN_BURN)
    cmd = run(DEMAND, young, after=60)  # demand again meanwhile: just go on
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.DEMAND)
    old = replace(IDLE, flame=True, burning_for=10 * 60.0)
    assert run(NONE, old, after=10).status is Status.BLOCKED  # long enough: block
    off = Run(replace(PARAMS, min_burn=0.0))
    off(DEMAND)
    assert off(NONE, young, after=DWELL).status is Status.BLOCKED


def test_little_demand_left_lowers_the_flow_for_a_while() -> None:
    run = Run()  # lower_below 0.3 K, lower_max 15 min, min_burn 10 min
    run(DEMAND)  # 50 (floor 40 + 10)
    little = Proposal(Reason.DEMAND, 42.0, ("climate.a", "climate.b"), 0.2, 0.3)
    cmd = run(little, after=5 * 60)
    assert cmd.why is Why.DEMAND  # not in the first 10 minutes of a phase
    cmd = run(little, after=5 * 60)
    assert (cmd.why, cmd.flow) == (Why.LOWERED, PARAMS.flow_min)
    cmd = run(little, after=15 * 60)  # still not at the target: the normal flow again
    assert cmd.why is Why.DEMAND
    assert cmd.flow == PARAMS.flow_min + 5  # raised as any rise: 5 K per 10 minutes
    more = Proposal(Reason.DEMAND, 45.0, ("climate.a",), 0.5, 0.5)
    assert run(more, after=60).why is Why.DEMAND
    assert run(little, after=60).why is Why.LOWERED  # lowered again after more demand
    off = Run(replace(PARAMS, lower_below=0.0))
    off(DEMAND)
    assert off(little, after=20 * 60).why is Why.DEMAND


def test_minimum_demand_collects_until_enough_or_long_enough() -> None:
    run = Run(replace(PARAMS, demand_min=1.0, collect_time=20.0))
    small = Proposal(Reason.DEMAND, 42.0, ("climate.a",), 0.3, 0.3)
    cmd = run(small)
    assert (cmd.status, cmd.why) == (Status.WAITING, Why.COLLECT)
    two = Proposal(Reason.DEMAND, 42.0, ("climate.a", "climate.b"), 0.6, 1.1)
    assert run(two, after=60).status is Status.HEATING  # summed demand is enough
    run2 = Run(replace(PARAMS, demand_min=1.0, collect_time=20.0))
    run2(small)
    assert run2(small, after=20 * 60 - 1).why is Why.COLLECT
    assert run2(small, after=1).status is Status.HEATING  # waited long enough


def test_rises_are_limited_and_held_during_the_boilers_anti_cycle_time() -> None:
    run = Run()
    cold = replace(IDLE, flow=30.0)
    run(replace(DEMAND, flow=40.0), cold)  # 40 (floor 30 + 10)
    assert run.state.flow == 40.0
    hot = replace(DEMAND, flow=60.0)
    assert run(hot, cold, after=60).flow == 40.0  # a raise at most every 10 minutes
    assert run(hot, cold, after=10 * 60).flow == 45.0  # by 5 K
    anti_cycle = replace(cold, state_number=8)
    assert run(hot, anti_cycle, after=10 * 60).flow == 45.0  # not into S.8
    assert run(hot, replace(cold, state_number=1), after=1).flow == 50.0
    assert run(replace(DEMAND, flow=35.0), cold, after=1).flow == 35.0  # lower at once


def test_sent_flows_are_half_degrees_and_below_a_fractional_cap() -> None:
    run = Run()
    assert run(DEMAND, replace(IDLE, flow=41.3)).flow == 51.5  # 41.3 + 10, rounded
    capped = Run()
    assert capped(replace(DEMAND, flow=60.0), replace(IDLE, flow_cap=49.8)).flow == 49.5
    near = Run()
    assert near(replace(DEMAND, flow=47.26), replace(IDLE, flow=30.0, flow_cap=47.3)).flow == 47.0


def test_flow_stays_within_the_cap_and_the_minimum() -> None:
    run = Run()
    capped = replace(IDLE, flow=70.0, flow_cap=55.0)
    assert run(replace(DEMAND, flow=60.0), capped).flow == 55.0
    run2 = Run()
    assert run2(replace(DEMAND, flow=20.0), replace(IDLE, flow=None)).flow == PARAMS.flow_min


def test_fail_safe_sends_nothing_and_a_long_pause_starts_afresh() -> None:
    run = Run()
    run(DEMAND)
    cmd = run(DEMAND, replace(IDLE, hold="disconnected"), after=30)
    assert (cmd.status, cmd.why, cmd.send) == (Status.SILENT, "disconnected", False)
    run(DEMAND, replace(IDLE, hold="disconnected"), after=6 * 60)
    cmd = run(NONE, after=1)  # after more than 5 minutes silent: no dwell, no ramp
    assert cmd.status is Status.BLOCKED
    assert run(NONE, replace(IDLE, state_number=34)).status is Status.SILENT  # frost


def test_boiler_fault_blocks_and_holds() -> None:
    run = Run()
    run(DEMAND)
    cmd = run(DEMAND, replace(IDLE, state_number=54), after=60)
    assert (cmd.status, cmd.why, cmd.blocked) == (Status.FAULT, Why.BOILER_FAULT, True)
    assert run(DEMAND, after=FAULT_HOLD - 120).status is Status.FAULT
    assert run(DEMAND, after=120).status is Status.HEATING


def test_echo_is_matched_once_and_misses_count() -> None:
    echo = Echo().sending(45.0, False, 100.0)
    ours, echo = echo.seen(45.0, False, 101.0)
    assert ours
    ours, echo = echo.seen(45.0, False, 102.0)  # the same again: someone else
    assert not ours
    echo = echo.sending(0.0, True, 200.0)
    assert not echo.seen(45.0, False, 201.0)[0]  # other content: foreign
    late = echo.expire(200.0 + ECHO_WINDOW + 1)
    assert late.misses == 1
    ours, late = late.seen(0.0, True, 200.0 + ECHO_WINDOW + 1)  # late, still ours ...
    assert ours
    assert late.misses == 0  # ... and writing works
    assert not late.seen(0.0, True, 230.0)[0]  # a room controller repeating it: foreign
    assert not Echo().sending(0.0, True, 300.0).seen(0.0, True, 300.0 + LATE_ECHO + 1)[0]
    # a half degree step: the boiler takes 51.5 for 51.3
    assert Echo().sending(51.5, False, 0.0).seen(51.5, False, 1.0)[0]
    unsent = Echo().sending(45.0, False, 400.0).unsent(400.0)
    assert unsent.pending is None
    assert not unsent.seen(45.0, False, 401.0)[0]
    for at in range(ECHO_MISSES):
        echo = echo.sending(0.0, True, 300.0 + at * REPEAT).expire(301.0 + at * REPEAT + 20)
    assert echo.broken


@pytest.mark.parametrize("flow", [None, 45.0])
def test_payload(flow: float | None) -> None:
    cmd = Command(Status.HEATING, Why.DEMAND, flow=flow, blocked=flow is None)
    assert payload(cmd) == ((0.0, True) if flow is None else (45.0, False))


def test_ramp_is_configurable_and_the_command_says_what_changed_the_flow() -> None:
    run = Run()
    cold = replace(IDLE, flow=30.0)
    cmd = run(replace(DEMAND, flow=40.0), cold)
    assert (cmd.flow, cmd.adjusted) == (40.0, None)
    cmd = run(replace(DEMAND, flow=49.0), cold, after=10 * 60)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (45.0, "ramp", 40.0)
    run2 = Run()
    cmd = run2(replace(DEMAND, flow=42.0), replace(IDLE, flow=41.3))
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (51.5, "start", 51.3)
    free = Run(replace(PARAMS, ramp_step=0.0))
    free(replace(DEMAND, flow=40.0), cold)
    assert free(replace(DEMAND, flow=60.0), cold, after=1).flow == 60.0  # not limited
    slow = Run(replace(PARAMS, ramp_step=2.0, ramp_every=5.0))
    slow(replace(DEMAND, flow=40.0), cold)
    assert slow(replace(DEMAND, flow=60.0), cold, after=4 * 60).flow == 40.0
    assert slow(replace(DEMAND, flow=60.0), cold, after=60).flow == 42.0


def test_adjusted_names_the_lockout_the_cap_and_the_held_ramp() -> None:
    run = Run()
    cold = replace(IDLE, flow=30.0)
    run(replace(DEMAND, flow=40.0), cold)
    cmd = run(replace(DEMAND, flow=50.0), replace(cold, state_number=7), after=10 * 60)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (40.0, "lockout", 40.0)
    cmd = run(replace(DEMAND, flow=50.0), cold, after=1)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (45.0, "ramp", 40.0)
    cmd = run(replace(DEMAND, flow=50.0), cold, after=60)  # held until the next raise
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (45.0, "ramp", 45.0)
    capped = Run()
    cmd = capped(replace(DEMAND, flow=62.5), replace(IDLE, flow=55.0, flow_cap=62.3))
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (62.0, "limit", None)  # not "start"
    free = Run(replace(PARAMS, ramp_step=0.0))
    free(replace(DEMAND, flow=40.0), cold)
    cmd = free(replace(DEMAND, flow=60.0), replace(cold, state_number=8), after=1)
    assert cmd.adjusted == "lockout"  # no ramp limit, but still not into the lockout
