"""Data model: overrides."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta, timezone

import pytest

from custom_components.heizplan.models import Override, OverrideKind, RoomPlan

from .helpers import BERLIN, local

FALL_BACK = date(2026, 10, 25)  # 03:00 CEST -> 02:00 CET
SINCE = datetime(2026, 10, 24, 20, 0, tzinfo=BERLIN)


def test_active_without_until() -> None:
    assert Override(since=SINCE, until=None).active(local(FALL_BACK, "12:00"))


@pytest.mark.parametrize(
    ("now", "expected"),
    [
        pytest.param(local(FALL_BACK, "02:10"), True, id="first-pass-before"),
        pytest.param(local(FALL_BACK, "02:30"), False, id="first-pass-at-until"),
        pytest.param(local(FALL_BACK, "02:10", fold=1), False, id="second-pass-before-wall-time"),
        pytest.param(local(FALL_BACK, "02:40", fold=1), False, id="second-pass-after"),
    ],
)
def test_active_in_repeated_hour(now: datetime, expected: bool) -> None:
    # until 02:30 in the first pass (+02:00) = 00:30 UTC
    override = Override(since=SINCE, until=local(FALL_BACK, "02:30"))
    assert override.active(now) is expected


def test_active_until_in_second_pass() -> None:
    # until 02:30 in the second pass (+01:00) = 01:30 UTC
    override = Override(since=SINCE, until=local(FALL_BACK, "02:30", fold=1))
    assert override.active(local(FALL_BACK, "02:40"))  # first pass, 00:40 UTC
    assert override.active(local(FALL_BACK, "02:10", fold=1))
    assert not override.active(local(FALL_BACK, "02:30", fold=1))


def test_active_across_time_zones() -> None:
    override = Override(since=SINCE, until=datetime(2026, 12, 10, 12, 0, tzinfo=UTC))
    assert override.active(datetime(2026, 12, 10, 12, 59, tzinfo=BERLIN))
    assert not override.active(datetime(2026, 12, 10, 13, 0, tzinfo=BERLIN))


def test_round_trip() -> None:
    override = Override(
        since=datetime(2026, 12, 10, 8, 0, tzinfo=timezone(timedelta(hours=1))),
        until=datetime(2026, 12, 10, 9, 0, tzinfo=UTC),
        kind=OverrideKind.BOOST,
    )
    assert Override.from_dict(override.to_dict()) == override


def test_from_dict_defaults() -> None:
    override = Override.from_dict({"since": "2026-12-10T08:00:00+01:00", "until": None})
    assert override.until is None
    assert override.kind is OverrideKind.MANUAL


@pytest.mark.parametrize(
    "raw",
    [
        pytest.param({"since": "2026-12-10T08:00:00", "until": None}, id="naive-since"),
        pytest.param(
            {"since": "2026-12-10T08:00:00+01:00", "until": "2026-12-10T09:00:00"},
            id="naive-until",
        ),
    ],
)
def test_from_dict_rejects_naive(raw: dict[str, str | None]) -> None:
    with pytest.raises(ValueError, match="without time zone"):
        Override.from_dict(raw)


@pytest.mark.parametrize(
    "raw",
    [
        pytest.param({}, id="days-missing"),
        pytest.param({"days": []}, id="no-days"),
        pytest.param({"days": [[]] * 6}, id="six-days"),
        pytest.param({"days": [[]] * 8}, id="eight-days"),
        pytest.param({"days": "mo-fr"}, id="not-a-list"),
    ],
)
def test_room_plan_needs_seven_days(raw: dict[str, object]) -> None:
    """No silent empty week: a plan without exactly 7 days is invalid."""
    with pytest.raises(ValueError, match="7 days"):
        RoomPlan.from_dict(raw)


def test_room_plan_round_trip() -> None:
    raw = {"enabled": False, "days": [[{"t": "06:00", "temp": 21.0}]] * 7, "exceptions": {}}
    assert RoomPlan.from_dict(raw).to_dict() == raw
