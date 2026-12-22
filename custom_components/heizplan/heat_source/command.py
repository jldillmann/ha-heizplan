"""Active control of the boiler: what to send, when, and how to recognise our own echo.

Pure functions without Home Assistant (checked by ``tests/engine/test_purity.py``). The
runtime (:mod:`.control`) passes in the proposal, what it knows about the boiler and a
monotonic clock in seconds (never wall time: daylight saving and clock steps must not
move dwell or block times); it gets back a :class:`Command` and the next
:class:`WriterState`.

Whether a room needs heat is decided by Better Thermostat alone; the rules here only
decide when the boiler is released and with which flow (``docs/plan.md``, "Steuern").
Several ideas and numbers follow Thriftherm (alpha-uniform/thriftherm, MIT): the 2 minute
repeat, 5 minutes between heating and blocking, at most 5 K more per 10 minutes, no raise
during the boiler's own post-run and anti-cycle time, a hold after boiler faults.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from enum import StrEnum
import math
from typing import Final

from .logic import FlowParams, Proposal, Reason

REPEAT: Final = 120.0  # s; without a repeat the boiler returns to its knob after 9-16 min
DWELL: Final = 300.0  # s between heating and blocking at least
PAUSE_RESET: Final = 300.0  # s silent: the boiler may sit at its knob, the ramp starts anew
START_MARGIN: Final = 10.0  # K above the measured flow when a heating phase starts ...
START_FLOOR_FOR: Final = 600.0  # ... for this long, so the first run has room to burn
LOCKOUT_HOLD_MAX: Final = 1800.0  # s at most without raising during post-run/anti-cycle
FAULT_HOLD: Final = 1800.0  # s without a new release after a boiler fault
ECHO_WINDOW: Final = 10.0  # s in which ebusd republishes what we sent
LATE_ECHO: Final = 60.0  # s in which a late echo of our last send is still ours, once
LOWER_NOT_BEFORE: Final = 600.0  # s of a heating phase before the flow may be lowered
STEP: Final = 0.5  # K: what the boiler takes (flowtempdesired in half degrees)
ECHO_MISSES: Final = 3  # sends without an echo in a row: writing does not work
BLOCK_FLOW: Final = 0.0  # what a controller sends with heating blocked

# boiler state numbers (Statenumber, S.xx)
LOCKOUT_STATES: Final = frozenset({5, 6, 7, 8})  # post-run, anti-cycle time
FAULT_STATES: Final = frozenset({53, 54, 96, 98})  # too little water, sensor test
FROST_STATES: Final = frozenset({34})  # the boiler's own frost protection


class Status(StrEnum):
    """What the control does now (sensor "Steuerung")."""

    HEATING = "heating"  # released with a flow
    BLOCKED = "blocked"  # heating blocked
    WAITING = "waiting"  # demand, but blocked a little longer (see the reason)
    SILENT = "silent"  # sending nothing: the boiler follows its knob
    FAULT = "fault"  # boiler fault: no new release for a while


class Why(StrEnum):
    """The reason of a status."""

    DEMAND = "demand"  # rooms need heat
    MIN_BURN = "min_burn"  # no demand, but the run is young: let it burn a little longer
    LOWERED = "lowered"  # little demand left: minimum flow, the boiler throttles down
    DWELL = "dwell"  # too soon after the last switch
    NO_DEMAND = "no_demand"
    COLLECT = "collect"  # demand below the minimum, not yet long enough
    BLOCK_MIN = "block_min"  # minimum block time after heating
    FROST = "frost"  # the boiler protects itself from frost: stay out of its way
    BOILER_FAULT = "boiler_fault"


@dataclass(frozen=True, slots=True)
class Inputs:
    """What the control knows besides the proposal."""

    hold: str | None = None  # a reason not to send at all (fail-safe), else None
    flame: bool | None = None
    state_number: int | None = None
    flow: float | None = None  # measured
    burning_for: float | None = None  # s the current burner run lasts (None: no flame)
    flow_cap: float | None = None  # highest flow to send (flow_max, d.71)


@dataclass(frozen=True, slots=True)
class Command:
    """What to send now: ``flow`` with heating released, ``None`` blocked; ``send`` False
    when nothing is due (same content sent less than :data:`REPEAT` ago) or silent."""

    status: Status
    why: Why | str
    send: bool = False
    flow: float | None = None
    blocked: bool = False
    # what changed the proposed flow: "start" (floor above the measured flow), "ramp"
    # (rise limited), "lockout" (no raise in the boiler's post-run or anti-cycle time),
    # "limit" (half degrees below a cap); ``basis``: the floor, or the flow sent before
    adjusted: str | None = None
    basis: float | None = None


@dataclass(frozen=True, slots=True)
class WriterState:
    """What the control remembers between calls (all times monotonic seconds)."""

    # "heat", "block" (after heating), "idle" (blocked, no heating before) or None
    phase: str | None = None
    phase_since: float | None = None
    demand_since: float | None = None
    flow: float | None = None  # last heating flow decided
    raised_at: float | None = None
    start_floor: float | None = None
    lowered_since: float | None = None  # minimum flow sent since (little demand left)
    lockout_since: float | None = None
    fault_until: float | None = None
    silent_since: float | None = None
    sent: tuple[float | None, bool] | None = None  # (flow, blocked) last sent
    sent_at: float | None = None


def command(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[Command, WriterState]:
    """The next command and state (``docs/plan.md``, "Schreiblogik")."""
    if inp.hold is not None or inp.state_number in FROST_STATES:
        why: Why | str = Why.FROST if inp.hold is None else inp.hold
        return Command(Status.SILENT, why), replace(
            state, silent_since=state.silent_since if state.silent_since is not None else now
        )
    if state.silent_since is not None and now - state.silent_since >= PAUSE_RESET:
        # the boiler may have followed its knob meanwhile: decide afresh
        state = WriterState(fault_until=state.fault_until)
    state = replace(state, silent_since=None)

    if inp.state_number in FAULT_STATES:
        state = replace(state, fault_until=now + FAULT_HOLD)
    fault = state.fault_until is not None and now < state.fault_until

    demand = proposal.request
    demand_since = (
        (state.demand_since if state.demand_since is not None else now) if demand else None
    )
    enough = (
        proposal.reason is Reason.RISE
        or proposal.total >= params.demand_min
        or (demand_since is not None and now - demand_since >= params.collect_time * 60)
    )
    want = demand and enough and not fault
    lockout_since = (
        (state.lockout_since if state.lockout_since is not None else now)
        if inp.state_number in LOCKOUT_STATES
        else None
    )
    state = replace(state, demand_since=demand_since, lockout_since=lockout_since)

    status, why, heat = _phase(proposal, inp, params, state, now, want=want, fault=fault)
    if heat:
        if state.phase != "heat":
            floor = inp.flow + START_MARGIN if inp.flow is not None else None
            state = replace(
                state, phase="heat", phase_since=now, flow=None, raised_at=None, start_floor=floor
            )
        lowered, state = (
            _lowered(proposal, inp, params, state, now) if why is Why.DEMAND else (None, state)
        )
        if lowered is not None:
            return _due(Command(status, Why.LOWERED, flow=lowered), state, now)
        cmd, state = _flow(proposal, inp, params, state, now)
        return _due(replace(cmd, status=status, why=why), state, now)
    if state.phase == "heat":  # minimum block time and dwell only after heating
        state = replace(state, phase="block", phase_since=now, flow=None, lowered_since=None)
    elif state.phase is None:
        state = replace(state, phase="idle", phase_since=now)
    return _due(Command(status, why, flow=None, blocked=True), state, now)


def _phase(
    proposal: Proposal,
    inp: Inputs,
    params: FlowParams,
    state: WriterState,
    now: float,
    *,
    want: bool,
    fault: bool,
) -> tuple[Status, Why, bool]:
    """Status, reason and whether to heat, from the wish and the time rules."""
    since = state.phase_since if state.phase_since is not None else now - DWELL
    if state.phase == "heat":
        return _ending(inp, params, state, now - since, now, want=want, fault=fault)
    if fault:
        return Status.FAULT, Why.BOILER_FAULT, False
    if not want:
        if proposal.request:  # demand below the minimum, still collecting
            return Status.WAITING, Why.COLLECT, False
        return Status.BLOCKED, Why.NO_DEMAND, False
    if state.phase == "block":
        held = now - since
        wait = DWELL if proposal.reason is Reason.RISE else max(DWELL, params.block_min * 60)
        if held < wait:
            return Status.WAITING, (Why.DWELL if held < DWELL else Why.BLOCK_MIN), False
    return Status.HEATING, Why.DEMAND, True


def _ending(
    inp: Inputs,
    params: FlowParams,
    state: WriterState,
    held: float,
    now: float,
    *,
    want: bool,
    fault: bool,
) -> tuple[Status, Why, bool]:
    """While heating: go on, let the flame run out, wait for the dwell, or block."""
    if want:
        return Status.HEATING, Why.DEMAND, True
    if fault:
        return Status.FAULT, Why.BOILER_FAULT, False
    if inp.burning_for is not None and inp.burning_for < params.min_burn * 60:
        return Status.HEATING, Why.MIN_BURN, True
    if held < DWELL:
        return Status.HEATING, Why.DWELL, True
    return Status.BLOCKED, Why.NO_DEMAND, False


def _lowered(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[float | None, WriterState]:
    """Little demand left in the whole house: send the minimum flow, so the boiler throttles
    down before the rooms reach their targets instead of overshooting. Not in the first
    :data:`LOWER_NOT_BEFORE` of a phase; for at most ``lower_max`` minutes, then the normal
    flow again, rising as any rise (the rooms must still reach their targets). ``None``:
    not lowered."""
    if params.lower_below <= 0 or proposal.total > params.lower_below:
        return None, replace(state, lowered_since=None)
    since = state.phase_since if state.phase_since is not None else now
    if now - since < LOWER_NOT_BEFORE:
        return None, state
    lowered = state.lowered_since if state.lowered_since is not None else now
    state = replace(state, lowered_since=lowered)
    if now - lowered >= params.lower_max * 60:
        return None, state
    cap = inp.flow_cap if inp.flow_cap is not None else params.flow_max
    low = _step(min(params.flow_min, cap), down=True)
    return low, replace(state, flow=low)


def _flow(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[Command, WriterState]:
    """The flow to send while heating (status and reason are the caller's): the proposal,
    with the start floor, limited rises and no raise during the boiler's post-run or
    anti-cycle time."""
    cap = inp.flow_cap if inp.flow_cap is not None else params.flow_max
    low = min(params.flow_min, cap)
    proposed = proposal.flow if proposal.flow is not None else (state.flow or low)
    target, adjusted, basis = proposed, None, None
    if (
        state.start_floor is not None
        and state.phase_since is not None
        and now - state.phase_since < START_FLOOR_FOR
        and state.start_floor > target
    ):
        target, adjusted, basis = state.start_floor, "start", state.start_floor
    target = min(_step(min(cap, max(low, target))), _step(cap, down=True))
    if target < proposed:  # a cap won, even over the start floor
        adjusted, basis = "limit", None
    last = state.flow
    if last is None:
        return _heat(target, adjusted, basis), replace(state, flow=target, raised_at=now)
    if target <= last:
        return _heat(target, adjusted, basis), replace(state, flow=target)
    locked = (
        state.lockout_since is not None
        and now - state.lockout_since < LOCKOUT_HOLD_MAX
        and not (inp.flame or False)
    )
    if locked:
        return _heat(last, "lockout", last), state
    if params.ramp_step <= 0:
        return _heat(target, adjusted, basis), replace(state, flow=target, raised_at=now)
    if state.raised_at is not None and now - state.raised_at < params.ramp_every * 60:
        return _heat(last, "ramp", last), state
    flow = min(target, last + params.ramp_step)
    cmd = _heat(flow, "ramp", last) if flow < target else _heat(flow, adjusted, basis)
    return cmd, replace(state, flow=flow, raised_at=now)


def _heat(flow: float, adjusted: str | None, basis: float | None) -> Command:
    return Command(Status.HEATING, Why.DEMAND, flow=flow, adjusted=adjusted, basis=basis)


def _step(flow: float, *, down: bool = False) -> float:
    """A flow the boiler takes as it is (half degrees), never above a cap (``down``)."""
    return (math.floor(flow / STEP) if down else round(flow / STEP)) * STEP


def _due(cmd: Command, state: WriterState, now: float) -> tuple[Command, WriterState]:
    """Send when the content changed or the last send is :data:`REPEAT` old."""
    content = (cmd.flow, cmd.blocked)
    if state.sent == content and state.sent_at is not None and now - state.sent_at < REPEAT:
        return cmd, state
    return replace(cmd, send=True), state


def sent(state: WriterState, cmd: Command, now: float) -> WriterState:
    """Remember that ``cmd`` went out (call only after a successful publish)."""
    return replace(state, sent=(cmd.flow, cmd.blocked), sent_at=now)


def payload(cmd: Command) -> tuple[float, bool]:
    """(flow, heating blocked) as a controller sends them in ``SetMode``."""
    return (BLOCK_FLOW, True) if cmd.blocked or cmd.flow is None else (cmd.flow, False)


@dataclass(frozen=True, slots=True)
class Echo:
    """Our sends and their echoes. Each send may be answered by one ``SetMode`` with the
    same content: within :data:`ECHO_WINDOW` it confirms the send, later (up to
    :data:`LATE_ECHO`, once) it is still ours but late. Anything else is foreign: a room
    controller repeats its telegram every ~10 s, so it shows even with the same content."""

    pending: tuple[float, bool, float] | None = None  # flow, blocked, sent at
    misses: int = 0  # sends in a row whose echo did not come in time
    last: tuple[float, bool, float] | None = None  # last send whose echo may still come late

    @property
    def broken(self) -> bool:
        """Writing does not reach the bus (e.g. ebusd without ``--accesslevel=*``)."""
        return self.misses >= ECHO_MISSES

    def sending(self, flow: float, blocked: bool, now: float) -> Echo:
        """A new send; an older one still waiting for its echo counts as missed."""
        send = (flow, blocked, now)
        return Echo(send, self.misses + (1 if self.pending else 0), send)

    def unsent(self, at: float) -> Echo:
        """The send at ``at`` was not handed over: expect no echo for it."""
        if self.pending is not None and self.pending[2] == at:
            return Echo(None, self.misses, None)
        return self

    def seen(self, flow: float | None, blocked: bool, now: float) -> tuple[bool, Echo]:
        """A ``SetMode`` on the bus: (ours?, next state)."""
        pending, last = self.pending, self.last
        if (
            pending is not None
            and now - pending[2] <= ECHO_WINDOW
            and _same(pending, flow, blocked)
        ):
            return True, Echo(None, 0, None)
        if last is not None and now - last[2] <= LATE_ECHO and _same(last, flow, blocked):
            # late, but it reached the boiler: writing works
            return True, Echo(None if pending is last else pending, 0, None)
        return False, self

    def expire(self, now: float) -> Echo:
        """A pending send without its echo after :data:`ECHO_WINDOW` is missed."""
        if self.pending is not None and now - self.pending[2] > ECHO_WINDOW:
            return Echo(None, self.misses + 1, self.last)
        return self


def _same(send: tuple[float, bool, float], flow: float | None, blocked: bool) -> bool:
    return flow is not None and blocked == send[1] and abs(_step(flow) - _step(send[0])) < 0.01
