"""Data model: overrides."""

from __future__ import annotations

from dataclasses import fields
from datetime import UTC, date, datetime, time, timedelta, timezone
from typing import Any

import pytest

from custom_components.heizplan.models import (
    Absence,
    HeizplanData,
    Override,
    OverrideKind,
    RoomPlan,
    Slot,
)
from custom_components.heizplan.settings import (
    ENTITY_SETTINGS,
    SETTING_BOUNDS,
    InvalidSettingError,
    Settings,
)

from .helpers import BERLIN, local

FALL_BACK = date(2026, 10, 25)  # 03:00 CEST -> 02:00 CET
SINCE = datetime(2026, 10, 24, 20, 0, tzinfo=BERLIN)


def test_active_without_until() -> None:
    assert Override(since=SINCE, until=None).active(local(FALL_BACK, "12:00"))


def test_rename_entity_follows_backup_target() -> None:
    settings = Settings(backup=True, backup_target="notify.heizplan_file")
    assert "backup_target" in ENTITY_SETTINGS
    assert settings.rename_entity("notify.heizplan_file", "notify.sicherung")
    assert settings.backup_target == "notify.sicherung"


def test_setting_metadata_is_complete() -> None:
    """Every field has a section; entity settings are strings or lists of strings."""
    for f in fields(Settings):
        assert f.metadata["section"], f.name
    for name in ENTITY_SETTINGS:
        assert isinstance(getattr(Settings(), name), str | list), name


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


def test_room_plan_keeps_slots_sorted() -> None:
    """Slots are sorted once, by the model; engine, services and import rely on it."""
    late, early = Slot(time(22, 0), preset="sleep"), Slot(time(6, 0), temperature=21.0)
    plan = RoomPlan(days=((late, early),) * 7, exceptions={date(2026, 12, 24): (late, early)})
    assert plan.days[0] == (early, late)
    assert plan.exceptions[date(2026, 12, 24)] == (early, late)


def test_room_plan_round_trip() -> None:
    raw = {"enabled": False, "days": [[{"t": "06:00", "temp": 21.0}]] * 7, "exceptions": {}}
    assert RoomPlan.from_dict(raw).to_dict() == raw


@pytest.mark.parametrize("temperature", [5.0, 30.0, 21.5])
def test_slot_temperature_in_range(temperature: float) -> None:
    assert Slot(time(6), temperature=temperature).temperature == temperature


@pytest.mark.parametrize("temperature", [4.5, 30.5, -1.0, 100.0])
def test_slot_temperature_out_of_range(temperature: float) -> None:
    with pytest.raises(ValueError, match="5"):
        Slot(time(6), temperature=temperature)


def test_default_settings_are_valid() -> None:
    Settings().validate()


@pytest.mark.parametrize(
    ("values", "setting"),
    [
        pytest.param({"away_delay_minutes": -1}, "away_delay_minutes", id="minutes"),
        pytest.param({"away_delay_minutes": 241}, "away_delay_minutes", id="minutes_high"),
        pytest.param({"window_minutes": 0}, "window_minutes", id="window_minutes"),
        pytest.param({"window_snooze_minutes": 121}, "window_snooze_minutes", id="snooze"),
        pytest.param({"window_outdoor_max": 30.5}, "window_outdoor_max", id="outdoor"),
        pytest.param({"outage_minutes": 1441}, "outage_minutes", id="outage"),
        pytest.param({"boost_minutes": -1}, "boost_minutes", id="boost_minutes"),
        pytest.param({"override_hours": 0}, "override_hours", id="hours"),
        pytest.param({"holiday_weekday": 7}, "holiday_weekday", id="weekday_high"),
        pytest.param({"holiday_weekday": -1}, "holiday_weekday", id="weekday_low"),
        pytest.param({"preheat_km": 0}, "preheat_km", id="km"),
        pytest.param({"away_temperature": 4.9}, "away_temperature", id="away_low"),
        pytest.param({"away_temperature": 22.5}, "away_temperature", id="away_high"),
        pytest.param({"boost_temperature": 30.1}, "boost_temperature", id="boost_high"),
    ],
)
def test_settings_validate(values: dict[str, Any], setting: str) -> None:
    with pytest.raises(InvalidSettingError, match=r"bis .* erwartet") as err:
        Settings(**values).validate()
    assert err.value.setting == setting
    with pytest.raises(InvalidSettingError):
        Settings.coerce(setting, values[setting])


