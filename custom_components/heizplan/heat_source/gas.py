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
DAYS_KEPT: Final = 400  # as long as :data:`.days.DAYS_KEPT`
READINGS_KEPT: Final = 100
MIN_SPAN: Final = 1.0  # m³ between first and last reading before they say anything
READ_ERROR: Final = 0.05  # m³ per reading: the counters lag behind a running burner
WHOLE_ERROR: Final = 0.3  # the same for whole numbers: the decimals were left out
# m³ per unit of any boiler for a house (4 to 150 kW): anything else is a typing error
FACTOR_MIN: Final = 7e-7
FACTOR_MAX: Final = 8e-5
EFFICIENCY: Final = 0.92  # typical; only to notice typing errors
DAY_GAP: Final = timedelta(hours=3)  # burnt while not read for longer: of no known day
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
    whole = any(r.value == int(r.value) for r in readings)
    error = WHOLE_ERROR if whole else READ_ERROR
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
    total_kwh: float = 0.0  # the same in kWh, each step with the energy content of its time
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
        self._add(step, today, known=seen is None or at - seen <= DAY_GAP)
        self._write_log(at)
        return step > 0

    def _add(self, step: float, today: date, *, known: bool) -> None:
        """``known``: burnt today; ``step`` 0 as well: the day was observed."""
        self.units += step
        if self.calibration is not None:
            gas = step * self.calibration.factor
            self.total += gas
            self.total_kwh += gas * self.energy
        self.days[today] = self.days.get(today, 0.0) + (step if known else 0.0)
        for day in sorted(self.days)[:-DAYS_KEPT]:
            del self.days[day]

    def _write_log(self, at: datetime) -> None:
        log = self.log
        if log and at - log[-1][0] > LOG_GAP:
            # nobody knows when what was burnt meanwhile was; the counters arrive one by one,
            # so the first of them may not show yet that there was something
            log.clear()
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
                share = (at - start) / (end - start) if end > start else 1.0
                return low + (high - low) * share
        return self.units if at - self.log[-1][0] <= LOG_GAP else None

    # -- readings ------------------------------------------------------------

    def fits(self, reading: Reading) -> bool:
        """Between any two readings meter and counters rise, as much as a boiler can."""
        return all(
            _possible(other, reading) if other.at < reading.at else _possible(reading, other)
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

    def of_day(self, day: date) -> float | None:
        """m³ burnt that day; None without calibration or when it was not observed."""
        units = self.days.get(day)
        if units is None or self.calibration is None:
            return None
        return units * self.calibration.factor

    def meter(self) -> float | None:
        """What the gas meter should show now."""
        if self.calibration is None:
            return None
        last = self.readings[-1]
        return last.value + (self.units - last.units) * self.calibration.factor

    def expected(self, power: float | None) -> float | None:
        """What the meter should show now, before the calibration roughly from the power."""
        if self.calibration is not None or not self.readings:
            return self.meter()
        last = self.readings[-1]
        if self.units == last.units:
            return last.value
        if not power:
            return None
        factor = power / (3600 * FULL_POWER) / (self.energy * EFFICIENCY)
        return last.value + (self.units - last.units) * factor

    def summary(
        self, today: date, *, available: bool, power: float | None = None
    ) -> dict[str, Any]:
        """For the card and the diagnostics; ``power``: of the boiler in kW, if known."""
        one = timedelta(days=1)

        def volume(first: date, last: date) -> float | None:
            found = self.volume(first, last)
            return None if found is None else round(found, 3)

        meter, expected = self.meter(), self.expected(power)
        return {
            "available": available,
            "accuracy": round(self.calibration.accuracy, 1) if self.calibration else None,
            "today": volume(today, today),
            "yesterday": volume(today - one, today - one),
            "week": volume(today - 7 * one, today - one),
            "week_days": sum(1 for day in self.days if today - 7 * one <= day < today),
            "meter": None if meter is None else round(meter, 2),
            "expected": None if expected is None else round(expected, 2),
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
            "total_kwh": self.total_kwh,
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
            # not in files of 1.5.0
            total_kwh=float(raw.get("total_kwh", raw["total"] * raw["energy"])),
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


def _possible(first: Reading, second: Reading) -> bool:
    gas, units = second.value - first.value, second.units - first.units
    return (
        gas >= 0
        and units >= 0
        # 1 m³: what is read late or not at all weighs much at first
        and FACTOR_MIN * units - 1 <= gas <= FACTOR_MAX * units + 1
    )


def _most(elapsed: timedelta) -> float:
    """The most units a counter can gain in this time."""
    return FULL_POWER * (elapsed + STEP_SLACK).total_seconds()
