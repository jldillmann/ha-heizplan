"""Pure calculation layer of the Heizplan integration.

No Home Assistant imports. Every function gets the data and "now" passed in
and answers two questions: which target applies to a room at a given instant,
and when the next switching point is.

Time handling:

* ``now`` is always a timezone-aware datetime; ``tz`` is the Home Assistant
  time zone. Slot start times and absence periods are local wall-clock times.
* All comparisons are done in UTC. Python compares aware datetimes that share
  the same ``tzinfo`` by wall time and ignores ``fold``, which gives wrong
  results in the repeated hour of a DST fall-back.
* A local wall time that does not exist (DST spring-forward gap) maps to the
  first valid instant after the gap. An ambiguous wall time (fall-back) maps
  to its first occurrence (``fold=0``).

Holidays:

* ``holidays`` holds local dates (a set, or a mapping date -> name). It must
  cover at least today -7 ... today +8 days (local dates): the look-back for
  the last slot reaches today -7, the search for the next slot today +7, and
  the extra day keeps the data valid when the date changes between fetching
  the holidays and evaluating. Dates outside that window are ignored.
"""

from __future__ import annotations

from collections.abc import Iterator, Mapping, Sequence, Set
from dataclasses import dataclass, field, replace
from datetime import UTC, date, datetime, time, timedelta, tzinfo
from enum import StrEnum
from typing import Any, Final

from .models import Absence, HeizplanData, OverrideKind, RoomPlan, Slot
from .settings import WEEKDAYS, AwayMode, OverrideMode, Settings

type Holidays = Mapping[date, str] | Set[date]  # local dates, today -7 ... today +8

LOOKBACK_DAYS = 7  # how far back to look for the last slot
LOOKAHEAD_DAYS = 8  # how many days (today included) to search for the next slot
TEMPERATURE_TOLERANCE = 0.05
PRESET_NONE = "none"
_JUST_BEFORE = timedelta(seconds=1)  # next_rise: the target before a change


class Reason(StrEnum):
    """Why a room gets (or does not get) a target."""

    NO_PLAN = "no_plan"  # entity has no plan
    DISABLED = "disabled"  # plan of the room is paused
    OVERRIDE = "override"  # manual change or boost active: leave the room alone
    ABSENCE = "absence"  # planned absence (holiday)
    AWAY = "away"  # nobody at home
    SCHEDULE = "schedule"  # weekly plan, exception or holiday plan
    NO_SLOT = "no_slot"  # plan has no slot at all within the look-back window
    UNAVAILABLE = "unavailable"  # thermostat missing, unavailable or removed (set by the runtime)


class RoomStatus(StrEnum):
    """What a room is doing, for people (card, status entity): see :func:`outlook`."""

    PLAN = "plan"  # follows its weekly plan
    MANUAL = "manual"  # manual change active
    BOOST = "boost"  # boost active
    ABSENCE = "absence"  # planned absence
    AWAY = "away"  # nobody at home
    OFFLINE = "offline"  # thermostat unreachable (or removed)
    PAUSED = "paused"  # plan of the room is paused
    NO_PLAN = "no_plan"  # no plan for this thermostat


@dataclass(frozen=True, slots=True)
class Target:
    """What a climate entity should be set to: a temperature or a preset."""

    temperature: float | None = None
    preset: str | None = None

    def __post_init__(self) -> None:
        if (self.temperature is None) == (self.preset is None):
            raise ValueError("target needs exactly one of temperature or preset")

    @classmethod
    def from_slot(cls, slot: Slot) -> Target:
        return cls(temperature=slot.temperature, preset=slot.preset)


@dataclass(frozen=True, slots=True)
class DecisionInputs:
    """What all decisions are made from: the data and the holidays."""

    data: HeizplanData
    holidays: Holidays


@dataclass(frozen=True, slots=True)
class Decision:
    """Result of :func:`resolve`. ``target`` is None when nothing is to be set."""

    reason: Reason
    target: Target | None = None


