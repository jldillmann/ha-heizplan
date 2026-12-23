"""Active control: what is sent when (pure, see heat_source/command.py)."""

from __future__ import annotations

from dataclasses import replace

import pytest

from custom_components.heizplan.heat_source.command import (
    CHANGE_GAP,
    DEMAND_GAP,
    DWELL,
    ECHO_MISSES,
    ECHO_REPEATS,
    ECHO_WINDOW,
    FAULT_HOLD,
    LATE_ECHO,
    REPEAT,
    RISE_GAP,
    Command,
    Echo,
    Heard,
    Inputs,
    Status,
    Why,
    WriterState,
    command,
    payload,
    sent,
)
from custom_components.heizplan.heat_source.logic import FlowParams, Proposal, Reason

PARAMS = FlowParams()  # block_min 20, min_burn 10, demand_min 0, not lowered, no early rise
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

    def ends(self, inp: Inputs = IDLE, *, after: float) -> Command:
        """The demand ends now; the command once that is taken seriously."""
        self(NONE, inp, after=after - DEMAND_GAP)
        return self(NONE, inp, after=DEMAND_GAP)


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


def test_start_floor_only_pushes_cold_water_and_not_far() -> None:
    mild = replace(DEMAND, flow=32.0)
    cmd = Run()(mild, replace(IDLE, flow=55.0))  # still hot from the last run: no push
    assert (cmd.flow, cmd.adjusted) == (32.0, None)
    cmd = Run()(mild, replace(IDLE, flow=30.0))
    assert (cmd.flow, cmd.adjusted) == (37.0, "start")  # not 40: at most 5 K above


def test_minimum_block_time_after_heating_and_rise_skips_it() -> None:
    run = Run()
    run(DEMAND)
    run.ends(after=DWELL)  # no flame: blocks after the dwell
    assert run.state.phase == "block"
    cmd = run(DEMAND, after=DWELL)
    assert (cmd.status, cmd.why) == (Status.WAITING, Why.BLOCK_MIN)
    assert run(DEMAND, after=20 * 60 - DWELL).status is Status.HEATING
    run.ends(after=DWELL)
    rise = replace(DEMAND, reason=Reason.RISE)
    assert run(rise, after=DWELL).status is Status.HEATING  # only the dwell for a rise


def test_switches_at_most_every_five_minutes() -> None:
    run = Run()
    run(DEMAND)
    cmd = run(NONE, after=60)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.ENDING)
    cmd = run(NONE, after=DEMAND_GAP)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.DWELL)
    assert run(NONE, after=DWELL - 60 - DEMAND_GAP).status is Status.BLOCKED
    cmd = run(DEMAND, after=60)
    assert (cmd.status, cmd.why) == (Status.WAITING, Why.DWELL)


def test_a_young_run_burns_its_minimum_and_demand_may_come_back() -> None:
    run = Run()  # min_burn 10 min
    run(DEMAND)
    young = replace(IDLE, flame=True, burning_for=4 * 60.0)
    cmd = run.ends(young, after=DWELL)
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.MIN_BURN)
    cmd = run(DEMAND, young, after=60)  # demand again meanwhile: just go on
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.DEMAND)
    old = replace(IDLE, flame=True, burning_for=10 * 60.0)
    assert run.ends(old, after=DEMAND_GAP).status is Status.BLOCKED  # long enough: block
    off = Run(replace(PARAMS, min_burn=0.0))
    off(DEMAND)
    assert off.ends(young, after=DWELL).status is Status.BLOCKED


