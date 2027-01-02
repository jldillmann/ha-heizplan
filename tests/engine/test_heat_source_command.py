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
    PAUSE_PER_RUN,
    REPEAT,
    RISE_GAP,
    SOFT_MAX,
    Command,
    Echo,
    Heard,
    Inputs,
    Status,
    Why,
    WriterState,
    blocking,
    command,
    ends_at,
    payload,
    resume,
    sent,
)
from custom_components.heizplan.heat_source.logic import FlowParams, Proposal, Reason

PARAMS = FlowParams()  # block_min 20, min_burn 10, soft_start 15, no pause after a run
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
    assert payload(cmd) == (45.0, False)  # as proposed: the water (40) is warm enough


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


def test_sent_flows_are_half_degrees_and_below_a_fractional_cap() -> None:
    run = Run()
    assert run(DEMAND, replace(IDLE, flow=20.3)).flow == 35.5  # 20.3 + 15, rounded
    capped = Run()
    assert capped(replace(DEMAND, flow=60.0), replace(IDLE, flow_cap=49.8)).flow == 49.5
    near = Run()
    assert near(replace(DEMAND, flow=47.26), replace(IDLE, flow_cap=47.3)).flow == 47.0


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
    assert (cmd.status, cmd.why, cmd.flow) == (Status.HEATING, Why.WAIT_ROOMS, 45.0)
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


def test_control_that_begins_in_a_burner_run_does_not_end_it() -> None:
    burning = replace(IDLE, flow=53.0, flame=True, burning_for=None)
    assert Run()(replace(DEMAND, flow=45.0), burning).flow == 53.0
    assert Run()(replace(DEMAND, flow=45.0), replace(burning, flow_cap=48.0)).flow == 48.0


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


def burning(water: float, minutes: float = 1.0, **changes: object) -> Inputs:
    """The burner has burnt for ``minutes`` and the water is ``water``."""
    base = Inputs(flame=True, state_number=4, flow=water, flow_now=water, flow_cap=75.0)
    return replace(base, burning_for=minutes * 60, **changes)


def test_a_run_starts_softly_and_follows_the_water() -> None:
    run = Run()
    hot = replace(DEMAND, flow=50.0)
    cmd = run(hot, replace(IDLE, flow=20.0))
    assert (cmd.flow, cmd.adjusted) == (35.0, "soft")  # 15 K above the water
    assert run(hot, replace(IDLE, flow=18.0), after=60).flow == 35.0  # chosen once per run
    assert run(hot, burning(30.0), after=60).flow == 35.0
    cmd = run(hot, burning(38.7), after=60)
    assert (cmd.flow, cmd.adjusted) == (37.5, "soft")  # 1 K below the water, half degrees
    assert run(hot, burning(36.0), after=60).flow == 37.5  # never back
    cmd = run(hot, burning(54.0), after=60)
    assert (cmd.flow, cmd.adjusted) == (50.0, None)  # there: the boiler stops at 55
    warm = Run()
    assert warm(hot, replace(IDLE, flow=36.0)).flow == 50.0  # warm water needs no soft start
    off = Run(replace(PARAMS, soft_start=0.0))
    assert off(hot, replace(IDLE, flow=20.0)).flow == 50.0


def test_a_soft_start_ends_without_readings_and_after_a_while() -> None:
    hot = replace(DEMAND, flow=50.0)
    blind = Run()
    blind(hot, replace(IDLE, flow=20.0))
    # nothing to follow: the run must not end at 35 + 5
    assert blind(hot, burning(30.0, flow_now=None), after=60).flow == 50.0
    slow = Run()
    slow(hot, replace(IDLE, flow=20.0))
    slow(hot, burning(33.0, 1), after=60)
    assert slow(hot, burning(36.0, 30), after=SOFT_MAX - 61).flow == 35.0
    assert slow(hot, burning(36.0, 31), after=60).flow == 50.0  # the boiler may give more


def test_the_flow_is_never_lowered_while_the_burner_burns() -> None:
    run = Run()
    run(replace(DEMAND, flow=55.0), replace(IDLE, flow=45.0))
    less = replace(DEMAND, flow=48.0)
    cmd = run(less, burning(52.0), after=60)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (55.0, "hold", 55.0)
    assert run(less, burning(52.0, flow_cap=50.0), after=60).flow == 50.0  # caps win
    cmd = run(less, replace(IDLE, flow=52.0, state_number=7), after=60)
    assert (cmd.flow, cmd.adjusted) == (48.0, None)  # burner off: at once


