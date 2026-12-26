"""What the boiler did per day: burner runs, power, outdoor temperature, demand.

Kept for more than a year, over restarts, so that days with the room controller can be
compared with days under Heizplan's control, and cold days with mild ones. Gas comes from
:mod:`.gas` when the days are shown. Pure logic; :mod:`.day_log` feeds and stores it.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable, Mapping
from dataclasses import asdict, dataclass, field
from datetime import date, timedelta
from typing import Any, Final

from .logic import PARAMS

TICK_HOURS: Final = 2 / 60  # one sample of the reader
DAYS_KEPT: Final = 400
DAYS_SHOWN: Final = 30
COMPARED: Final = timedelta(days=60)
COMPLETE_HOURS: Final = 22.5  # a day observed for less is not compared (DST: 23 h)
LOW_POWER: Final = 60.0  # % modulation and below: "small" power
# degree days as in heating bills: against 20 °C, only days colder than 15 °C on average
ROOM: Final = 20.0
HEATING_LIMIT: Final = 15.0

# advice for the slope of the heating curve
ADVICE_WITHIN: Final = timedelta(days=14)
ADVICE_TICKS: Final = 90  # 3 h of heating in which the curve decided the flow
ADVICE_DAYS: Final = 3
LACK_FINE: Final = 0.3  # K a room lacks anyway while it is heated (tolerance)
LACK_MUCH: Final = 0.6
DUTY_LITTLE: Final = 0.3  # share of the time with demand: rooms are warm quickly
COLD: Final = 10.0  # °C on average: little demand on milder days says nothing
STEP: Final = 0.1
STEP_MAX: Final = 0.3
MOMENT: Final = 0.05  # share of a day


@dataclass(slots=True)
class Day:
    """Sums of one local day; the ticks come every two minutes while the boiler is read."""

    ticks: int = 0
    active: int = 0  # ticks under Heizplan's control
    demand: int = 0  # ticks in which rooms needed heat
    starts: int = 0
    runs: int = 0  # finished runs, counted on the day they began
    burn: float = 0.0  # s of the finished runs
    modulated: int = 0  # readings of the modulation during runs
    low: int = 0  # of these with small power
    outdoor: float = 0.0  # sum of the temperatures
    outdoor_ticks: int = 0
    # for the advice, under Heizplan's control
    curve: str = ""  # the parameters of the curve these belong to
    decided: int = 0  # ticks of heating in which the curve decided the flow
    steady: int = 0  # of these with a room that does not get warmer any more
    lack: float = 0.0  # sum of K it lacked then
    rise: float = 0.0  # sum of the K the curve adds per 1.0 of slope

    @property
    def hours(self) -> float:
        return self.ticks * TICK_HOURS

    @property
    def mean_outdoor(self) -> float | None:
        return self.outdoor / self.outdoor_ticks if self.outdoor_ticks else None

    @property
    def degrees(self) -> float | None:
        """Degree days (K x days) of a complete day; None on a mild or unknown one."""
        mean = self.mean_outdoor
        if mean is None or mean >= HEATING_LIMIT or self.hours < COMPLETE_HOURS:
            return None
        return ROOM - mean

    @property
    def mode(self) -> str | None:
        """Who controlled the boiler (a moment does not count, e.g. a restart): ``active``,
        ``observe``, or None: both that day."""
        if self.active <= self.ticks * MOMENT:
            return "observe"
        return "active" if self.active >= self.ticks * (1 - MOMENT) else None


@dataclass(frozen=True, slots=True)
class Decided:
    """A moment of heating in which the heating curve decided the flow."""

    curve: str  # its parameters
    lack: float | None = None  # K the deciding room lacks and goes on lacking
    rise: float = 0.0  # K the curve adds per 1.0 of slope


@dataclass(frozen=True, slots=True)
class SlopeAdvice:
    """A better slope of the heating curve, from what the rooms did."""

    slope: float
    lack: float | None  # K the deciding room went on lacking (None: it never did for long)
    duty: float  # share of the time with demand
    days: int

    def as_dict(self) -> dict[str, Any]:
        return {
            "slope": self.slope,
            "lack": None if self.lack is None else round(self.lack, 1),
            "duty": round(self.duty, 2),
            "days": self.days,
        }


@dataclass(slots=True)
class DayStats:
    """The days and what has to be remembered with them."""

    days: dict[date, Day] = field(default_factory=dict)
    limiter: int | None = None  # d.60 as last seen: cut-offs of the temperature limiter
    # warnings (:mod:`.alerts`): not over yet, and those nobody has got yet (title, text)
    reported: dict[str, str] = field(default_factory=dict)
    unsent: dict[str, tuple[str, str]] = field(default_factory=dict)

    def day(self, day: date) -> Day:
        """The sums of a day, to be added to."""
        found = self.days.get(day)
        if found is None:
            found = self.days[day] = Day()
            for old in sorted(self.days)[:-DAYS_KEPT]:
                del self.days[old]
        return found

    def tick(
        self,
        day: date,
        *,
        active: bool,
        demand: bool,
        outdoor: float | None,
        decided: Decided | None = None,
    ) -> None:
        """Two more minutes in which the boiler was read."""
        found = self.day(day)
        found.ticks += 1
        found.active += active
        found.demand += demand
        if outdoor is not None:
            found.outdoor += outdoor
            found.outdoor_ticks += 1
        if decided is None:
            return
        if decided.curve != found.curve:  # what was seen with another curve says nothing
            found.curve = decided.curve
            found.decided = found.steady = 0
            found.lack = found.rise = 0.0
        found.decided += 1
        if decided.lack is not None:
            found.steady += 1
            found.lack += decided.lack
            found.rise += decided.rise

    # -- results -------------------------------------------------------------

    def summary(self, today: date, gas: Callable[[date], float | None]) -> dict[str, Any]:
        """The last days and the comparison for the card; ``gas``: m³ of a day."""
        shown = [d for d in sorted(self.days) if timedelta(0) <= today - d < _DAYS_SHOWN]
        whole = [
            (found, gas(day))
            for day, found in self.days.items()
            if timedelta(0) < today - day <= COMPARED and found.hours >= COMPLETE_HOURS
        ]
        return {
            "days": [_shown(day, self.days[day], gas(day), day == today) for day in shown],
            "compare": {
                mode: _compared([pair for pair in whole if pair[0].mode == mode])
                for mode in ("observe", "active")
            },
        }

    def advice(self, today: date, curve: str, slope: float, gain: float) -> SlopeAdvice | None:
        """A better slope, once enough was seen with this curve.

        The gain adds flow for what a room lacks. If rooms go on lacking more than the usual
        tolerance, the curve should bring that flow itself; if they seldom need heat although
        it is cold, less will do."""
        days = [
            day
            for at, day in self.days.items()
            if timedelta(0) <= today - at <= ADVICE_WITHIN and day.decided and day.curve == curve
        ]
        if len(days) < ADVICE_DAYS or sum(day.decided for day in days) < ADVICE_TICKS:
            return None
        duty = sum(day.demand for day in days) / max(1, sum(day.ticks for day in days))
        steady = [day for day in days if day.steady]
        ticks = sum(day.steady for day in steady)
        lack = sum(day.lack for day in steady) / ticks if ticks else None
        rise = sum(day.rise for day in steady) / ticks if ticks else 0.0
        much = lack is not None and lack > LACK_MUCH and rise > 0
        if lack is not None and much and len(steady) >= ADVICE_DAYS and ticks >= ADVICE_TICKS:
            days = steady
            step = min(STEP_MAX, max(STEP, round(gain * (lack - LACK_FINE) / rise, 1)))
        elif (lack is None or lack <= LACK_FINE) and duty < DUTY_LITTLE and _cold(days):
            step = -STEP
        else:
            return None
        spec = PARAMS["curve_slope"]
        better = min(spec.maximum, max(spec.minimum, round(slope + step, 1)))
        return SlopeAdvice(better, lack, duty, len(days)) if better != slope else None

    # -- storage -------------------------------------------------------------

    def to_dict(self) -> dict[str, Any]:
        """Only what is not zero: more than a year of days stays small."""
        return {
            "limiter": self.limiter,
            "reported": dict(self.reported),
            "unsent": {kind: list(texts) for kind, texts in self.unsent.items()},
            "days": {
                day.isoformat(): {
                    k: v if isinstance(v, str) else round(v, 2)
                    for k, v in asdict(found).items()
                    if v
                }
                for day, found in self.days.items()
            },
        }

    @classmethod
    def from_dict(cls, raw: Mapping[str, Any]) -> DayStats:
        """Read the stored days (raises if they are damaged)."""
        known = {name: type(value) for name, value in asdict(Day()).items()}
        limiter = raw["limiter"]
        return cls(
            {
                date.fromisoformat(day): Day(
                    **{k: known[k](v) for k, v in found.items() if k in known}
                )
                for day, found in raw["days"].items()
            },
            None if limiter is None else int(limiter),
            {str(kind): str(what) for kind, what in raw["reported"].items()},
            {str(kind): (str(title), str(more)) for kind, (title, more) in raw["unsent"].items()},
        )


_DAYS_SHOWN: Final = timedelta(days=DAYS_SHOWN)


def _cold(days: Iterable[Day]) -> bool:
    known = [mean for day in days if (mean := day.mean_outdoor) is not None]
    return bool(known) and sum(known) / len(known) < COLD


def _shown(day: date, found: Day, gas: float | None, today: bool) -> dict[str, Any]:
    degrees = None if today else found.degrees
    outdoor = found.mean_outdoor
    return {
        "day": day.isoformat(),
        "hours": round(found.hours, 1),
        "mode": found.mode,
        "starts": found.starts,
        "minutes": round(found.burn / found.runs / 60, 1) if found.runs else None,
        "low": round(100 * found.low / found.modulated) if found.modulated else None,
        "outdoor": None if outdoor is None else round(outdoor, 1),
        "gas": None if gas is None else round(gas, 2),
        # m³ per degree day: comparable between cold and mild days
        "per_degree": None if gas is None or degrees is None else round(gas / degrees, 3),
    }


def _compared(days: Iterable[tuple[Day, float | None]]) -> dict[str, Any] | None:
    """Means of the complete days of one mode (None: there are none)."""
    found = list(days)
    if not found:
        return None
    runs = sum(day.runs for day, _ in found)
    modulated = sum(day.modulated for day, _ in found)
    outdoor = [mean for day, _ in found if (mean := day.mean_outdoor) is not None]
    cold = [
        (gas, degrees)
        for day, gas in found
        if gas is not None and (degrees := day.degrees) is not None
    ]
    return {
        "days": len(found),
        "starts": round(sum(day.starts for day, _ in found) / len(found), 1),
        "minutes": round(sum(day.burn for day, _ in found) / runs / 60, 1) if runs else None,
        "low": round(100 * sum(day.low for day, _ in found) / modulated) if modulated else None,
        "outdoor": round(sum(outdoor) / len(outdoor), 1) if outdoor else None,
        "per_degree": (
            round(sum(gas for gas, _ in cold) / sum(degrees for _, degrees in cold), 3)
            if cold
            else None
        ),
    }