def test_little_demand_left_lowers_the_flow_for_a_while() -> None:
    params = replace(PARAMS, lower_below=0.3)  # lower_max 15 min, min_burn 10 min
    run = Run(params)
    run(replace(DEMAND, total=0.6))  # 50 (floor 40 + 10)
    little = Proposal(Reason.DEMAND, 42.0, ("climate.a", "climate.b"), 0.2, 0.3)
    cmd = run(little, after=5 * 60)
    assert cmd.why is Why.DEMAND  # not in the first 10 minutes of a phase
    young = replace(IDLE, flame=True, burning_for=60.0)
    assert run(little, young, after=5 * 60).why is Why.DEMAND  # would end a young run
    cmd = run(little)
    assert (cmd.why, cmd.flow) == (Why.LOWERED, PARAMS.flow_min)
    cmd = run(little, after=15 * 60)  # still not at the target: the normal flow again
    assert cmd.why is Why.DEMAND
    assert cmd.flow == PARAMS.flow_min + 5  # raised as any rise: 5 K per 10 minutes
    more = Proposal(Reason.DEMAND, 45.0, ("climate.a",), 0.5, 0.5)
    assert run(more, after=60).why is Why.DEMAND
    assert run(little, after=60).why is Why.LOWERED  # lowered again after more demand
    small = Run(params)  # little demand from the start is the normal case, not the end
    small(replace(DEMAND, total=0.5))
    assert small(little, after=20 * 60).why is Why.DEMAND
    off = Run()  # default: off
    off(replace(DEMAND, total=5.0))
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
    assert run(DEMAND, replace(IDLE, flow=39.3)).flow == 49.5  # 39.3 + 10, rounded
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


def test_repeated_and_crossing_echoes_are_ours() -> None:
    echo = Echo().sending(54.0, False, 100.0).sending(53.0, False, 100.0 + CHANGE_GAP)
    for at, flow in ((111.0, 54.0), (111.5, 53.0), (114.0, 53.0), (115.0, 54.0)):
        whose, echo = echo.seen(flow, False, at)
        assert whose is Heard.OURS
    assert (echo.misses, echo.strays) == (0, ())
    late, _ = Echo().sending(45.0, False, 0.0).seen(45.0, False, LATE_ECHO)
    assert late is Heard.OURS
    # a half degree step: the boiler takes 51.5 for 51.3
    assert Echo().sending(51.3, False, 0.0).seen(51.5, False, 1.0)[0] is Heard.OURS


def test_a_room_controller_shows_by_its_second_message() -> None:
    echo = Echo().sending(45.0, False, 100.0)
    whose, echo = echo.seen(45.0, False, 100.5)
    whose, echo = echo.seen(0.0, True, 103.0)
    assert whose is Heard.STRAY  # one alone may be anything
    assert echo.seen(0.0, True, 113.0)[0] is Heard.FOREIGN
    assert echo.seen(0.0, True, 103.0 + 61)[0] is Heard.STRAY  # long after
    # the same content as ours, repeated every 10 s
    echo = Echo().sending(0.0, True, 100.0)
    heard = []
    for at in range(101, 142, 10):
        whose, echo = echo.seen(0.0, True, float(at))
        heard.append(whose)
    assert heard[:2] == [Heard.OURS, Heard.OURS]
    assert Heard.FOREIGN in heard[:4]
    assert not Echo().sending(0.0, True, 0.0).unsent(0.0).sends
    assert Echo().sending(0.0, True, 0.0).seen(0.0, True, LATE_ECHO + 1)[0] is Heard.STRAY
    assert ECHO_REPEATS < 2 * 10  # else a controller with our content stays hidden


def test_missing_echoes_count_only_while_values_arrive() -> None:
    echo = Echo()
    for n in range(ECHO_MISSES):  # ebusd is away: no values either
        echo = echo.sending(0.0, True, n * REPEAT).expire(n * REPEAT + 60, heard_at=-5.0)
    assert not echo.broken
    echo = Echo()
    for n in range(ECHO_MISSES):  # values arrive, echoes do not
        at = n * REPEAT
        echo = echo.sending(0.0, True, at).expire(at + ECHO_WINDOW, heard_at=at + 5)
        assert echo.misses == n  # not before the window is over
        echo = echo.expire(at + 30, heard_at=at + 25)
        echo = echo.expire(at + 40, heard_at=at + 35)  # counted once
    assert echo.broken
    assert not echo.restarted().broken
    assert echo.seen(0.0, True, 2 * REPEAT + 45)[1].misses == 0  # late, but it works


