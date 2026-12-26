"""Heat source logic: flow proposal, burner statistics, recommendations.

Pure functions without Home Assistant (checked by ``tests/engine/test_purity.py``).
The runtime (:mod:`.control`) passes in the heat demand of the rooms, the next planned
rise, the outdoor temperature and the values read from the boiler.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import StrEnum
import math
from statistics import fmean
from typing import Any, Final, NamedTuple

CURVE_COLD: Final = 30.0  # K below the room temperature: bent and straight curves meet
SHORT_RUN: Final = timedelta(minutes=5)  # a burner run shorter than this is "short"
STATS_WINDOW: Final = timedelta(hours=24)
# recommendations need enough data
CYCLING_MIN_HOURS: Final = 12.0
CYCLING_MIN_RUNS: Final = 6
SPREAD_MIN_SAMPLES: Final = 10
POSTRUN_MIN: Final = 15.0  # min the pump should run on, to use the heat left in the water
LOW_SPREAD: Final = 8.0  # K between flow and return while the burner runs
KNOB_MARGIN: Final = 1.0  # K: FlowTempDesired that far below the eBUS setpoint is the knob


class HeatSourceMode(StrEnum):
    """What Heizplan does with the boiler."""

    OFF = "off"  # nothing, not even reading
    OBSERVE = "observe"  # read, propose, never write
    ACTIVE = "active"  # read, propose and send SetMode (see :mod:`.command`)


class Reason(StrEnum):
    """Why the proposal is what it is."""

    NO_DEMAND = "no_demand"  # no room needs heat: block heating
    DEMAND = "demand"  # rooms need heat
    RISE = "rise"  # only a planned rise is coming up


class Recommendation(StrEnum):
    """Advice for settings of the boiler (changed by hand, never by Heizplan)."""

    SHORT_CYCLING = "short_cycling"  # many short runs: warmer flow, pause after a run
    LOW_SPREAD = "low_spread"  # flow and return close together: check the overflow valve
    PUMP_POSTRUN = "pump_postrun"  # the pump stops soon after the burner (d.01)


class Reference(StrEnum):
    """Which room temperature the heating curve starts from."""

    FIXED = "fixed"  # the parameter ``curve_room``
    HIGHEST = "highest"  # each room its own target; the room with the highest flow decides
    AVERAGE = "average"  # the mean target of the rooms that need heat


class ParamSpec(NamedTuple):
    """A flow parameter: default, bounds, step and unit (config flow, action, card)."""

    default: float
    minimum: float
    maximum: float
    step: float
    unit: str


# parameter -> spec; stored in the config subentry. The one place for these numbers: the
# config flow, the action schema and (through the contract file) the card read them here.
PARAMS: Final[dict[str, ParamSpec]] = {
    "flow_min": ParamSpec(30.0, 20.0, 60.0, 0.5, "°C"),  # lowest proposed flow
    "flow_max": ParamSpec(60.0, 30.0, 80.0, 0.5, "°C"),  # highest (also capped by d.71)
    "flow_base": ParamSpec(40.0, 20.0, 70.0, 0.5, "°C"),  # flow without outdoor temperature
    # the fixed room temperature; the targets of the rooms are held within its bounds, too
    "curve_room": ParamSpec(20.0, 15.0, 25.0, 0.5, "°C"),
    "curve_slope": ParamSpec(1.2, 0.2, 3.0, 0.1, "K/K"),  # K flow per K outdoor below the room
    # radiator exponent: bends the curve; 1: straight, ~1.1 floor heating, 1.3 radiators
    "curve_exponent": ParamSpec(1.3, 1.0, 1.6, 0.05, ""),
    "gain": ParamSpec(10.0, 0.0, 30.0, 0.5, "K/K"),  # K flow per K demand of the deciding room
    "rise_lead": ParamSpec(0.0, 0.0, 180.0, 5.0, "min"),  # before a planned rise; 0: off
    # active control (see .command): when heating is released and how long it stays
    "demand_min": ParamSpec(0.0, 0.0, 3.0, 0.1, "K"),  # summed demand; 0: Better Thermostat
    "collect_time": ParamSpec(20.0, 0.0, 120.0, 5.0, "min"),  # then below demand_min too
    "block_min": ParamSpec(20.0, 0.0, 60.0, 5.0, "min"),  # blocked at least after heating
    "min_burn": ParamSpec(10.0, 0.0, 30.0, 1.0, "min"),  # a run is not ended before; 0: off
    "soft_start": ParamSpec(15.0, 0.0, 30.0, 1.0, "K"),  # a run starts above the water; 0: off
    "run_pause": ParamSpec(0.0, 0.0, 120.0, 5.0, "min"),  # burner off after a run; 0: off
    "pause_below": ParamSpec(1.0, 0.1, 5.0, 0.1, "K"),  # a room lacking this does not wait
}
# parameters of 1.3 without an effect since 1.4: still accepted by the action (1.x stays
# compatible), dropped when the parameters are saved
RETIRED_PARAMS: Final = frozenset(
    {"lower_below", "lower_max", "ramp_step", "ramp_every", "fall_step", "fall_every"}
)


# the parameter that is a choice, stored like the others
REFERENCE_KEY: Final = "curve_reference"


def params_error(values: Mapping[str, Any]) -> str | None:
    """Translation key of what is wrong with a complete set of flow parameters, or None."""
    if float(values["flow_min"]) > float(values["flow_max"]):
        return "flow_range"
    return None


@dataclass(frozen=True, slots=True)
class FlowParams:
    """How the flow is proposed (see :data:`PARAMS`)."""

    flow_min: float = PARAMS["flow_min"].default
    flow_max: float = PARAMS["flow_max"].default
    flow_base: float = PARAMS["flow_base"].default
    curve_room: float = PARAMS["curve_room"].default
    curve_slope: float = PARAMS["curve_slope"].default
    curve_exponent: float = PARAMS["curve_exponent"].default
    gain: float = PARAMS["gain"].default
    rise_lead: float = PARAMS["rise_lead"].default
    demand_min: float = PARAMS["demand_min"].default
    collect_time: float = PARAMS["collect_time"].default
    block_min: float = PARAMS["block_min"].default
    min_burn: float = PARAMS["min_burn"].default
    soft_start: float = PARAMS["soft_start"].default
    run_pause: float = PARAMS["run_pause"].default
    pause_below: float = PARAMS["pause_below"].default
    curve_reference: Reference = Reference.HIGHEST

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> FlowParams:
        """Read the parameters; missing or unusable ones get their default, all are clamped."""
        values: dict[str, float] = {}
        for key, (default, low, high, _step, _unit) in PARAMS.items():
            try:
                value = float(str(data.get(key, default)))
            except ValueError:
                value = default
            if not math.isfinite(value):
                value = default
            values[key] = min(high, max(low, value))
        try:
            reference = Reference(data.get(REFERENCE_KEY, cls().curve_reference))
        except ValueError:
            reference = cls().curve_reference
        return cls(**values, curve_reference=reference)

    def as_dict(self) -> dict[str, float | str]:
        return {
            **{key: getattr(self, key) for key in PARAMS},
            REFERENCE_KEY: str(self.curve_reference),
        }


@dataclass(frozen=True, slots=True)
class RoomNeed:
    """Heat demand of one room as the proposal sees it."""

    entity_id: str
    kelvin: float  # target - current (0 if it does not heat)
    needed: bool  # needs heat (Better Thermostat heats it)
    online: bool = True
    target: float | None = None  # °C


@dataclass(frozen=True, slots=True)
class UpcomingRise:
    """The next planned rise of a target temperature."""

    at: datetime
    entity_id: str
    kelvin: float  # what the room then lacks: new target - current temperature
    target: float | None = None  # °C, the new one


@dataclass(frozen=True, slots=True)
class RoomTargets:
    """Targets of the rooms that need heat, for the heating curve (None: unknown)."""

    highest: float | None = None  # of the room that decides, see :func:`_by_flow`
    average: float | None = None


@dataclass(frozen=True, slots=True)
class FlowParts:
    """How a flow comes about (shown step by step in the card)."""

    base: float  # heating curve with an outdoor temperature, else the base value
    outdoor: float | None
    bonus: float  # gain x demand of the deciding room
    low: float  # limits applied
    high: float
    flow: float  # within the limits, rounded to half degrees
    room: float  # room temperature the heating curve starts from
    targets: RoomTargets  # what it could be instead (preview of the card)

    def as_dict(self) -> dict[str, Any]:
        return {
            "base": round(self.base, 2),
            "outdoor": self.outdoor,
            "bonus": round(self.bonus, 2),
            "low": self.low,
            "high": self.high,
            "flow": self.flow,
            "room": self.room,
            "highest": self.targets.highest,
            "average": self.targets.average,
        }


def flow_parts(
    params: FlowParams,
    outdoor: float | None,
    kelvin: float,
    flowset_max: float | None = None,
    targets: RoomTargets = RoomTargets(),
) -> FlowParts:
    """The flow for a demand (K of the deciding room): base or heating curve plus gain x
    demand, within [flow_min, min(flow_max, d.71)], rounded to half degrees. The card
    computes its preview with the same formula (vectors in the contract file)."""
    # d.71 wins over flow_min: never propose more than the boiler allows
    high = flow_limit(params, flowset_max)
    low = min(params.flow_min, high)
    room = room_reference(params, targets)
    base = base_flow(params, outdoor, room)
    bonus = params.gain * max(0.0, kelvin)
    flow = min(high, max(low, base + bonus))
    return FlowParts(base, outdoor, bonus, low, high, round(flow * 2) / 2, room, targets)


@dataclass(frozen=True, slots=True)
class Proposal:
    """What Heizplan would ask the boiler for."""

    reason: Reason
    flow: float | None = None  # °C; None: block heating (or no proposal)
    rooms: tuple[str, ...] = ()  # driving rooms, the deciding one first
    kelvin: float = 0.0  # demand of the deciding room
    total: float = 0.0  # summed demand of the driving rooms
    parts: FlowParts | None = None
    # target and demand of each of ``rooms``: with other parameters another room may decide
    needs: tuple[tuple[float | None, float], ...] = ()

    @property
    def request(self) -> bool:
        """Heating is requested."""
        return self.flow is not None

    def as_dict(self) -> dict[str, Any]:
        return {
            "reason": str(self.reason),
            "request": self.request,
            "flow": self.flow,
            "rooms": list(self.rooms),
            "kelvin": round(self.kelvin, 2),
            "total": round(self.total, 2),
            "parts": self.parts.as_dict() if self.parts else None,
            "needs": [[target, round(kelvin, 2)] for target, kelvin in self.needs],
        }


def flow_limit(params: FlowParams, flowset_max: float | None) -> float:
    """Highest flow to propose: the parameter, capped by the boiler's d.71 if known."""
    if flowset_max is None:
        return params.flow_max
    return min(params.flow_max, flowset_max)


