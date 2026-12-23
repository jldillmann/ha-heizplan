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
START_EXTRA: Final = 5.0  # ... but at most this much above the proposal ...
START_FLOOR_FOR: Final = 600.0  # ... for this long, so the first run has room to burn
DEMAND_GAP: Final = 60.0  # s without demand before heating ends (thermostats take turns)
RISE_GAP: Final = 300.0  # s after a planned rise: Better Thermostat reports it a bit later
LOCKOUT_HOLD_MAX: Final = 1800.0  # s at most without raising during post-run/anti-cycle
FAULT_HOLD: Final = 1800.0  # s without a new release after a boiler fault
CHANGE_GAP: Final = 10.0  # s between two different contents at least
ECHO_WINDOW: Final = 10.0  # s in which ebusd republishes what we sent
LATE_ECHO: Final = 60.0  # s in which a late first echo is still ours
ECHO_REPEATS: Final = 15.0  # s after the first echo in which ebusd may publish it again
FOREIGN_WITHIN: Final = 60.0  # s in which a second unexplained SetMode proves a controller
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
    ENDING = "ending"  # no demand since a moment only: it may come back
    WAIT_ROOMS = "wait_rooms"  # no demand, but a room is not reachable for the moment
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
    uncertain: bool = False  # a room is not reachable: "no demand" may be wrong
    rose_at: float | None = None  # last planned rise of a target (monotonic seconds)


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
    # "fall" (lowered slowly while the burner runs),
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
    no_demand_since: float | None = None
    ended_at: float | None = None  # when the demand of the last heating phase ended
    after_rise: bool = False  # the last demand was a planned rise
    peak: float = 0.0  # highest summed demand of this heating phase
    flow: float | None = None  # last heating flow decided
    raised_at: float | None = None
    fell_at: float | None = None  # last reduction while the burner ran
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
    if not demand and inp.uncertain and state.phase is None:
        # e.g. after a restart: do not block before the rooms are known
        return Command(Status.SILENT, Why.WAIT_ROOMS), state
    demand_since = (
        (state.demand_since if state.demand_since is not None else now) if demand else None
    )
    no_demand_since = (
        None if demand else state.no_demand_since if state.no_demand_since is not None else now
    )
    enough = (
        proposal.reason is Reason.RISE
        or proposal.total >= params.demand_min
        or (demand_since is not None and now - demand_since >= params.collect_time * 60)
    )
    # the minimum demand decides about releasing, not about going on: once heating, Better
    # Thermostat alone says when a room has enough
    want = demand and (enough or state.phase == "heat") and not fault
    lockout_since = (
        (state.lockout_since if state.lockout_since is not None else now)
        if inp.state_number in LOCKOUT_STATES
        else None
    )
    state = replace(
        state,
        demand_since=demand_since,
        no_demand_since=no_demand_since,
        after_rise=proposal.reason is Reason.RISE if demand else state.after_rise,
        lockout_since=lockout_since,
    )

    status, why, heat = _phase(proposal, inp, params, state, now, want=want, fault=fault)
    if heat:
        if state.phase != "heat":
            state = replace(
                state,
                phase="heat",
                phase_since=now,
                flow=None,
                raised_at=None,
                fell_at=None,
                start_floor=_start_floor(proposal, inp),
                peak=0.0,
            )
        state = replace(state, peak=max(state.peak, proposal.total))
        lowered, state = (
            _lowered(proposal, inp, params, state, now) if why is Why.DEMAND else (None, state)
        )
        if lowered is not None:
            return _due(Command(status, Why.LOWERED, flow=lowered), state, now)
        cmd, state = _flow(proposal, inp, params, state, now)
        return _due(replace(cmd, status=status, why=why), state, now)
    if state.phase == "heat":  # minimum block time and dwell only after heating
        state = replace(
            state,
            phase="block",
            phase_since=now,
            ended_at=no_demand_since if no_demand_since is not None else now,
            flow=None,
            lowered_since=None,
        )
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
        # a planned rise, still to come or since the demand ended, shortens the block
        rise = proposal.reason is Reason.RISE or (
            inp.rose_at is not None and state.ended_at is not None and inp.rose_at >= state.ended_at
        )
        wait = DWELL if rise else max(DWELL, params.block_min * 60)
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
    if inp.uncertain:  # keep heating; the runtime stops sending if it lasts
        return Status.HEATING, Why.WAIT_ROOMS, True
    ended = state.no_demand_since if state.no_demand_since is not None else now
    if now - ended < (RISE_GAP if state.after_rise else DEMAND_GAP):
        return Status.HEATING, Why.ENDING, True
    if _young(inp, params.min_burn):
        return Status.HEATING, Why.MIN_BURN, True
    if held < DWELL:
        return Status.HEATING, Why.DWELL, True
    return Status.BLOCKED, Why.NO_DEMAND, False