@dataclass(frozen=True, slots=True)
class Outlook:
    """The status of a room with what the card shows next to it. See :func:`outlook`."""

    status: RoomStatus
    until: datetime | None = None  # end of the manual change, boost or planned absence
    next_at: datetime | None = None  # next slot change (status ``plan`` only)
    next_target: Target | None = None  # what applies from ``next_at``


@dataclass(frozen=True, slots=True)
class SetPreset:
    """Call ``climate.set_preset_mode``."""

    preset: str


@dataclass(frozen=True, slots=True)
class SetTemperature:
    """Call ``climate.set_temperature``."""

    temperature: float


type Action = SetPreset | SetTemperature


# ---------------------------------------------------------------------------
# time helpers
# ---------------------------------------------------------------------------


def localize(naive: datetime, tz: tzinfo) -> datetime:
    """Turn a naive local wall time into an aware instant (in ``tz``).

    Non-existent times (spring-forward gap) map to the first valid instant
    after the gap; ambiguous times (fall-back) to the first occurrence.
    """
    candidate = naive.replace(tzinfo=tz, fold=0)
    if candidate.astimezone(UTC).astimezone(tz).replace(tzinfo=None) == naive:
        return candidate.astimezone(UTC).astimezone(tz)
    # In the gap: fold=0 and fold=1 map to the instants on either side of
    # the transition. Search the transition instant (1 s resolution).
    first = candidate.astimezone(UTC)
    second = naive.replace(tzinfo=tz, fold=1).astimezone(UTC)
    low, high = min(first, second), max(first, second)
    offset_after = high.astimezone(tz).utcoffset()
    while high - low > timedelta(seconds=1):
        mid = low + timedelta(seconds=(high - low).total_seconds() // 2)
        if mid.astimezone(tz).utcoffset() == offset_after:
            high = mid
        else:
            low = mid
    return high.astimezone(tz)


def _slot_instant(day: date, slot: Slot, tz: tzinfo) -> datetime:
    """UTC instant at which ``slot`` starts on local date ``day``."""
    return localize(datetime.combine(day, slot.start), tz).astimezone(UTC)


def _absence_bounds(absence: Absence, tz: tzinfo) -> tuple[datetime, datetime]:
    """UTC instants of an absence's local start and end."""
    return (
        localize(absence.start, tz).astimezone(UTC),
        localize(absence.end, tz).astimezone(UTC),
    )


def _absence_active(absence: Absence, now_utc: datetime, tz: tzinfo) -> bool:
    """Whether ``absence`` covers the instant ``now_utc`` (start incl., end excl.).

    Uses the same localized instants as :func:`due_times`, so an absence
    ending in the repeated hour of a DST fall-back ends at its first
    occurrence and does not become active again in the second one.
    """
    start, end = _absence_bounds(absence, tz)
    return start <= now_utc < end


def active_absences(absences: Sequence[Absence], now: datetime, tz: tzinfo) -> list[Absence]:
    """The absences that cover the aware instant ``now``."""
    now_utc = now.astimezone(UTC)
    return [a for a in absences if _absence_active(a, now_utc, tz)]


@dataclass(frozen=True, slots=True)
class AbsenceEnd:
    """Result of :func:`end_absences`."""

    absences: list[Absence]  # all absences afterwards
    ended: list[str]  # running ones, ended now
    deleted: list[str]  # not running ones, removed (only when asked for by id)


def end_absences(
    absences: Sequence[Absence], now: datetime, tz: tzinfo, absence_id: str | None = None
) -> AbsenceEnd:
    """End the running absences, or only ``absence_id`` (deleted if it is not running).

    The end moves to the current local minute (absences have minute precision), so the absence
    is over at once; one that started in this minute is dropped (empty).
    """
    end = now.astimezone(tz).replace(tzinfo=None, second=0, microsecond=0)
    running = {a.id for a in active_absences(absences, now, tz)}
    result: list[Absence] = []
    ended: list[str] = []
    deleted: list[str] = []
    for absence in absences:
        if absence.id != absence_id and (absence_id is not None or absence.id not in running):
            result.append(absence)
        elif absence.id in running:
            ended.append(absence.id)
            if end > absence.start:  # started in this minute: nothing left to keep
                result.append(replace(absence, end=end))
        else:
            deleted.append(absence.id)
    return AbsenceEnd(result, ended, deleted)


def ended_absences(absences: Sequence[Absence], now: datetime, tz: tzinfo) -> list[str]:
    """Ids of the absences that are over at ``now``."""
    now_utc = now.astimezone(UTC)
    return [a.id for a in absences if _absence_bounds(a, tz)[1] <= now_utc]


def _add(now: datetime, delta: timedelta, tz: tzinfo) -> datetime:
    """Absolute (not wall-clock) addition, result in ``tz``."""
    return (now.astimezone(UTC) + delta).astimezone(tz)


# ---------------------------------------------------------------------------
# schedule
# ---------------------------------------------------------------------------


def day_slots(
    plan: RoomPlan, day: date, holidays: Holidays, settings: Settings
) -> tuple[Slot, ...]:
    """Slots valid on local date ``day``: exception > holiday > weekday.

    An exception with an empty slot list means "no switching on this day".
    Slots are sorted by start time (invariant of :class:`RoomPlan`).
    """
    exception = plan.exceptions.get(day)
    if exception is not None:
        slots = exception
    elif settings.holidays and day in holidays:
        slots = plan.days[settings.holiday_weekday % WEEKDAYS]
    else:
        slots = plan.days[day.weekday()]
    return slots


def scheduled_target(
    plan: RoomPlan, now: datetime, tz: tzinfo, holidays: Holidays, settings: Settings
) -> Target | None:
    """Target of the slot active at ``now``.

    If no slot of today has started yet, the last slot of the most recent
    previous day with slots applies (look-back up to 7 days).
    """
    now_utc = now.astimezone(UTC)
    today = now.astimezone(tz).date()
    active: Slot | None = None
    for slot in day_slots(plan, today, holidays, settings):
        if _slot_instant(today, slot, tz) <= now_utc:
            active = slot
    if active is not None:
        return Target.from_slot(active)
    for back in range(1, LOOKBACK_DAYS + 1):
        slots = day_slots(plan, today - timedelta(days=back), holidays, settings)
        if slots:
            return Target.from_slot(slots[-1])
    return None


def exception_applies(plan: RoomPlan, now: datetime, tz: tzinfo) -> bool:
    """Whether the exception of today (if any) has a slot that has started at ``now``."""
    local = now.astimezone(tz)
    slots = plan.exceptions.get(local.date())
    return slots is not None and len(slots) > 0 and slots[0].start <= local.time()


def next_slot_change(
    plan: RoomPlan, now: datetime, tz: tzinfo, holidays: Holidays, settings: Settings
) -> datetime | None:
    """Start of the next slot strictly after ``now`` (aware, in ``tz``).

    Searches today and the following 7 days.
    """
    start = next(_slot_starts(plan, now, tz, holidays, settings), None)
    return start.astimezone(tz) if start is not None else None


def _slot_starts(
    plan: RoomPlan, now: datetime, tz: tzinfo, holidays: Holidays, settings: Settings
) -> Iterator[datetime]:
    """Slot starts (UTC) strictly after ``now``, in order, today and the following 7 days."""
    now_utc = now.astimezone(UTC)
    today = now.astimezone(tz).date()
    for ahead in range(LOOKAHEAD_DAYS):
        day = today + timedelta(days=ahead)
        yield from sorted(
            instant
            for slot in day_slots(plan, day, holidays, settings)
            if (instant := _slot_instant(day, slot, tz)) > now_utc
        )


# ---------------------------------------------------------------------------
# decision
# ---------------------------------------------------------------------------


def _away_target(settings: Settings, preset_modes: Sequence[str]) -> Target:
    if settings.away_mode is AwayMode.AWAY and "away" in preset_modes:
        return Target(preset="away")
    if settings.away_mode is AwayMode.ECO and "eco" in preset_modes:
        return Target(preset="eco")
    return Target(temperature=settings.away_temperature)


def resolve(
    entity_id: str,
    data: HeizplanData,
    now: datetime,
    tz: tzinfo,
    holidays: Holidays,
    *,
    away: bool,
    preset_modes: Sequence[str],
) -> Decision:
    """Decide what ``entity_id`` should be set to at ``now``.

    Priority: override/boost → planned absence → away → schedule
    (exception → holiday → weekday). Rooms without plan or with a paused
    plan are never touched.
    """
    plan = data.rooms.get(entity_id)
    if plan is None:
        return Decision(Reason.NO_PLAN)
    if not plan.enabled:
        return Decision(Reason.DISABLED)
    override = data.overrides.get(entity_id)
    if override is not None and override.active(now):
        return Decision(Reason.OVERRIDE)
    now_utc = now.astimezone(UTC)
    for absence in data.absences:
        if _absence_active(absence, now_utc, tz):
            return Decision(Reason.ABSENCE, Target(temperature=absence.temperature_for(entity_id)))
    if away:
        return Decision(Reason.AWAY, _away_target(data.settings, preset_modes))
    target = scheduled_target(plan, now, tz, holidays, data.settings)
    if target is None:
        return Decision(Reason.NO_SLOT)
    return Decision(Reason.SCHEDULE, target)


_STATUS_OF_REASON = {
    Reason.NO_PLAN: RoomStatus.NO_PLAN,
    Reason.DISABLED: RoomStatus.PAUSED,
    Reason.ABSENCE: RoomStatus.ABSENCE,
    Reason.AWAY: RoomStatus.AWAY,
    Reason.SCHEDULE: RoomStatus.PLAN,
    Reason.NO_SLOT: RoomStatus.PLAN,
    Reason.UNAVAILABLE: RoomStatus.OFFLINE,
}


def outlook(
    entity_id: str, reason: Reason, inputs: DecisionInputs, now: datetime, tz: tzinfo
) -> Outlook:
    """Status of a room after a decision with ``reason``, and what comes next.

    ``until``: end of a manual change (None: until reset), boost or planned
    absence. ``next_at`` / ``next_target``: only for a room following its
    plan, the next slot change and what applies then.
    """
    data, holidays = inputs.data, inputs.holidays
    if reason is Reason.OVERRIDE:
        override = data.overrides.get(entity_id)
        boost = override is not None and override.kind is OverrideKind.BOOST
        return Outlook(
            RoomStatus.BOOST if boost else RoomStatus.MANUAL,
            until=override.until if override is not None else None,
        )
    status = _STATUS_OF_REASON[reason]
    if reason is Reason.ABSENCE:
        now_utc = now.astimezone(UTC)
        absence = next((a for a in data.absences if _absence_active(a, now_utc, tz)), None)
        until = _absence_bounds(absence, tz)[1].astimezone(tz) if absence is not None else None
        return Outlook(status, until=until)
    plan = data.rooms.get(entity_id)
    if status is RoomStatus.PLAN and plan is not None:
        next_at = next_slot_change(plan, now, tz, holidays, data.settings)
        if next_at is not None:
            target = scheduled_target(plan, next_at, tz, holidays, data.settings)
            return Outlook(status, next_at=next_at, next_target=target)
    return Outlook(status)


def boost_target(
    settings: Settings, preset_modes: Sequence[str], temperature: float | None = None
) -> Target:
    """Target of a boost: the given temperature, else preset "boost", else the setting."""
    if temperature is None and "boost" in preset_modes:
        return Target(preset="boost")
    return Target(
        temperature=temperature if temperature is not None else settings.boost_temperature
    )


def override_until(
    plan: RoomPlan, now: datetime, tz: tzinfo, holidays: Holidays, settings: Settings
) -> datetime | None:
    """Expiry of a manual change made at ``now`` (None = until reset)."""
    if settings.override_mode is OverrideMode.UNLIMITED:
        return None
    fallback = _add(now, timedelta(hours=settings.override_hours), tz)
    if settings.override_mode is OverrideMode.DURATION:
        return fallback
    return next_slot_change(plan, now, tz, holidays, settings) or fallback


@dataclass(frozen=True, slots=True)
class DueTimes:
    """Future instants (UTC) at which decisions may change. See :func:`due_times`."""

    rooms: dict[str, datetime]  # per entity: next slot change or override expiry
    all_rooms: datetime | None  # next absence start or end (affects every room)

    @property
    def earliest(self) -> datetime | None:
        """The next of all these instants, or None if nothing is pending."""
        candidates = list(self.rooms.values())
        if self.all_rooms is not None:
            candidates.append(self.all_rooms)
        return min(candidates) if candidates else None


def due_times(data: HeizplanData, now: datetime, tz: tzinfo, holidays: Holidays) -> DueTimes:
    """When each room has to be evaluated next, and when all rooms have to.

    A room is due at its next slot change (enabled plans only) or at the
    expiry of its override, whichever comes first. Absence starts and ends
    concern all rooms. Only instants strictly after ``now`` count.
    """
    now_utc = now.astimezone(UTC)
    candidates: dict[str, list[datetime]] = {}
    for entity_id, plan in data.rooms.items():
        if plan.enabled:
            change = next_slot_change(plan, now, tz, holidays, data.settings)
            if change is not None:
                candidates.setdefault(entity_id, []).append(change.astimezone(UTC))
    for entity_id, override in data.overrides.items():
        if override.until is not None and override.until.astimezone(UTC) > now_utc:
            candidates.setdefault(entity_id, []).append(override.until.astimezone(UTC))
    bounds = [
        instant
        for absence in data.absences
        for instant in _absence_bounds(absence, tz)
        if instant > now_utc
    ]
    return DueTimes(
        rooms={entity_id: min(times) for entity_id, times in candidates.items()},
        all_rooms=min(bounds) if bounds else None,
    )


@dataclass(frozen=True, slots=True)
class RoomTraits:
    """What :func:`next_rise` needs to know about a thermostat."""

    preset_modes: Sequence[str] = ()
    preset_temperatures: Mapping[str, float] = field(default_factory=dict)  # lower case -> °C
    setpoint: float | None = None  # held now; the temperature of a manual change or boost


def _temperature_at(
    entity_id: str, inputs: DecisionInputs, at: datetime, tz: tzinfo, traits: RoomTraits
) -> float | None:
    """Temperature a room has at ``at`` (None: none or unknown).

    What :func:`resolve` decides; while a manual change or boost applies, the setpoint the
    thermostat holds now.
    """
    decision = resolve(
        entity_id,
        inputs.data,
        at.astimezone(tz),
        tz,
        inputs.holidays,
        away=inputs.data.away,
        preset_modes=traits.preset_modes,
    )
    if decision.reason is Reason.OVERRIDE:
        return traits.setpoint
    return target_temperature(decision.target, traits.preset_temperatures)


@dataclass(frozen=True, slots=True)
class Rise:
    """The next planned rise of a target temperature. See :func:`next_rise`."""

    at: datetime  # in ``tz``
    entity_id: str
    temperature: float  # target from ``at`` on
    delta: float  # K above the temperature before ``at``
    others: tuple[Rise, ...] = ()  # of further rooms at the same instant

    def as_dict(self) -> dict[str, str | float]:
        return {
            "at": self.at.isoformat(),
            "entity_id": self.entity_id,
            "temperature": self.temperature,
            "delta": self.delta,
        }


def next_rise(
    data: HeizplanData,
    now: datetime,
    tz: tzinfo,
    holidays: Holidays,
    rooms: Mapping[str, RoomTraits],
) -> Rise | None:
    """The earliest instant after ``now`` at which a room's temperature goes up.

    Candidates are the slot starts of today and the following 7 days, the ends of manual
    changes and boosts, and the starts and ends of planned absences. At each, the
    temperature from then on is compared with the one before (see :func:`_temperature_at`;
    ``rooms`` holds the traits of each thermostat, a missing one counts as unknown).

    - A preset counts with its temperature in ``RoomTraits.preset_temperatures``; a change
      from or to a temperature that is unknown is no rise.
    - The away state stays as it is now: while away there is no rise (presence and
      preheat switching it off are not foreseen).
    - Absence bounds beyond the holiday window are judged without holidays.
    - On the same instant the first room in the room order wins, the rest are its ``others``.
    """
    inputs = DecisionInputs(data, holidays)
    now_utc = now.astimezone(UTC)
    # up to here every change of the schedule is a slot start, so the temperature after
    # one candidate is the temperature before the next
    horizon = localize(
        datetime.combine(now.astimezone(tz).date() + timedelta(days=LOOKAHEAD_DAYS), time()), tz
    ).astimezone(UTC)
    absence_bounds = [
        instant for a in data.absences for instant in _absence_bounds(a, tz) if instant > now_utc
    ]
    first: list[Rise] = []  # the earliest ones, all at the same instant
    for entity_id in data.ordered(data.rooms):
        if not data.rooms[entity_id].enabled:
            continue
        traits = rooms.get(entity_id, RoomTraits())
        instants = [
            *_slot_starts(data.rooms[entity_id], now, tz, holidays, data.settings),
            *absence_bounds,
        ]
        override = data.overrides.get(entity_id)
        if override is not None and override.until is not None and override.until > now_utc:
            instants.append(override.until.astimezone(UTC))
        before = _temperature_at(entity_id, inputs, now_utc, tz, traits)
        for instant in sorted(set(instants)):
            if first and instant > first[0].at:
                break
            if instant > horizon:
                before = _temperature_at(entity_id, inputs, instant - _JUST_BEFORE, tz, traits)
            after = _temperature_at(entity_id, inputs, instant, tz, traits)
            if after is not None and before is not None and after - before > TEMPERATURE_TOLERANCE:
                if first and instant < first[0].at:
                    first = []
                delta = round(after - before, 1)
                first.append(Rise(instant.astimezone(tz), entity_id, after, delta))
                break
            before = after
    return replace(first[0], others=tuple(first[1:])) if first else None


def quick_exception(
    plan: RoomPlan,
    day: date,
    target: Target,
    *,
    now: datetime,
    tz: tzinfo,
    holidays: Holidays,
    settings: Settings,
    from_now: bool,
) -> tuple[Slot, ...] | None:
    """Slots of an exception that holds ``target`` on ``day`` (quick action).

    The target applies from now on (``from_now``, today: the slots of the day before
    this minute stay) or from the first slot of the plan of that day (a later day: what
    comes before it is the evening of the day before). It holds until the start of the
    day's last plan slot, which keeps the setback of the evening and night. A day
    without a later slot hands back to the plan at 23:59, with what it has then.
    None: nothing is left of today (from 23:59).
    """
    base = day_slots(plan.with_exception(day, None), day, holidays, settings)
    end = time(23, 59)
    if from_now:
        start = now.astimezone(tz).time().replace(second=0, microsecond=0)
        if start >= end:
            return None
        kept = tuple(s for s in day_slots(plan, day, holidays, settings) if s.start < start)
    else:
        start = base[0].start if base else time(0, 0)
        kept = ()
    slots = (*kept, Slot(start, temperature=target.temperature, preset=target.preset))
    if base and base[-1].start > start:
        return (*slots, base[-1])  # the plan's last slot of the day takes over
    at_end = localize(datetime.combine(day, end), tz)
    resume = scheduled_target(plan.with_exception(day, None), at_end, tz, holidays, settings)
    if resume is not None and resume != target:
        slots = (*slots, Slot(end, temperature=resume.temperature, preset=resume.preset))
    return slots


# ---------------------------------------------------------------------------
# climate actions
# ---------------------------------------------------------------------------


def apply_steps(
    target: Target,
    current_preset: str | None,
    current_temperature: float | None,
    preset_modes: Sequence[str],
) -> list[Action]:
    """Climate actions needed to reach ``target`` (empty = nothing to do).

    A target preset is set only if it differs and the thermostat offers it.
    For a temperature, a preset other than "none" is cleared first (if "none"
    is offered), then the temperature is set. Without a preset to clear only if it differs
    by more than 0.05 K; after one always: Better Thermostat then restores the temperature
    from before the preset, whatever it shows now.
    """
    preset_now = (current_preset or PRESET_NONE).lower()
    if target.preset is not None:
        if preset_now != target.preset and target.preset in preset_modes:
            return [SetPreset(target.preset)]
        return []
    assert target.temperature is not None  # noqa: S101 - type narrowing, guaranteed by Target
    actions: list[Action] = []
    if preset_now != PRESET_NONE and PRESET_NONE in preset_modes:
        actions.append(SetPreset(PRESET_NONE))
    if (
        actions
        or current_temperature is None
        or abs(current_temperature - target.temperature) > TEMPERATURE_TOLERANCE
    ):
        actions.append(SetTemperature(target.temperature))
    return actions


# ---------------------------------------------------------------------------
# heat demand
# ---------------------------------------------------------------------------


# why Better Thermostat does not heat a room (``heating_blocked_by``), as far as Heizplan
# derives it from older versions without that attribute
BLOCKED_HVAC_OFF: Final = "hvac_off"
BLOCKED_WINDOW: Final = "window"
BLOCKED_DOOR: Final = "door"  # Better Thermostat door_open (treated like a window)
BLOCKED_NO_CALL_FOR_HEAT: Final = "no_call_for_heat"  # summer mode (outdoor temperature)


@dataclass(frozen=True, slots=True)
class HeatDemand:
    """How much a room needs heat. See :func:`heat_demand`."""

    current_temperature: float | None  # measured by the thermostat
    target_temperature: float | None  # planned target in °C (None: unknown, e.g. unknown preset)
    goal: float | None  # effective target: the planned one, the setpoint without a plan target
    kelvin: float  # target - current, 0 if it may not heat (off, window, blocked, offline)
    heating: bool  # the thermostat heats now (``hvac_action``), see :func:`_is_heating`
    blocked_by: str | None = None  # why it may not heat (``heating_blocked_by`` of BT)
    online: bool = True  # the thermostat is reachable
    # temperatures of the thermostat's presets (lower case -> °C), as far as it tells them
    preset_temperatures: Mapping[str, float] = field(default_factory=dict)
    # what ``kelvin`` is measured from: the goal, else the setpoint
    reference: float | None = None

    def as_dict(self) -> dict[str, Any]:
        return {
            "current_temperature": self.current_temperature,
            "target_temperature": self.target_temperature,
            "demand": self.kelvin,
            "heating": self.heating,
            "blocked_by": self.blocked_by,
            "preset_temperatures": dict(sorted(self.preset_temperatures.items())),
        }


def needs_heat(demand: HeatDemand) -> bool:
    """Whether a room needs heat: exactly while Better Thermostat heats it.

    Better Thermostat decides with its own tolerance (and learns from it); a second
    threshold here would disagree with it. The kelvin of the demand only sets how much
    flow the heat source should provide.
    """
    return demand.heating


# hvac_action values of a thermostat that heats now
HEATING_ACTIONS: Final = frozenset({"heating", "preheating"})


def _is_heating(hvac_action: str | None) -> bool:
    """Whether the thermostat reports that it heats.

    ``hvac_action`` is the documented signal ("heating" or "preheating" while heating,
    "idle" once the target is reached); without it the room does not count as heating.
    ``call_for_heat`` of Better Thermostat is never used for this: it is only the
    weather-based shutdown flag (outdoor temperature below the cut-off), the same for all
    rooms on one weather entity.
    """
    return hvac_action in HEATING_ACTIONS


def _blocked_reason(
    blocked_by: str | None, *, hvac_on: bool, window_open: bool, door_open: bool, summer: bool
) -> str | None:
    """Why a room may not heat: Better Thermostat's ``heating_blocked_by`` if it tells one,
    else derived (off, then window, then door, then summer mode)."""
    if blocked_by:
        return blocked_by
    if not hvac_on:
        return BLOCKED_HVAC_OFF
    if window_open:
        return BLOCKED_WINDOW
    if door_open:
        return BLOCKED_DOOR
    if summer:
        return BLOCKED_NO_CALL_FOR_HEAT
    return None


def target_temperature(
    target: Target | None, preset_temperatures: Mapping[str, float]
) -> float | None:
    """Temperature of a target: its own, or that of its preset if the thermostat tells it."""
    if target is None:
        return None
    if target.temperature is not None:
        return target.temperature
    assert target.preset is not None  # noqa: S101 - type narrowing, guaranteed by Target
    return preset_temperatures.get(target.preset.lower())


def heat_demand(
    target: Target | None,
    *,
    current: float | None = None,
    setpoint: float | None = None,
    preset_temperatures: Mapping[str, float] | None = None,
    hvac_on: bool = True,
    window_open: bool = False,
    door_open: bool = False,
    online: bool = True,
    call_for_heat: bool | None = None,
    hvac_action: str | None = None,
    blocked_by: str | None = None,
) -> HeatDemand:
    """Heat demand of a room: target minus current temperature, in K (never negative).

    The target is the planned one (``target``; a preset has the temperature in
    ``preset_temperatures``). Without a planned target (manual change, boost, paused
    room, no slot) the thermostat's ``setpoint`` is the ``goal``; a preset whose
    temperature is unknown has none (the demand then uses the setpoint). The demand is 0
    and the room does not heat while the thermostat is off, a window is open, Better
    Thermostat is in summer mode (``call_for_heat`` false), it is offline or a
    temperature is unknown (an open door counts like an open window). ``heating`` follows
    ``hvac_action`` (see :func:`_is_heating`);
    ``blocked_by`` is ``heating_blocked_by`` of Better Thermostat, else derived (see
    :func:`_blocked_reason`).
    """
    presets = dict(preset_temperatures or {})
    planned = target_temperature(target, presets)
    if not online:
        return HeatDemand(
            None, planned, None, 0.0, False, online=False, preset_temperatures=presets
        )
    goal = setpoint if target is None else planned
    summer = call_for_heat is False or blocked_by == BLOCKED_NO_CALL_FOR_HEAT
    may_heat = hvac_on and not window_open and not door_open and not summer and not blocked_by
    reference = goal if goal is not None else setpoint
    kelvin = 0.0
    if may_heat and reference is not None and current is not None:
        kelvin = round(max(0.0, reference - current), 1)
    return HeatDemand(
        current,
        planned,
        goal,
        kelvin,
        may_heat and _is_heating(hvac_action),
        _blocked_reason(
            blocked_by,
            hvac_on=hvac_on,
            window_open=window_open,
            door_open=door_open,
            summer=summer,
        ),
        preset_temperatures=presets,
        reference=reference,
    )


__all__ = [
    "BLOCKED_DOOR",
    "BLOCKED_HVAC_OFF",
    "BLOCKED_NO_CALL_FOR_HEAT",
    "BLOCKED_WINDOW",
    "HEATING_ACTIONS",
    "AbsenceEnd",
    "Action",
    "Decision",
    "DecisionInputs",
    "DueTimes",
    "HeatDemand",
    "Holidays",
    "Outlook",
    "Reason",
    "Rise",
    "RoomStatus",
    "RoomTraits",
    "SetPreset",
    "SetTemperature",
    "Target",
    "active_absences",
    "apply_steps",
    "boost_target",
    "day_slots",
    "due_times",
    "end_absences",
    "ended_absences",
    "exception_applies",
    "heat_demand",
    "localize",
    "needs_heat",
    "next_rise",
    "next_slot_change",
    "outlook",
    "override_until",
    "quick_exception",
    "resolve",
    "scheduled_target",
    "target_temperature",
]
