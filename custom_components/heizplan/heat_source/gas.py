"""Gas consumption from the energy counters of the boiler and readings of the gas meter.

Vaillant boilers add up modulation (%) x burner seconds in one counter per power stage
(``PrEnergySumHc1..3`` for heating, ``Hwc1..3`` for hot water). Their sum rises in
proportion to the energy burnt; how much gas a unit stands for follows from readings of the
gas meter. No Home Assistant objects in here; :mod:`.gas_meter` feeds and stores the state.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
import math
from typing import Any, Final

FULL_POWER: Final = 100.0  # units per second at 100 % modulation
# a counter is brought up to date when a run ends, so a step may cover a whole long run
STEP_SLACK: Final = timedelta(hours=24)
LOG_EVERY: Final = timedelta(minutes=10)
LOG_GAP: Final = timedelta(minutes=20)  # not read for longer: unknown when it was burnt
LOG_KEPT: Final = timedelta(days=14)  # how long ago a reading may be entered
DAYS_KEPT: Final = 31
READINGS_KEPT: Final = 100
MIN_SPAN: Final = 1.0  # m³ between first and last reading before they say anything
READ_ERROR: Final = 0.05  # m³ per reading: the counters lag behind a running burner
ENERGY_DEFAULT: Final = 10.5  # kWh/m³: calorific value x state number of the gas bill
ENERGY_MIN: Final = 7.0
ENERGY_MAX: Final = 13.0


@dataclass(frozen=True, slots=True)
class Reading:
    """The gas meter at one moment, with the units counted until then."""

    at: datetime
    value: float  # m³
    units: float

    def as_dict(self) -> dict[str, Any]:
        return {"at": self.at.isoformat(), "value": self.value, "units": self.units}


@dataclass(frozen=True, slots=True)
class Calibration:
    """What the readings say: m³ per unit and how sure that is."""

    factor: float
    accuracy: float  # +- %


def calibrate(readings: list[Reading]) -> Calibration | None:
    """Line through the readings (least squares); None while they span too little gas."""
    if len(readings) < 2 or readings[-1].value - readings[0].value < MIN_SPAN:
        return None
    count = len(readings)
    mean_units = sum(r.units for r in readings) / count
    mean_value = sum(r.value for r in readings) / count
    spread = sum((r.units - mean_units) ** 2 for r in readings)
    if spread <= 0:
        return None
    factor = sum((r.units - mean_units) * (r.value - mean_value) for r in readings) / spread
    if factor <= 0:
        return None
    error = READ_ERROR
    if count > 2:
        rest = sum((r.value - mean_value - factor * (r.units - mean_units)) ** 2 for r in readings)
        error = max(error, math.sqrt(rest / (count - 2)))
    return Calibration(factor, 200 * error / math.sqrt(spread) / factor)


@dataclass(slots=True)
class GasState:
    """Everything stored about the gas consumption."""

    counters: dict[str, float] = field(default_factory=dict)  # as last read from the boiler
    seen: dict[str, datetime] = field(default_factory=dict)
    units: float = 0.0  # counted by Heizplan; goes on when the boiler's counters start anew
    total: float = 0.0  # m³ since the first calibration; never falls when that changes
    days: dict[date, float] = field(default_factory=dict)  # units per day
    log: list[tuple[datetime, float]] = field(default_factory=list)  # units over time
    readings: list[Reading] = field(default_factory=list)
    energy: float = ENERGY_DEFAULT
    calibration: Calibration | None = None
    # a value that does not fit, until the next one confirms it (not stored)
    _doubt: dict[str, float] = field(default_factory=dict)

    # -- counting ------------------------------------------------------------

    def count(self, key: str, value: float, at: datetime, today: date) -> bool:
        """Take over a counter read from the boiler; True when gas was burnt."""
        before, seen = self.counters.get(key), self.seen.get(key)
        step = 0.0
        if before is not None and seen is not None:
            step = value - before
            if not 0 <= step <= _most(at - seen):
                # a reading error, or the counter began anew (reset, new electronics)
                doubted = self._doubt.get(key)
                if doubted is None or not 0 <= value - doubted <= _most(at - seen):
                    self._doubt[key] = value
                    return False
                step = value - doubted
        self._doubt.pop(key, None)
        self.counters[key], self.seen[key] = value, at
        self._add(step, today)
        self._write_log(at)
        return step > 0

    def _add(self, step: float, today: date) -> None:
        """``step`` 0 as well: the day was observed."""
        self.units += step
        if self.calibration is not None:
            self.total += step * self.calibration.factor
        self.days[today] = self.days.get(today, 0.0) + step
        for day in sorted(self.days)[:-DAYS_KEPT]:
            del self.days[day]

    def _write_log(self, at: datetime) -> None:
        log = self.log
        if len(log) > 1 and (
            log[-2][1] == log[-1][1] == self.units  # nothing burnt
            # the last entry moves on until it is far enough from the one before
            or (log[-1][0] - log[-2][0] < LOG_EVERY and at - log[-1][0] < LOG_EVERY)
        ):
            log[-1] = (at, self.units)
        else:
            log.append((at, self.units))
        while len(log) > 2 and at - log[1][0] > LOG_KEPT:
            log.pop(0)

    def units_at(self, at: datetime) -> float | None:
        """Units counted until ``at`` (None: the counters were not read around then)."""
        if not self.log or at < self.log[0][0]:
            return None
        for (start, low), (end, high) in zip(self.log, self.log[1:], strict=False):
            if at <= end:
                if high > low and end - start > LOG_GAP:
                    return None
                share = (at - start) / (end - start) if end > start else 1.0
                return low + (high - low) * share
        return self.units if at - self.log[-1][0] <= LOG_GAP else None

    # -- readings ------------------------------------------------------------

    def fits(self, reading: Reading) -> bool:
        """Neither the meter nor the counters run backwards with this reading."""
        return all(
            (other.value <= reading.value and other.units <= reading.units)
            if other.at < reading.at
            else (other.value >= reading.value and other.units >= reading.units)
            for other in self.readings
            if other.at != reading.at
        )

    def add(self, reading: Reading) -> None:
        """Add a reading (one of the same time is replaced)."""
        kept = [r for r in self.readings if r.at != reading.at]
        self._set_readings([*kept, reading])

    def remove(self, at: datetime) -> bool:
        kept = [r for r in self.readings if r.at != at]
        found = len(kept) < len(self.readings)
        self._set_readings(kept)
        return found

    def _set_readings(self, readings: list[Reading]) -> None:
        self.readings = sorted(readings, key=lambda r: r.at)[-READINGS_KEPT:]
        self.calibration = calibrate(self.readings)

    # -- results -------------------------------------------------------------

    def volume(self, first: date, last: date) -> float | None:
        """m³ burnt from ``first`` to ``last`` (inclusive); None without calibration or when
        none of these days was observed."""
        observed = [units for day, units in self.days.items() if first <= day <= last]
        if self.calibration is None or not observed:
            return None
        return sum(observed) * self.calibration.factor

    def meter(self) -> float | None:
        """What the gas meter should show now."""
        if self.calibration is None:
            return None
        last = self.readings[-1]
        return last.value + (self.units - last.units) * self.calibration.factor

    def summary(self, today: date, *, available: bool) -> dict[str, Any]:
        """For the card and the diagnostics."""
        one = timedelta(days=1)

        def volume(first: date, last: date) -> float | None:
            found = self.volume(first, last)
            return None if found is None else round(found, 3)

        meter = self.meter()
        return {
            "available": available,
            "accuracy": round(self.calibration.accuracy, 1) if self.calibration else None,
            "today": volume(today, today),
            "yesterday": volume(today - one, today - one),
            "week": volume(today - 7 * one, today - one),
            "week_days": sum(1 for day in self.days if today - 7 * one <= day < today),
            "meter": None if meter is None else round(meter, 2),
            "energy": self.energy,
            "readings": [{"at": r.at.isoformat(), "value": r.value} for r in self.readings],
        }

    # -- storage -------------------------------------------------------------

    def to_dict(self) -> dict[str, Any]:
        return {
            "counters": dict(self.counters),
            "seen": {key: at.isoformat() for key, at in self.seen.items()},
            "units": self.units,
            "total": self.total,
            "days": {day.isoformat(): units for day, units in self.days.items()},
            "log": [[at.isoformat(), units] for at, units in self.log],
            "readings": [r.as_dict() for r in self.readings],
            "energy": self.energy,
        }

    @classmethod
    def from_dict(cls, raw: Mapping[str, Any]) -> GasState:
        """Read the stored state (written by :meth:`to_dict`; raises if it is damaged)."""
        state = cls(
            counters={k: float(v) for k, v in raw["counters"].items()},
            seen={k: datetime.fromisoformat(v) for k, v in raw["seen"].items()},
            units=float(raw["units"]),
            total=float(raw["total"]),
            days={date.fromisoformat(k): float(v) for k, v in raw["days"].items()},
            log=[(datetime.fromisoformat(at), float(units)) for at, units in raw["log"]],
            energy=float(raw["energy"]),
        )
        state._set_readings(
            [
                Reading(datetime.fromisoformat(r["at"]), float(r["value"]), float(r["units"]))
                for r in raw["readings"]
            ]
        )
        return state


def _most(elapsed: timedelta) -> float:
    """The most units a counter can gain in this time."""
    return FULL_POWER * (elapsed + STEP_SLACK).total_seconds()