def test_a_change_waits_a_moment_after_the_last_send() -> None:
    run = Run()
    cold = replace(IDLE, flow=30.0)
    assert run(DEMAND, cold).send
    lower = replace(DEMAND, flow=38.0)
    assert not run(lower, cold, after=CHANGE_GAP - 1).send
    assert run(lower, cold, after=1).send


def test_short_gaps_in_the_demand_do_not_block() -> None:
    run = Run()
    run(DEMAND)
    cmd = run(NONE, after=DWELL)  # one room is done, the next starts a moment later
    assert (cmd.status, cmd.why) == (Status.HEATING, Why.ENDING)
    assert run(DEMAND, after=DEMAND_GAP - 1).why is Why.DEMAND
    # a planned rise: Better Thermostat reports the heating only later
    rise = Run()
    rise(replace(DEMAND, reason=Reason.RISE))
    assert rise(NONE, after=30 * 60).why is Why.ENDING
    assert rise(NONE, after=RISE_GAP - 1).why is Why.ENDING
    assert rise(NONE, after=1).status is Status.BLOCKED


def test_unreachable_rooms_do_not_end_or_forbid_heating() -> None:
    lost = replace(IDLE, uncertain=True)
    run = Run()
    run(DEMAND)
    cmd = run(NONE, lost, after=9 * 60)
    assert (cmd.status, cmd.why, cmd.flow) == (Status.HEATING, Why.WAIT_ROOMS, 50.0)
    assert run(DEMAND, after=20).why is Why.DEMAND
    # after a restart nothing is known yet: do not block, send nothing
    fresh = Run()
    cmd = fresh(NONE, lost)
    assert (cmd.status, cmd.why, cmd.send) == (Status.SILENT, Why.WAIT_ROOMS, False)
    assert fresh(DEMAND, lost, after=30).status is Status.HEATING
    # blocked already: that stays
    idle = Run()
    idle(NONE)
    assert idle(NONE, lost, after=30).status is Status.BLOCKED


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
    cmd = run2(replace(DEMAND, flow=47.0), replace(IDLE, flow=41.3))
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


def test_the_flow_falls_slowly_while_the_burner_runs() -> None:
    run = Run()  # 1 K every 10 min
    cold = replace(IDLE, flow=30.0)
    run(replace(DEMAND, flow=50.0), cold)
    lower = replace(DEMAND, flow=40.0)

    def burns(minutes: float) -> Inputs:
        return replace(cold, flow=50.0, flame=True, burning_for=minutes * 60)

    cmd = run(lower, burns(9), after=60)  # 40 + 5 K is below the water: it would stop
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (50.0, "fall", 50.0)
    cmd = run(lower, burns(10), after=60)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (49.0, "fall", 50.0)
    assert run(lower, burns(19), after=9 * 60).flow == 49.0
    assert run(lower, burns(20), after=60).flow == 48.0
    assert run(replace(DEMAND, flow=47.5), burns(30), after=600).flow == 47.5  # not below
    assert run(lower, replace(burns(31), flow_cap=45.0), after=60).flow == 45.0  # caps win
    assert run(lower, cold, after=60).flow == 40.0  # no flame, nothing to end: at once
    free = Run(replace(PARAMS, fall_step=0.0))
    free(replace(DEMAND, flow=50.0), cold)
    assert free(lower, burns(1), after=60).flow == 40.0