def _start_floor(proposal: Proposal, inp: Inputs) -> float | None:
    """The least flow at the start of a heating phase: some room above the water in the
    boiler, so the first run does not end at once. Only while the water is colder than the
    proposal (hot water needs no push, it must cool down first) and never far above it."""
    if inp.flow is None or proposal.flow is None or inp.flow >= proposal.flow:
        return None
    return min(inp.flow + START_MARGIN, proposal.flow + START_EXTRA)


def _lowered(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[float | None, WriterState]:
    """Little demand left in the whole house: send the minimum flow, so the boiler throttles
    down before the rooms reach their targets instead of overshooting. Only when the demand
    was at least twice as high before (else little demand is the normal case), not in the
    first :data:`LOWER_NOT_BEFORE` of a phase nor in a young burner run; for at most
    ``lower_max`` minutes, then the normal flow again, rising as any rise (the rooms must
    still reach their targets). ``None``: not lowered."""
    if params.lower_below <= 0 or proposal.total > params.lower_below:
        return None, replace(state, lowered_since=None)
    since = state.phase_since if state.phase_since is not None else now
    if state.lowered_since is None and (  # once lowered, the burner may start anew
        _young(inp, params.min_burn)
        or now - since < LOWER_NOT_BEFORE
        or state.peak < 2 * params.lower_below
    ):
        return None, state
    lowered = state.lowered_since if state.lowered_since is not None else now
    state = replace(state, lowered_since=lowered)
    if now - lowered >= params.lower_max * 60:
        return None, state
    cap = _cap(inp, params)
    low = _step(min(params.flow_min, cap), down=True)
    if state.flow is not None:
        lowest, state = _fall(state.flow, inp, params, state, now)
        low = max(low, min(lowest, cap))
    return low, replace(state, flow=low)


def _flow(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[Command, WriterState]:
    """The flow to send while heating (status and reason are the caller's): what is wanted,
    with limited rises and falls and no raise during the boiler's post-run or anti-cycle
    time."""
    cap = _cap(inp, params)
    target, adjusted, basis = _wanted(proposal, inp, params, state, now)
    last = state.flow
    if last is None:
        if inp.flame and inp.flow is not None:
            # e.g. after a restart: the burner runs already, do not end the run
            target = max(target, min(_step(inp.flow), cap))
        return _heat(target, adjusted, basis), replace(state, flow=target, raised_at=now)
    if target < last:
        lowest, state = _fall(last, inp, params, state, now)
        if lowest > cap:
            return _heat(cap, "limit", None), replace(state, flow=cap)
        if lowest > target:
            return _heat(lowest, "fall", last), replace(state, flow=lowest)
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
    flow = min(target, _step(last + max(STEP, params.ramp_step)))
    cmd = _heat(flow, "ramp", last) if flow < target else _heat(flow, adjusted, basis)
    return cmd, replace(state, flow=flow, raised_at=now)


def _cap(inp: Inputs, params: FlowParams) -> float:
    """The highest flow to send."""
    return _step(inp.flow_cap if inp.flow_cap is not None else params.flow_max, down=True)


def _wanted(
    proposal: Proposal, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[float, str | None, float | None]:
    """The proposal with the start floor and within the limits; what changed it, basis."""
    cap = _cap(inp, params)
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
    target = min(_step(max(low, target)), cap)
    if target < proposed:  # a cap won, even over the start floor
        return target, "limit", None
    return target, adjusted, basis


def _fall(
    last: float, inp: Inputs, params: FlowParams, state: WriterState, now: float
) -> tuple[float, WriterState]:
    """The lowest flow allowed now after ``last``. The burner stops at setpoint + 5 K, so a
    jump down would end the run: while it burns, ``fall_step`` every ``fall_every`` gives
    the boiler time to throttle. Down to the measured water there is no danger of that,
    and without a flame there is nothing to end (0: no limit)."""
    if not inp.flame or params.fall_step <= 0:
        return 0.0, state
    water = last if inp.flow is None else min(last, _step(inp.flow))
    if _young(inp, params.fall_every) or (
        state.fell_at is not None and now - state.fell_at < params.fall_every * 60
    ):
        return water, state
    return min(water, _step(last - max(STEP, params.fall_step))), replace(state, fell_at=now)


def _young(inp: Inputs, minutes: float) -> bool:
    """The burner run has not lasted ``minutes`` yet."""
    return inp.burning_for is not None and inp.burning_for < minutes * 60


def _heat(flow: float, adjusted: str | None, basis: float | None) -> Command:
    return Command(Status.HEATING, Why.DEMAND, flow=flow, adjusted=adjusted, basis=basis)


def _step(flow: float, *, down: bool = False) -> float:
    """A flow the boiler takes as it is (half degrees), never above a cap (``down``)."""
    return (math.floor(flow / STEP) if down else round(flow / STEP)) * STEP


def _due(cmd: Command, state: WriterState, now: float) -> tuple[Command, WriterState]:
    """Send when the content changed (not sooner than :data:`CHANGE_GAP` after the last
    send) or the last send is :data:`REPEAT` old."""
    if state.sent is not None and state.sent_at is not None:
        wait = REPEAT if state.sent == (cmd.flow, cmd.blocked) else CHANGE_GAP
        if now - state.sent_at < wait:
            return cmd, state
    return replace(cmd, send=True), state


def sent(state: WriterState, cmd: Command, now: float) -> WriterState:
    """Remember that ``cmd`` went out (call only after a successful publish)."""
    return replace(state, sent=(cmd.flow, cmd.blocked), sent_at=now)


def payload(cmd: Command) -> tuple[float, bool]:
    """(flow, heating blocked) as a controller sends them in ``SetMode``."""
    return (BLOCK_FLOW, True) if cmd.blocked or cmd.flow is None else (cmd.flow, False)


class Heard(StrEnum):
    """Whose ``SetMode`` was seen on the bus."""

    OURS = "ours"
    STRAY = "stray"  # not explained by our sends, but only once
    FOREIGN = "foreign"  # a second one: another controller sends


@dataclass(frozen=True, slots=True)
class Send:
    """One of our sends and when its first echo came."""

    flow: float
    blocked: bool
    at: float
    echo_at: float | None = None
    missed: bool = False


@dataclass(frozen=True, slots=True)
class Echo:
    """Our recent sends and their echoes.

    ebusd publishes what it wrote like a ``SetMode`` it saw on the bus, possibly more than
    once and, with two sends close together, after the next one. So every recent send is
    kept: its first echo may come within :data:`LATE_ECHO`, repeats within
    :data:`ECHO_REPEATS` after that. A room controller sends every ~10 s, so it soon gives
    two messages none of our sends explains, even with the same content as ours."""

    sends: tuple[Send, ...] = ()
    misses: int = 0  # sends in a row whose echo did not come although ebusd was alive
    strays: tuple[float, ...] = ()  # when unexplained messages came

    @property
    def broken(self) -> bool:
        """Writing does not reach the bus (e.g. ebusd without ``--accesslevel=*``)."""
        return self.misses >= ECHO_MISSES

    def restarted(self) -> Echo:
        """Active control begins again: echoes under way stay ours, the counts are new."""
        return Echo(self.sends)

    def sending(self, flow: float, blocked: bool, now: float) -> Echo:
        """A new send."""
        kept = tuple(s for s in self.sends if now - s.at <= LATE_ECHO + ECHO_REPEATS)
        return replace(self, sends=(*kept, Send(flow, blocked, now)))

    def unsent(self, at: float) -> Echo:
        """The send at ``at`` was not handed over: expect no echo for it."""
        return replace(self, sends=tuple(s for s in self.sends if s.at != at))

    def seen(self, flow: float | None, blocked: bool, now: float) -> tuple[Heard, Echo]:
        """A ``SetMode`` on the bus: whose it is, next state."""
        for send in self.sends:
            if send.at > now or not _same(send, flow, blocked):
                continue
            if send.echo_at is None and now - send.at <= LATE_ECHO:
                echoed = replace(send, echo_at=now)
                sends = tuple(echoed if s is send else s for s in self.sends)
                return Heard.OURS, replace(self, sends=sends, misses=0)
            if send.echo_at is not None and now - send.echo_at <= ECHO_REPEATS:
                return Heard.OURS, self
        strays = (*(at for at in self.strays if now - at <= FOREIGN_WITHIN), now)
        heard = Heard.FOREIGN if len(strays) > 1 else Heard.STRAY
        return heard, replace(self, strays=strays)

    def expire(self, now: float, heard_at: float | None) -> Echo:
        """Count sends without an echo after :data:`ECHO_WINDOW`, but only when values
        arrived since (``heard_at``): while ebusd is away nothing can be echoed."""
        overdue = {
            s.at
            for s in self.sends
            if s.echo_at is None
            and not s.missed
            and now - s.at > ECHO_WINDOW
            and heard_at is not None
            and heard_at - s.at > ECHO_WINDOW
        }
        if not overdue:
            return self
        sends = tuple(replace(s, missed=True) if s.at in overdue else s for s in self.sends)
        return replace(self, sends=sends, misses=self.misses + len(overdue))


def _same(send: Send, flow: float | None, blocked: bool) -> bool:
    return (
        flow is not None and blocked == send.blocked and abs(_step(flow) - _step(send.flow)) < 0.01
    )
