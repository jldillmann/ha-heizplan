"""Days of the boiler: sums, comparison, advice for the slope (pure logic)."""

from __future__ import annotations

from datetime import date, timedelta
import json

import pytest

from custom_components.heizplan.heat_source.days import DAYS_KEPT, DAYS_SHOWN, DayStats, Steady

TODAY = date(2026, 12, 30)
DAY = timedelta(days=1)
WHOLE = 24 * 30  # ticks


def fill(
    stats: DayStats,
    day: date,
    *,
    active: bool = False,
    outdoor: float | None = 5.0,
    ticks: int = WHOLE,
    demand: int = 0,
    steady: Steady | None = None,
    steady_ticks: int = 0,
) -> None:
    for tick in range(ticks):
        stats.tick(
            day,
            active=active,
            demand=tick < demand,
            outdoor=outdoor,
            steady=steady if tick < steady_ticks else None,
        )


def test_a_day_and_its_gas_per_degree() -> None:
    stats = DayStats()
    fill(stats, TODAY - DAY)
    fill(stats, TODAY, ticks=60, outdoor=None)
    day = stats.day(TODAY - DAY)
    day.starts, day.runs, day.burn, day.modulated, day.low = 10, 9, 5400.0, 40, 30
    first, today = stats.summary(TODAY, lambda _day: 1.5)["days"]
    assert first == {
        "day": "2026-12-29",
        "hours": 24.0,
        "mode": "observe",
        "starts": 10,
        "minutes": 10.0,
        "low": 75,
        "outdoor": 5.0,
        "gas": 1.5,
        "per_degree": 0.1,  # 15 K colder than 20 °C
    }
    assert (today["hours"], today["minutes"], today["low"]) == (2.0, None, None)
    assert (today["outdoor"], today["per_degree"]) == (None, None)


def test_only_complete_cold_days_have_gas_per_degree() -> None:
    for outdoor, ticks, gas in ((16.0, WHOLE, 1.0), (5.0, 400, 1.0), (5.0, WHOLE, None)):
        stats = DayStats()
        fill(stats, TODAY - DAY, outdoor=outdoor, ticks=ticks)
        (day,) = stats.summary(TODAY, lambda _day, gas=gas: gas)["days"]
        assert day["per_degree"] is None


def test_compares_days_by_who_controlled() -> None:
    stats = DayStats()
    gas = {}
    for back, active, outdoor, starts, burnt in (
        (6, False, 5.0, 80, 3.0),
        (5, False, 10.0, 60, 2.0),
        (3, True, 0.0, 20, 2.0),
    ):
        day = TODAY - back * DAY
        fill(stats, day, active=active, outdoor=outdoor)
        found = stats.day(day)
        found.starts, found.runs, found.burn = starts, starts, starts * 150.0
        gas[day] = burnt
    switched = TODAY - 4 * DAY  # both: compared with neither
    fill(stats, switched, ticks=400)
    fill(stats, switched, ticks=320, active=True)
    fill(stats, TODAY)  # not over yet
    summary = stats.summary(TODAY, gas.get)
    assert summary["compare"]["observe"] == {
        "days": 2,
        "starts": 70.0,
        "minutes": 2.5,
        "low": None,
        "outdoor": 7.5,
        "per_degree": 0.2,
    }
    assert summary["compare"]["active"]["days"] == 1
    assert summary["compare"]["active"]["per_degree"] == 0.1
    assert [d["mode"] for d in summary["days"]] == [
        "observe",
        "observe",
        None,
        "active",
        "observe",
    ]
    assert DayStats().summary(TODAY, gas.get) == {
        "days": [],
        "compare": {"observe": None, "active": None},
    }


def advise(lack: float, *, demand: int = 400, days: int = 4, ticks: int = 40) -> float | None:
    stats = DayStats()
    for back in range(days):
        steady = Steady(lack, 20.0, 1.2)
        fill(
            stats,
            TODAY - back * DAY,
            active=True,
            demand=demand,
            steady=steady,
            steady_ticks=ticks,
        )
    found = stats.advice(TODAY, 1.2, 10.0)
    return found.slope if found else None


def test_advice_for_the_slope() -> None:
    assert advise(0.4) is None  # as it should be
    assert advise(0.7) == 1.4  # 4 K missing, 20 K per 1.0
    assert advise(3.0) == 1.5  # never more than 0.3 at once
    assert advise(0.2) is None  # warm enough, but heating much of the time
    assert advise(0.2, demand=100) == 1.1
    assert advise(0.7, days=2, ticks=100) is None  # too few days
    assert advise(0.7, ticks=20) is None  # too short


def test_advice_begins_anew_with_another_slope() -> None:
    stats = DayStats()
    for back in range(4, 0, -1):
        fill(stats, TODAY - back * DAY, active=True, steady=Steady(1.0, 20.0, 1.0), steady_ticks=60)
    assert stats.advice(TODAY, 1.0, 10.0) is not None
    assert stats.advice(TODAY, 1.2, 10.0) is None
    stats.tick(TODAY - DAY, active=True, demand=True, outdoor=5, steady=Steady(0.4, 20.0, 1.2))
    assert (stats.day(TODAY - DAY).steady, stats.day(TODAY - DAY).lack) == (1, 0.4)


def test_survives_storing_and_forgets_old_days() -> None:
    stats = DayStats(limiter=2)
    for back in range(DAYS_KEPT + 20, 0, -1):
        stats.day(TODAY - back * DAY).starts = 3
    fill(stats, TODAY, active=True, demand=5, steady=Steady(0.5, 20.0, 1.2), steady_ticks=3)
    restored = DayStats.from_dict(json.loads(json.dumps(stats.to_dict())))
    assert restored == stats
    assert len(stats.days) == DAYS_KEPT
    assert len(stats.summary(TODAY, lambda _day: None)["days"]) == DAYS_SHOWN
    raw = stats.to_dict()
    raw["days"][TODAY.isoformat()]["newer"] = 1  # of a later version
    assert DayStats.from_dict(raw) == stats
    with pytest.raises(ValueError, match="x"):
        DayStats.from_dict({"limiter": None, "days": {"x": {}}})