def test_the_minimum_demand_releases_but_does_not_end_heating() -> None:
    params = replace(PARAMS, demand_min=1.0)
    little = replace(DEMAND, total=0.5)
    collected = Run(params)
    collected(little)
    assert collected(little, after=20 * 60).status is Status.HEATING
    assert collected(NONE, after=15 * 60).why is Why.ENDING
    assert collected(little, after=5).status is Status.HEATING  # not collected again
    falling = Run(params)
    falling(replace(DEMAND, total=1.2))
    assert falling(little, after=10 * 60).status is Status.HEATING
    offline = replace(IDLE, uncertain=True)
    assert falling(little, offline, after=60).status is Status.HEATING


def test_lowering_goes_on_when_the_burner_starts_anew() -> None:
    little = replace(DEMAND, flow=42.0, total=0.3)
    young = replace(IDLE, flame=True, burning_for=30.0)
    run = Run(replace(PARAMS, lower_below=0.3))
    run(replace(DEMAND, total=2.0))
    assert run(little, after=15 * 60).why is Why.LOWERED
    assert run(little, young, after=5 * 60).why is Why.LOWERED


def test_the_flow_falls_at_once_down_to_the_water() -> None:
    run = Run()
    run(replace(DEMAND, flow=60.0), replace(IDLE, flow=60.0))
    burning = replace(IDLE, flow=42.0, flame=True, burning_for=60.0)
    # colder water: the burner goes on with the new setpoint, no need to heat to the old one
    assert run(replace(DEMAND, flow=45.0), burning, after=60).flow == 45.0
    cmd = run(replace(DEMAND, flow=35.0), burning, after=60)
    assert (cmd.flow, cmd.adjusted) == (42.0, "fall")  # down to the water


def test_control_that_begins_in_a_burner_run_does_not_end_it() -> None:
    burning = replace(IDLE, flow=53.0, flame=True, burning_for=None)
    assert Run()(replace(DEMAND, flow=45.0), burning).flow == 53.0
    assert Run()(replace(DEMAND, flow=45.0), replace(burning, flow_cap=48.0)).flow == 48.0


def test_lowering_lets_the_boiler_throttle() -> None:
    run = Run(replace(PARAMS, lower_below=0.3))
    run(replace(DEMAND, flow=50.0, total=2.0), replace(IDLE, flow=48.0))
    burning = replace(IDLE, flow=48.0, flame=True, burning_for=30 * 60.0)
    cmd = run(replace(DEMAND, flow=42.0, total=0.3), burning, after=15 * 60)
    assert (cmd.why, cmd.flow) == (Why.LOWERED, 48.0)  # not 30: that would end the run


def test_a_limit_is_named_when_it_decides() -> None:
    run = Run()
    run(replace(DEMAND, flow=60.0), replace(IDLE, flow=58.0))
    burning = replace(IDLE, flow=58.0, flame=True, burning_for=60.0, flow_cap=52.3)
    cmd = run(replace(DEMAND, flow=45.0), burning, after=60)
    assert (cmd.flow, cmd.adjusted) == (52.0, "limit")


def test_a_planned_rise_that_came_shortens_the_block() -> None:
    """Without early heating the demand comes after the rise, as normal demand."""

    def blocked() -> tuple[Run, float]:
        run = Run()
        run(DEMAND)
        run.ends(after=30 * 60)
        return run, run.now

    run, since = blocked()
    risen = replace(IDLE, rose_at=since + 60)
    assert run(DEMAND, risen, after=DWELL - 1).why is Why.DWELL
    assert run(DEMAND, risen, after=1).status is Status.HEATING
    # Better Thermostat reports the demand late: the rise may be just before the block
    run, since = blocked()
    just_before = replace(IDLE, rose_at=since - DEMAND_GAP / 2)
    assert run(DEMAND, just_before, after=DWELL).status is Status.HEATING
    run, since = blocked()
    earlier = replace(IDLE, rose_at=since - DEMAND_GAP - 60)  # that rise was heated already
    assert run(DEMAND, earlier, after=DWELL).why is Why.BLOCK_MIN
