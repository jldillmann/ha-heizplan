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

TICK_HOURS: Final = 2 / 60  # one sample of the reader
DAYS_KEPT: Final = 400
DAYS_SHOWN: Final = 30
COMPARED: Final = timedelta(days=60)
COMPLETE_HOURS: Final = 20.0  # a day observed for less is not compared
LOW_POWER: Final = 60.0  # % modulation and below: "small" power
# degree days as in heating bills: against 20 °C, only days colder than 15 °C on average
ROOM: Final = 20.0
HEATING_LIMIT: Final = 15.0

# advice for the slope of the heating curve
ADVICE_WITHIN: Final = timedelta(days=14)
ADVICE_TICKS: Final = 90  # 3 h of steady heating in which the curve decided the flow
ADVICE_DAYS: Final = 3
LACK_FINE: Final = 0.3  # K a room lacks anyway while it is heated (tolerance)
LACK_MUCH: Final = 0.6
DUTY_LITTLE: Final = 0.3  # share of the time with demand: rooms are warm quickly
STEP: Final = 0.1
STEP_MAX: Final = 0.3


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
    # steady heating in which the curve decided the flow, for the advice
    steady: int = 0
    lack: float = 0.0  # sum of K the deciding room lacked
    rise: float = 0.0  # sum of the K the curve adds per 1.0 of slope
    slope: float = 0.0  # curve these three belong to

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
        """Who controlled the boiler: ``active``, ``observe``, or None: both that day."""
        return "active" if self.active == self.ticks else None if self.active else "observe"


@dataclass(frozen=True, slots=True)
class Steady:
    """A moment of steady heating in which the heating curve decided the flow."""

    lack: float  # K the deciding room lacks
    rise: float  # K the curve adds per 1.0 of slope
    slope: float


@dataclass(frozen=True, slots=True)
class SlopeAdvice:
    """A better slope of the heating curve, from what the rooms did."""

    slope: float
    lack: float  # K the rooms lacked on average
    duty: float  # share of the time with demand
    days: int

    def as_dict(self) -> dict[str, Any]:
        return {
            "slope": self.slope,
            "lack": round(self.lack, 1),
            "duty": round(self.duty, 2),
            "days": self.days,
        }


@dataclass(slots=True)
class DayStats:
    """The days and what has to be remembered with them."""

    days: dict[date, Day] = field(default_factory=dict)
    limiter: int | None = None  # d.60 as last seen: cut-offs of the temperature limiter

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
        steady: Steady | None = None,
    ) -> None:
        """Two more minutes in which the boiler was read."""
        found = self.day(day)
        found.ticks += 1
        found.active += active
        found.demand += demand
        if outdoor is not None:
            found.outdoor += outdoor
            found.outdoor_ticks += 1
        if steady is None:
            return
        if steady.slope != found.slope:  # what was seen with another curve says nothing
            found.slope, found.steady, found.lack, found.rise = steady.slope, 0, 0.0, 0.0
        found.steady += 1
        found.lack += steady.lack
        found.rise += steady.rise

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

    def advice(self, today: date, slope: float, gain: float) -> SlopeAdvice | None:
        """A better slope, once the rooms were heated steadily for long enough with this one.

        The gain adds flow for what a room lacks. If rooms go on lacking more than the usual
        tolerance, the curve should bring that flow itself; if they lack nothing and seldom
        need heat, less will do."""
        days = [
            day
            for at, day in self.days.items()
            if timedelta(0) <= today - at <= ADVICE_WITHIN and day.steady and day.slope == slope
        ]
        ticks = sum(day.steady for day in days)
        if len(days) < ADVICE_DAYS or ticks < ADVICE_TICKS:
            return None
        lack = sum(day.lack for day in days) / ticks
        rise = sum(day.rise for day in days) / ticks
        duty = sum(day.demand for day in days) / max(1, sum(day.ticks for day in days))
        if lack > LACK_MUCH and rise > 0:
            step = min(STEP_MAX, max(STEP, round(gain * (lack - LACK_FINE) / rise, 1)))
        elif lack <= LACK_FINE and duty < DUTY_LITTLE:
            step = -STEP
        else:
            return None
        return SlopeAdvice(round(slope + step, 1), lack, duty, len(days))

    # -- storage -------------------------------------------------------------

    def to_dict(self) -> dict[str, Any]:
        """Only what is not zero: more than a year of days stays small."""
        return {
            "limiter": self.limiter,
            "days": {
                day.isoformat(): {k: round(v, 2) for k, v in asdict(found).items() if v}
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
        )


_DAYS_SHOWN: Final = timedelta(days=DAYS_SHOWN)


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