def test_no_raise_during_the_boilers_anti_cycle_time() -> None:
    run = Run()
    run(replace(DEMAND, flow=40.0), replace(IDLE, flow=35.0))
    run(replace(DEMAND, flow=40.0), burning(42.0), after=60)
    more = replace(DEMAND, flow=50.0)
    cmd = run(more, replace(IDLE, state_number=8), after=60)
    assert (cmd.flow, cmd.adjusted, cmd.basis) == (40.0, "lockout", 40.0)
    assert run(more, replace(IDLE, state_number=0), after=60).flow == 50.0
    capped = Run()
    cmd = capped(replace(DEMAND, flow=62.5), replace(IDLE, flow=55.0, flow_cap=62.3))
    assert (cmd.flow, cmd.adjusted) == (62.0, "limit")


PAUSE = replace(PARAMS, run_pause=45.0)  # rooms below 1 K do not wait
WARM = replace(IDLE, state_number=8, flow=45.0)


def paused(params: FlowParams = PAUSE, minutes: float = 15.0) -> tuple[Run, Command]:
    """A run of ``minutes`` has just ended while a room still needs heat."""
    run = Run(params)
    run(DEMAND)
    run(DEMAND, burning(42.0, 0), after=60)
    run(DEMAND, burning(50.0, minutes), after=minutes * 60)
    return run, run(DEMAND, WARM, after=5)


def test_the_burner_pauses_after_a_run_although_rooms_need_heat() -> None:
    run, cmd = paused()
    assert (cmd.status, cmd.why, payload(cmd)) == (Status.WAITING, Why.RUN_PAUSE, (0.0, True))
    assert run(DEMAND, after=45 * 60 - 1).why is Why.RUN_PAUSE
    cmd = run(DEMAND, replace(IDLE, flow=25.0), after=1)
    assert (cmd.status, cmd.flow, cmd.adjusted) == (Status.HEATING, 40.0, "soft")  # a new run
    # off, or the run was too short to warm the radiators
    assert paused(PARAMS)[1].status is Status.HEATING
    assert paused(minutes=4)[1].status is Status.HEATING
    # a short run brings little heat: a shorter pause
    short, cmd = paused(minutes=6)
    assert cmd.why is Why.RUN_PAUSE
    assert short(DEMAND, after=PAUSE_PER_RUN * 6 * 60 + 60).status is Status.HEATING


def test_rooms_that_lack_much_and_planned_rises_do_not_wait() -> None:
    much = replace(DEMAND, kelvin=0.3, needs=((22.0, 0.3), (18.0, 1.0)))  # not the deciding one
    run, _ = paused()
    assert run(much, after=60).why is Why.RUN_PAUSE  # still the five minutes
    assert run(much, after=DWELL).status is Status.HEATING
    run, _ = paused()
    risen = replace(IDLE, rose_at=run.now + 600)
    assert run(DEMAND, risen, after=600).status is Status.HEATING
    run, _ = paused()
    before = replace(IDLE, rose_at=run.now - 60)  # that rise had its run already
    assert run(DEMAND, before, after=600).why is Why.RUN_PAUSE
    run = Run(PAUSE)
    run(much)
    run(much, burning(42.0, 0), after=60)
    run(much, burning(50.0, 15), after=15 * 60)
    assert run(much, WARM, after=5).status is Status.HEATING  # no pause at all


def test_the_end_of_the_demand_ends_the_pause_too() -> None:
    run, _ = paused()
    assert run(NONE, after=10 * 60).why is Why.RUN_PAUSE  # perhaps only a gap
    cmd = run(NONE, after=DEMAND_GAP)
    assert (cmd.status, cmd.why, cmd.blocked) == (Status.BLOCKED, Why.NO_DEMAND, True)
    # the block after heating counts from the end of the run, and the pause goes on: the
    # radiators are still warm when the next thermostat asks
    assert run(DEMAND, after=7 * 60).why is Why.BLOCK_MIN
    assert run(DEMAND, after=2 * 60).why is Why.RUN_PAUSE
    much = replace(DEMAND, needs=((20.0, 1.0),))
    assert run(much, after=1).status is Status.HEATING
    run, _ = paused()
    assert run(NONE, replace(IDLE, uncertain=True), after=600).why is Why.RUN_PAUSE
    run, _ = paused()
    assert run(DEMAND, replace(IDLE, state_number=54), after=60).status is Status.FAULT


