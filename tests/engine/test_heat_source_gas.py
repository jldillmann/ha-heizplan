"""Gas consumption from the boiler's energy counters (pure logic)."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
import json

import pytest

from custom_components.heizplan.heat_source.gas import DAYS_KEPT, LOG_KEPT, GasState, Reading

START = datetime(2026, 12, 1, tzinfo=UTC)
FACTOR = 3e-6  # m³ per unit
MIN = timedelta(minutes=1)
DAY = timedelta(days=1)


def count(state: GasState, at: datetime, value: float, key: str = "hc1") -> bool:
    return state.count(key, value, at, at.date())


def burn(state: GasState, at: datetime, value: float) -> None:
    """Count up to ``value`` within the hour before ``at``."""
    count(state, at - timedelta(hours=1), state.counters["hc1"])
    count(state, at, value)


def read(state: GasState, at: datetime, value: float, units: float | None = None) -> None:
    state.add(Reading(at, value, state.units if units is None else units))


def test_counts_the_steps_of_every_counter() -> None:
    state = GasState()
    assert not count(state, START, 5_000_000)  # what was burnt before is not ours
    assert not count(state, START, 700, "hc3")
    assert count(state, START + MIN, 5_006_000)
    assert count(state, START + MIN, 800, "hc3")
    assert not count(state, START + 2 * MIN, 5_006_000)
    assert state.units == 6_100


def test_a_reading_error_does_not_count() -> None:
    state = GasState()
    count(state, START, 5_000_000)
    assert not count(state, START + MIN, 90_000_000)
    assert not count(state, START + 2 * MIN, 0)
    assert count(state, START + 3 * MIN, 5_000_100)
    assert state.units == 100


def test_goes_on_when_the_counter_begins_anew() -> None:
    state = GasState()
    count(state, START, 5_000_000)
    count(state, START + MIN, 5_000_100)
    assert not count(state, START + 2 * MIN, 50)
    assert count(state, START + 3 * MIN, 80)  # confirmed
    count(state, START + 4 * MIN, 100)
    assert state.units == 150


def test_what_was_burnt_while_home_assistant_was_off_counts() -> None:
    state = GasState()
    count(state, START, 0)
    assert count(state, START + 7 * DAY, 20_000_000)
    assert state.units == 20_000_000


def test_two_readings_calibrate_and_more_make_it_surer() -> None:
    state = GasState()
    read(state, START, 100.15, 0)
    assert state.calibration is None
    read(state, START + DAY, 101.05, 0.9 / FACTOR)  # less than 1 m³
    assert state.calibration is None
    read(state, START + 3 * DAY, 103.15, 3.0 / FACTOR)
    assert state.calibration is not None
    assert state.calibration.factor == pytest.approx(FACTOR)
    first = state.calibration.accuracy
    read(state, START + 20 * DAY, 120.15, 20.0 / FACTOR)
    assert state.calibration.accuracy < first < 10
    assert state.calibration.accuracy < 1
    # readings that do not lie on a line say so
    read(state, START + 10 * DAY, 112.15, 10.0 / FACTOR)
    assert state.calibration.accuracy > 5
    assert state.remove(START + 10 * DAY)
    assert not state.remove(START + 10 * DAY)
    assert state.calibration.accuracy < 1
    # whole numbers: the decimals were left out
    read(state, START + 20 * DAY, 120.0, 20.0 / FACTOR)
    assert state.calibration.accuracy > 3


def test_the_total_never_jumps_when_the_calibration_changes() -> None:
    state = GasState()
    count(state, START, 0)
    read(state, START, 100.0)
    burn(state, START + DAY, 1_000_000)
    assert state.total == 0  # not calibrated yet
    read(state, START + DAY, 103.0)
    burn(state, START + 2 * DAY, 2_000_000)
    assert state.total == pytest.approx(3.0)
    assert state.meter() == pytest.approx(106.0)
    read(state, START + 2 * DAY, 108.0)
    assert state.total == pytest.approx(3.0)
    assert state.total_kwh == pytest.approx(3.0 * 10.5)
    state.energy = 8.0  # nor when the energy content is corrected
    assert state.total_kwh == pytest.approx(3.0 * 10.5)
    burn(state, START + 3 * DAY, 3_000_000)
    assert state.total == pytest.approx(7.0)
    assert state.total_kwh == pytest.approx(3.0 * 10.5 + 4.0 * 8.0)
    # the days follow the new calibration
    day = (START + DAY).date()
    assert state.volume(day, day) == pytest.approx(4.0)


def test_units_at_a_time_in_the_past() -> None:
    state = GasState()
    for minute in range(0, 24 * 60, 5):
        burnt = min(max(0, minute - 600), 60) * 3000  # burning from 10:00 to 11:00
        count(state, START + minute * MIN, burnt)
    assert len(state.log) <= 10  # quiet hours take no space
    assert state.units_at(START - MIN) is None
    assert state.units_at(START + 300 * MIN) == 0
    assert state.units_at(START + 595 * MIN) == 0
    assert state.units_at(START + 630 * MIN) == pytest.approx(90_000, abs=15_000)
    assert state.units_at(START + 700 * MIN) == 180_000
    assert state.units_at(START + 5 * DAY) is None  # not read since


def test_a_gap_is_unknown_whichever_counter_comes_first() -> None:
    for first, second in (("hc1", "hwc1"), ("hwc1", "hc1")):
        state = GasState()
        for key in (first, second):
            count(state, START, 0, key)
        later = START + timedelta(hours=5)
        count(state, later, 0 if first == "hc1" else 500_000, first)
        count(state, later, 0 if second == "hc1" else 500_000, second)
        assert state.units_at(START + timedelta(hours=2)) is None
        assert state.units_at(later) == 500_000
        # nobody knows on which day that was
        assert sum(state.days.values()) == 0


def test_days_without_consumption_count_as_observed() -> None:
    state = GasState()
    for day in range(4):
        count(state, START + day * DAY, 0)
    today = (START + 3 * DAY).date()
    assert state.summary(today, available=True)["week_days"] == 3
    read(state, START, 100.0, 0)
    read(state, START + DAY, 103.0, 1_000_000)
    assert state.volume(today, today) == 0
    assert state.volume(today + DAY, today + DAY) is None


def test_old_days_and_log_are_dropped() -> None:
    state = GasState()
    for quarter in range(4 * 24 * (DAYS_KEPT + 5)):
        count(state, START + quarter * 15 * MIN, quarter * 1000)
    assert len(state.days) == DAYS_KEPT
    assert state.log[-1][0] - state.log[1][0] <= LOG_KEPT


def test_readings_must_rise_with_time_and_be_possible() -> None:
    state = GasState()
    read(state, START, 100.0, 0)
    read(state, START + 2 * DAY, 110.0, 3_000_000)
    middle, later = START + DAY, START + 3 * DAY
    assert state.fits(Reading(middle, 105.0, 1_500_000))
    assert not state.fits(Reading(middle, 111.0, 1_500_000))
    assert not state.fits(Reading(middle, 99.0, 1_500_000))
    assert not state.fits(Reading(later, 109.0, 4_000_000))
    assert state.fits(Reading(START + 2 * DAY, 109.5, 3_000_000))  # corrects the last one
    assert not state.fits(Reading(later, 1130.0, 4_000_000))  # 11300 instead of 113.00
    assert not state.fits(Reading(later, 111.0, 90_000_000))


def test_the_expected_reading_before_the_calibration() -> None:
    state = GasState()
    count(state, START, 0)
    read(state, START, 100.0)
    count(state, START + DAY, 3_600_000)  # 100 kWh of heat at 10 kW
    today = (START + DAY).date()
    assert state.summary(today, available=True)["expected"] is None
    rough = state.summary(today, available=True, power=10.0)
    assert rough["meter"] is None
    assert rough["expected"] == pytest.approx(110.35, abs=0.01)


def test_survives_storing() -> None:
    state = GasState()
    count(state, START, 0)
    read(state, START, 100.0)
    count(state, START + DAY, 1_000_000)
    read(state, START + DAY, 103.0)
    count(state, START + 2 * DAY, 1_500_000)
    restored = GasState.from_dict(json.loads(json.dumps(state.to_dict())))
    assert restored == state
    old = state.to_dict()
    del old["total_kwh"]  # written by 1.5.0
    assert GasState.from_dict(old).total_kwh == pytest.approx(state.total * state.energy)
    assert count(restored, START + 3 * DAY, 1_600_000)
    assert restored.units == 1_600_000
