"""Active control: what is sent when (pure, see heat_source/command.py)."""

from __future__ import annotations

from dataclasses import replace

import pytest

from custom_components.heizplan.heat_source.command import (
    DWELL,
    ECHO_MISSES,
    ECHO_WINDOW,
    FAULT_HOLD,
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

PARAMS = FlowParams()  # block_min 20 min, run_out 5 min, demand_min 0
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


def test_a_burning_flame_runs_out_and_demand_may_come_back() -> None:
    run = Run()
    burning = replace(IDLE, flame=True)
    run(DEMAND, after=0)
    cmd = run(NONE, burning, after=DWELL)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.RUN_OUT)
    cmd = run(DEMAND, burning, after=120)  # demand again while running out: just go on
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.DEMAND)
    run(NONE, burning, after=10)
    assert run(NONE, burning, after=4 * 60).why is Why.RUN_OUT
    assert run(NONE, burning, after=61).status is Status.BLOCKED  # at most 5 minutes
    no_run_out = Run(replace(PARAMS, run_out=0.0))
    no_run_out(DEMAND)
    assert no_run_out(NONE, burning, after=DWELL).status is Status.BLOCKED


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
    assert not echo.seen(0.0, True, 200.0 + ECHO_WINDOW + 1)[0]  # too late
    for at in range(ECHO_MISSES):
        echo = echo.sending(0.0, True, 300.0 + at * REPEAT).expire(301.0 + at * REPEAT + 20)
    assert echo.broken


@pytest.mark.parametrize("flow", [None, 45.0])
def test_payload(flow: float | None) -> None:
    cmd = Command(Status.HEATING, Why.DEMAND, flow=flow, blocked=flow is None)
    assert payload(cmd) == ((0.0, True) if flow is None else (45.0, False))