def room_reference(params: FlowParams, targets: RoomTargets) -> float:
    """Room temperature the heating curve starts from: fixed, or the targets of the rooms
    that need heat (within the bounds of the fixed one: a boost or a thermostat set to
    "always open" must not lift the whole curve). Without known targets the fixed one."""
    target = {
        Reference.FIXED: None,
        Reference.HIGHEST: targets.highest,
        Reference.AVERAGE: targets.average,
    }[params.curve_reference]
    if target is None:
        return params.curve_room
    spec = PARAMS["curve_room"]
    return min(spec.maximum, max(spec.minimum, target))


def base_flow(params: FlowParams, outdoor: float | None, room: float) -> float:
    """Flow without demand: heating curve with an outdoor temperature, else the base value.

    A radiator gives off (water - room) ^ n, so with little heat loss it needs warmer water
    than a straight line says: the curve bends with 1 / n. The slope is that of the straight
    line through the same point at :data:`CURVE_COLD` below ``room`` (20 °C: at -10 °C)."""
    if outdoor is None:
        return params.flow_base
    share = max(0.0, room - outdoor) / CURVE_COLD
    bent: float = share ** (1 / params.curve_exponent)
    return room + params.curve_slope * CURVE_COLD * bent


def proposal(
    needs: Iterable[RoomNeed],
    rises: Iterable[UpcomingRise],
    now: datetime,
    *,
    active: bool,
    outdoor: float | None,
    params: FlowParams,
    flowset_max: float | None = None,
) -> Proposal:
    """The flow Heizplan proposes (``docs/plan.md``, "Vorschlag"). With the master switch
    off (``active`` False) the thermostats still heat, so their demand still counts; only
    planned rises do not."""
    needs = list(needs)
    driving = {n.entity_id: max(0.0, n.kelvin) for n in needs if n.needed and n.online}
    targets = {n.entity_id: n.target for n in needs}
    offline = {n.entity_id for n in needs if not n.online}
    reason = Reason.DEMAND if driving else Reason.RISE
    for rise in rises if active and params.rise_lead > 0 else ():
        if (
            rise.kelvin <= 0
            or rise.entity_id in offline
            or not timedelta(0) <= rise.at - now <= timedelta(minutes=params.rise_lead)
        ):
            continue
        driving[rise.entity_id] = max(driving.get(rise.entity_id, 0.0), rise.kelvin)
        if rise.target is not None:
            targets[rise.entity_id] = rise.target
    if not driving:
        return Proposal(Reason.NO_DEMAND)
    rooms = _by_flow(driving, targets, outdoor, params)
    kelvin = driving[rooms[0]]
    known = [target for room in rooms if (target := targets.get(room)) is not None]
    of = RoomTargets(targets.get(rooms[0]), round(fmean(known), 1) if known else None)
    parts = flow_parts(params, outdoor, kelvin, flowset_max, of)
    pairs = tuple((targets.get(room), driving[room]) for room in rooms)
    return Proposal(reason, parts.flow, rooms, kelvin, sum(driving.values()), parts, pairs)