def test_settings_bounds_are_inclusive() -> None:
    Settings(**{name: b.min for name, b in SETTING_BOUNDS.items()}).validate()
    Settings(**{name: b.max for name, b in SETTING_BOUNDS.items()}).validate()


def test_setting_bounds_cover_all_numbers() -> None:
    """Every numeric setting has a range the card can step through from its default."""
    defaults = Settings()
    numeric = {
        f.name
        for f in fields(Settings)
        if isinstance(getattr(defaults, f.name), int | float)
        and not isinstance(getattr(defaults, f.name), bool)
    }
    assert set(SETTING_BOUNDS) == numeric
    for name, bounds in SETTING_BOUNDS.items():
        default = getattr(defaults, name)
        assert bounds.min <= default <= bounds.max, name
        assert bounds.step > 0, name
        # the steps of the card reach both ends and the default
        for value in (bounds.max, default):
            assert ((value - bounds.min) / bounds.step).is_integer(), name
        if isinstance(default, int):
            assert all(float(v).is_integer() for v in (bounds.min, bounds.max, bounds.step))


def test_stored_settings_are_moved_into_range() -> None:
    """Settings stored by an older version with wider ranges still load."""
    settings = Settings.from_dict(
        {"boost_minutes": 0, "away_temperature": 30.0, "outage_minutes": 5, "persons": []}
    )
    assert (settings.boost_minutes, settings.away_temperature, settings.outage_minutes) == (
        5,
        22.0,
        15,
    )
    assert isinstance(settings.boost_minutes, int)
    assert Settings.from_dict({"away_delay_minutes": 25}).away_delay_minutes == 25


@pytest.mark.parametrize(
    ("name", "stored", "expected"),
    [("override_hours", 0, 0.5), ("preheat_km", 0, 0.5), ("boost_temperature", 10, 15.0)],
)
def test_clamped_settings_get_the_type_of_the_default(
    name: str, stored: int, expected: float, caplog: pytest.LogCaptureFixture
) -> None:
    """An int stored for a float setting is moved to the float bound (int(0.5) would be 0)."""
    value = getattr(Settings.from_dict({name: stored}), name)
    assert value == expected
    assert isinstance(value, float)
    assert [r.getMessage() for r in caplog.records] == [
        f"{name}: {stored} outside {SETTING_BOUNDS[name].min} to "
        f"{SETTING_BOUNDS[name].max}, using {expected}"
    ]


def test_settings_in_range_load_without_warning(caplog: pytest.LogCaptureFixture) -> None:
    Settings.from_dict(Settings().to_dict())
    assert not caplog.records


@pytest.mark.parametrize(
    ("values", "setting"),
    [
        pytest.param({"notify_action": "notify.familie"}, "notify_action", id="action"),
        pytest.param({"notify_entities": ["light.flur"]}, "notify_entities", id="entities"),
    ],
)
def test_notification_settings_validate(values: dict[str, Any], setting: str) -> None:
    with pytest.raises(InvalidSettingError) as err:
        Settings(**values).validate()
    assert err.value.setting == setting


def test_notification_settings_valid() -> None:
    Settings(notify_action="notify.mobile_app_pixel", notify_entities=["notify.jo"]).validate()


def test_entity_settings_are_settings() -> None:
    names = {f.name for f in fields(Settings)}
    assert set(ENTITY_SETTINGS) <= names
    assert {"persons", "notify_entities", "holiday_calendar"} <= set(ENTITY_SETTINGS)


def test_rename_entity_in_settings() -> None:
    settings = Settings(
        persons=["person.jo", "person.anna"],
        preheat_sensor="sensor.dist",
        preheat_direction_sensor="sensor.dist",
        outdoor_sensor="sensor.aussen",
        holiday_calendar="calendar.feiertage",
        notify_entities=["notify.jo"],
    )
    assert not settings.rename_entity("sensor.other", "sensor.new")
    assert settings.rename_entity("sensor.dist", "sensor.distanz")
    assert settings.preheat_sensor == settings.preheat_direction_sensor == "sensor.distanz"
    assert settings.rename_entity("person.jo", "person.jo_luca")
    assert settings.persons == ["person.jo_luca", "person.anna"]
    assert settings.rename_entity("notify.jo", "notify.pixel")
    assert settings.notify_entities == ["notify.pixel"]
    assert settings.rename_entity("calendar.feiertage", "calendar.nrw")
    assert settings.rename_entity("sensor.aussen", "sensor.outdoor")
    assert (settings.holiday_calendar, settings.outdoor_sensor) == (
        "calendar.nrw",
        "sensor.outdoor",
    )