def test_a_burner_that_ignores_the_pause_does_not_prolong_it() -> None:
    """In the dry run another controller goes on heating."""
    run, _ = paused()
    assert run(DEMAND, burning(45.0, 0), after=10 * 60).why is Why.RUN_PAUSE
    assert run(DEMAND, WARM, after=10 * 60).why is Why.RUN_PAUSE
    assert run(DEMAND, after=25 * 60).status is Status.HEATING


@pytest.mark.parametrize("reason", ["ending", "wait_rooms", "min_burn"])
def test_a_soft_start_goes_on_when_the_demand_ends(reason: str) -> None:
    run = Run()
    hot = replace(DEMAND, flow=50.0)
    run(hot, replace(IDLE, flow=20.0))
    run(hot, burning(30.0, 0), after=5)
    run(hot, burning(36.0, 5), after=300)
    if reason == "min_burn":
        run(NONE, burning(37.0, 5.5), after=30)
    for step in range(1, 7):
        water = 37.0 + 2 * step
        after = 30.0 if reason == "min_burn" else 9.0
        cmd = run(
            NONE, burning(water, 5.5 + step / 2, uncertain=reason == "wait_rooms"), after=after
        )
        assert cmd.flow is not None
        assert cmd.flow >= water - 1.5  # the boiler stops at 5 K above it
    assert cmd.why == reason


def test_a_pause_never_ends_into_heating_without_demand() -> None:
    run, _ = paused()
    run(NONE, after=45 * 60 - 30)  # the demand ends just before the pause does
    assert run(NONE, after=31).blocked
    cmd = run(NONE, after=30)
    assert (cmd.why, cmd.blocked) == (Why.NO_DEMAND, True)
    run, _ = paused()
    assert run(NONE, replace(IDLE, uncertain=True), after=46 * 60).blocked
    # the demand ends right after the pause: still five minutes until the next switch
    run, _ = paused()
    assert run(DEMAND, after=45 * 60).status is Status.HEATING
    run(NONE, after=30)
    assert run(NONE, after=DEMAND_GAP).why is Why.DWELL
    # no pause right after heating was released either
    run = Run(PAUSE)
    run(NONE, burning(40.0, 10))
    run(DEMAND, burning(41.0, 11), after=60)
    assert run(DEMAND, WARM, after=60).status is Status.HEATING


def restarted(run: Run, away: float) -> Run:
    """``run`` after a restart of ``away`` seconds: only the pause or block is known."""
    block = blocking(run.state)
    assert block is not None
    run.now += away
    run.state = resume(block, run.params, run.now)
    return run


def test_a_pause_goes_on_after_a_restart() -> None:
    run = restarted(paused()[0], 600)
    assert run(DEMAND).why is Why.RUN_PAUSE
    assert ends_at(run(DEMAND), run.state, PAUSE) == run.now + 35 * 60
    assert run(DEMAND, after=35 * 60 - 1).why is Why.RUN_PAUSE
    assert run(DEMAND, after=1).status is Status.HEATING
    much = replace(DEMAND, needs=((20.0, 1.0),))
    assert restarted(paused()[0], 600)(much).status is Status.HEATING
    # rooms not known yet, or without demand: blocked as before
    unknown = restarted(paused()[0], 600)(NONE, replace(IDLE, uncertain=True))
    assert (unknown.why, unknown.blocked) == (Why.RUN_PAUSE, True)
    run = restarted(paused()[0], 600)
    run(NONE)
    assert run(NONE, after=DEMAND_GAP).why is Why.NO_DEMAND
    assert run(DEMAND, after=DWELL + 300).why is Why.RUN_PAUSE