def _by_flow(
    driving: Mapping[str, float],
    targets: Mapping[str, float | None],
    outdoor: float | None,
    params: FlowParams,
) -> tuple[str, ...]:
    """The driving rooms by the flow each needs (before the limits), highest first. With one
    room temperature for all of them (fixed, average) that is the order of the demand."""

    def flow(room: str) -> float:
        if params.curve_reference is not Reference.HIGHEST:
            return driving[room]
        reference = room_reference(params, RoomTargets(highest=targets.get(room)))
        return base_flow(params, outdoor, reference) + params.gain * driving[room]

    return tuple(sorted(driving, key=lambda room: (-flow(room), -driving[room], room)))


def knob_limit(flow_desired: float | None, external_min: float | None) -> float | None:
    """The boiler's knob setting, when it shows: the boiler uses min(knob, eBUS setpoint),
    so a ``FlowTempDesired`` clearly below the effective external setpoint is the knob."""
    if flow_desired is None or external_min is None:
        return None
    return flow_desired if external_min - flow_desired >= KNOB_MARGIN else None


@dataclass(frozen=True, slots=True)
class BurnerRun:
    """One run of the burner (from the flame signal)."""

    start: datetime
    end: datetime | None = None  # None: still running


@dataclass(frozen=True, slots=True)
class BurnerStats:
    """Burner runs of the last 24 hours (of the time observed)."""

    starts: int = 0
    average_minutes: float | None = None  # of the finished runs
    short: int = 0  # finished runs shorter than SHORT_RUN
    hours_observed: float = 0.0  # up to 24
    missed: int | None = None  # heating starts the boiler counted but Heizplan missed

    def as_dict(self) -> dict[str, Any]:
        return {
            "missed": self.missed,
            "starts": self.starts,
            "average_minutes": (
                round(self.average_minutes, 1) if self.average_minutes is not None else None
            ),
            "short": self.short,
            "hours_observed": round(self.hours_observed, 1),
        }