@pytest.mark.parametrize(
    ("name", "value"),
    [
        ("unknown", 1),
        ("preheat", "yes"),
        ("away_delay_minutes", 1.5),
        ("away_delay_minutes", True),
        ("away_temperature", "warm"),
        ("away_temperature", float("inf")),
        ("away_temperature", [16]),
        ("away_mode", "beach"),
        ("preheat_sensor", 5),
        ("persons", "person.a"),
        ("holiday_weekday", 7),
    ],
)
def test_settings_coerce_rejects(name: str, value: Any) -> None:
    with pytest.raises(InvalidSettingError) as err:
        Settings.coerce(name, value)
    assert err.value.setting == name


@pytest.mark.parametrize(
    ("name", "value", "expected"),
    [
        ("preheat", True, True),
        ("away_delay_minutes", 25.0, 25),
        ("away_temperature", 16, 16.0),
        ("away_mode", "eco", "eco"),
        ("persons", ["person.a"], ["person.a"]),
    ],
)
def test_settings_coerce(name: str, value: Any, expected: Any) -> None:
    """Actions: values of the right type are converted (int to float and back)."""
    assert Settings.coerce(name, value) == expected


@pytest.mark.parametrize(
    ("name", "value"),
    [
        ("preheat", "on"),
        ("preheat", 1),
        ("away_delay_minutes", "25"),
        ("away_temperature", "17.5"),
        ("preheat_sensor", None),
    ],
)
def test_settings_coerce_rejects_wrong_types(name: str, value: Any) -> None:
    """Actions need real booleans and numbers, no text for them."""
    with pytest.raises(InvalidSettingError):
        Settings.coerce(name, value)


def test_rename_room_moves_everything() -> None:
    """Plan, override, order and absence temperatures follow a renamed entity."""
    data = HeizplanData(
        rooms={"climate.a": RoomPlan(), "climate.b": RoomPlan()},
        overrides={"climate.a": Override(since=SINCE, until=None)},
        absences=[
            Absence(id="1", start=datetime(2027, 1, 1), end=datetime(2027, 1, 2)),
            Absence(
                id="2",
                start=datetime(2027, 1, 1),
                end=datetime(2027, 1, 2),
                temperatures={"climate.a": 15.0},
            ),
        ],
        order=["climate.a", "climate.b"],
    )
    assert data.rename_room("climate.a", "climate.c")
    assert list(data.rooms) == ["climate.c", "climate.b"]
    assert list(data.overrides) == ["climate.c"]
    assert data.order == ["climate.c", "climate.b"]
    assert data.absences[1].temperatures == {"climate.c": 15.0}
    assert not data.references("climate.a")

    # unknown entity, or the new id already has a plan: nothing changes
    assert not data.rename_room("climate.x", "climate.y")
    assert not data.rename_room("climate.c", "climate.b")
    assert list(data.rooms) == ["climate.c", "climate.b"]


def test_remove_room_and_expire_overrides() -> None:
    data = HeizplanData(
        rooms={"climate.a": RoomPlan(), "climate.b": RoomPlan()},
        overrides={
            "climate.a": Override(since=SINCE, until=None),
            "climate.b": Override(since=SINCE, until=SINCE + timedelta(hours=1)),
        },
        order=["climate.a", "climate.b"],
    )
    data.remove_room("climate.a")
    assert (list(data.rooms), list(data.overrides), data.order) == (
        ["climate.b"],
        ["climate.b"],
        ["climate.b"],
    )
    assert data.expire_overrides(SINCE) == []
    assert data.expire_overrides(SINCE + timedelta(hours=1)) == ["climate.b"]
    assert data.overrides == {}


def test_with_exception_and_ordered() -> None:
    day = date(2026, 12, 24)
    slot = Slot(time(7, 0), temperature=22.0)
    plan = RoomPlan().with_exception(day, (slot,))
    assert plan.exceptions == {day: (slot,)}
    assert plan.with_exception(day, None).exceptions == {}
    data = HeizplanData(order=["climate.b", "climate.a"])
    assert data.ordered(["climate.c", "climate.a", "climate.b"]) == [
        "climate.b",
        "climate.a",
        "climate.c",
    ]