def test_the_block_time_goes_on_after_a_restart() -> None:
    run = Run()
    run(DEMAND)
    assert run.ends(after=900).blocked
    run = restarted(run, 300)
    assert run(DEMAND).why is Why.BLOCK_MIN
    rose = replace(IDLE, rose_at=run.now)
    assert run(DEMAND, rose, after=1).status is Status.HEATING


def test_nothing_is_taken_up_when_its_time_is_over_or_the_clock_was_wrong() -> None:
    for away in (45 * 60, -7200):
        assert restarted(paused()[0], away).state == WriterState()
    run = Run()
    assert blocking(run.state) is None
    run(DEMAND)
    assert blocking(run.state) is None


def test_the_pause_follows_its_parameter() -> None:
    run, _ = paused()
    run.params = PARAMS  # switched off
    assert run(DEMAND, after=DWELL).status is Status.HEATING


def test_the_start_setpoint_follows_the_cooling_water_in_the_lockout() -> None:
    """The burner may start before the end of the lockout is read."""
    run = Run()
    hot = replace(DEMAND, flow=60.0)
    run(hot, replace(IDLE, flow=50.0))
    run(hot, burning(62.0), after=60)
    lock = replace(IDLE, state_number=8)
    assert run(hot, replace(lock, flow=55.0), after=60).flow == 60.0
    assert run(hot, replace(lock, flow=43.5), after=60).flow == 60.0  # not every half degree
    cmd = run(hot, replace(lock, flow=35.0), after=60)
    assert (cmd.flow, cmd.adjusted) == (50.0, "soft")
    assert run(hot, burning(36.0, 0), after=60).flow == 50.0


def test_hot_water_is_no_run_for_the_rooms() -> None:
    run = Run(PAUSE)
    run(DEMAND)
    tap = burning(60.0, 0, hot_water=True)
    run(DEMAND, tap, after=60)
    assert run(DEMAND, replace(tap, burning_for=600.0), after=600).flow == 45.0
    assert run(DEMAND, WARM, after=5).status is Status.HEATING  # no pause


def test_beginning_in_a_run_uses_the_warmest_reading() -> None:
    late = burning(56.0, flow=45.0)  # FlowTemp is read once a minute only
    assert Run()(replace(DEMAND, flow=50.0), late).flow == 56.0


def test_a_pause_that_is_over_does_not_come_back() -> None:
    run, _ = paused(replace(PARAMS, run_pause=120.0), minutes=30)
    much = replace(DEMAND, needs=((20.0, 1.5),))
    assert run(much, after=45 * 60).status is Status.HEATING  # cancelled
    run(NONE, after=10 * 60)
    assert run(NONE, after=DEMAND_GAP).status is Status.BLOCKED
    assert run(DEMAND, after=20 * 60 - 1).why is Why.BLOCK_MIN
    assert run(DEMAND, after=1).status is Status.HEATING


def test_when_a_status_is_over() -> None:
    params = FlowParams(block_min=20, run_pause=45, min_burn=10, collect_time=30)
    pausing = WriterState(phase="heat", paused_since=1000.0, paused_run=600.0)
    ended = WriterState(phase="block", phase_since=1000.0, paused_run=600.0)
    for cmd, state, over in (
        (Command(Status.HEATING, Why.DEMAND), WriterState(phase="heat"), None),
        (Command(Status.BLOCKED, Why.NO_DEMAND), WriterState(phase="idle"), None),
        (Command(Status.WAITING, Why.RUN_PAUSE), pausing, 1000 + 40 * 60),  # 4 x the run
        (Command(Status.WAITING, Why.BLOCK_MIN), replace(ended, paused_run=None), 1000 + 1200),
        (Command(Status.WAITING, Why.DWELL), ended, 1000 + 40 * 60),
        (Command(Status.WAITING, Why.COLLECT), WriterState(demand_since=500.0), 500 + 1800),
        # collecting, but blocked for longer
        (Command(Status.WAITING, Why.COLLECT), replace(ended, demand_since=0.0), 1000 + 2400),
        (Command(Status.HEATING, Why.MIN_BURN), WriterState(run_since=100.0), 100 + 600),
        (Command(Status.FAULT, Why.BOILER_FAULT), WriterState(fault_until=77.0), 77.0),
    ):
        assert ends_at(cmd, state, params) == over, cmd.why