def burner_stats(runs: Iterable[BurnerRun], now: datetime, observed_since: datetime) -> BurnerStats:
    """Starts, mean run time and short runs within the last 24 hours."""
    since = now - STATS_WINDOW
    recent = [run for run in runs if run.start >= since]
    minutes = [(run.end - run.start).total_seconds() / 60 for run in recent if run.end is not None]
    observed = min(STATS_WINDOW, max(timedelta(0), now - observed_since))
    return BurnerStats(
        starts=len(recent),
        average_minutes=fmean(minutes) if minutes else None,
        short=sum(1 for m in minutes if m < SHORT_RUN.total_seconds() / 60),
        hours_observed=observed.total_seconds() / 3600,
    )


def mean_spread(samples: Iterable[tuple[float | None, float | None, bool | None]]) -> float | None:
    """Mean flow - return of the samples taken while the burner ran (None: too few)."""
    spreads = [f - r for f, r, flame in samples if flame and f is not None and r is not None]
    return fmean(spreads) if len(spreads) >= SPREAD_MIN_SAMPLES else None


def recommendations(
    stats: BurnerStats,
    spread: float | None,
    pump_mode: str | None = None,
    postrun: float | None = None,
) -> tuple[Recommendation, ...]:
    """Advice from what was observed (only with enough data)."""
    found: list[Recommendation] = []
    if (
        pump_mode is not None
        and pump_mode.lower() in ("post_run", "0")
        and (postrun is None or postrun < POSTRUN_MIN)
    ):
        found.append(Recommendation.PUMP_POSTRUN)
    if (
        stats.hours_observed >= CYCLING_MIN_HOURS
        and stats.starts >= CYCLING_MIN_RUNS
        and stats.average_minutes is not None
        and stats.average_minutes < SHORT_RUN.total_seconds() / 60
    ):
        found.append(Recommendation.SHORT_CYCLING)
    if spread is not None and spread < LOW_SPREAD:
        found.append(Recommendation.LOW_SPREAD)
    return tuple(found)


@dataclass(frozen=True, slots=True)
class SetModeSeen:
    """``SetMode`` sent by a controller on the bus (e.g. the VRT 350)."""

    at: datetime
    flow: float | None  # flow setpoint; 0 while blocked
    blocked: bool  # disablehc


@dataclass(frozen=True, slots=True)
class Sample:
    """A point of the short history the spread is computed from (every 2 minutes).

    The card's curves come from the Home Assistant history of the boiler sensors.
    """

    at: datetime
    flow: float | None
    return_: float | None
    flame: bool | None


@dataclass(slots=True)
class BoilerValues:
    """Values read from the boiler (None: unknown or too old)."""

    flow: float | None = None
    return_: float | None = None
    flame: bool | None = None
    state_number: int | None = None
    pump: bool | None = None  # heating circuit pump runs
    modulation: float | None = None
    pressure: float | None = None
    flow_desired: float | None = None
    external_min: float | None = None
    error: float | None = None  # F.xx; 0: none

    @property
    def knob(self) -> float | None:
        """The boiler's knob, when it limits the flow."""
        return knob_limit(self.flow_desired, self.external_min)

    def as_dict(self) -> dict[str, Any]:
        return {
            "flow": self.flow,
            "return": self.return_,
            "flame": self.flame,
            "state_number": self.state_number,
            "pump": self.pump,
            "modulation": self.modulation,
            "pressure": self.pressure,
            "flow_desired": self.flow_desired,
            "external_min": self.external_min,
            "error": self.error,
        }
