"""Import of a real-looking ``sensor.heizplan_speicher`` state dump."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
import json
from pathlib import Path
import re
from typing import Any

from custom_components.heizplan import legacy
from custom_components.heizplan.legacy import from_legacy
from custom_components.heizplan.models import (
    Absence,
    HeizplanData,
    Override,
    OverrideKind,
    RoomPlan,
    Slot,
)
from custom_components.heizplan.settings import AwayMode, OverrideMode, Settings

ROOT = Path(__file__).parents[2]
FIXTURE = Path(__file__).parent / "fixtures" / "heizplan_speicher.json"
CARD = ROOT / "legacy" / "www" / "heizplan" / "heizplan-card.src.js"
CET = timezone(timedelta(hours=1))


def _attributes() -> dict[str, Any]:
    state: dict[str, Any] = json.loads(FIXTURE.read_text(encoding="utf-8"))
    attributes: dict[str, Any] = state["attributes"]
    return attributes


def _card_defaults() -> set[str]:
    source = CARD.read_text(encoding="utf-8")
    block = re.search(r"^const DEFAULTS = \{\n(.*?)^\};", source, re.MULTILINE | re.DOTALL)
    assert block is not None
    return set(re.findall(r"^\s+(\w+):", block.group(1), re.MULTILINE))


def _s(hhmm: str, temp: float | None = None, preset: str | None = None) -> Slot:
    return Slot(start=time.fromisoformat(hhmm), temperature=temp, preset=preset)


def _at(day: int, hhmm: str, micro: int = 0) -> datetime:
    hour, minute = (int(x) for x in hhmm.split(":")[:2])
    second = int(hhmm.split(":")[2]) if hhmm.count(":") == 2 else 0
    return datetime(2026, 12, day, hour, minute, second, micro, tzinfo=CET)


WOHNZIMMER_WERKTAG = (
    _s("06:00", 21.0),
    _s("08:30", 18.5),
    _s("16:30", 21.5),
    _s("22:30", preset="eco"),
)
WOHNZIMMER_FREITAG = (
    _s("06:00", 21.0),
    _s("08:30", 18.5),
    _s("15:00", 21.5),
    _s("23:30", preset="eco"),
)
BAD_WERKTAG = (
    _s("05:30", 23.0),
    _s("07:00", preset="comfort"),
    _s("21:00", 22.5),
    _s("22:00", preset="sleep"),
)
BAD_WOCHENENDE = (_s("08:00", 23.0), _s("10:00", preset="comfort"), _s("22:00", preset="sleep"))
KIND_WERKTAG = (_s("06:45", 20.0), _s("19:30", 18.0))

EXPECTED = HeizplanData(
    rooms={
        "climate.wohnzimmer": RoomPlan(
            enabled=True,
            days=(
                *(WOHNZIMMER_WERKTAG,) * 4,
                WOHNZIMMER_FREITAG,
                (_s("07:30", 21.5), _s("23:30", preset="eco")),
                (_s("07:30", 21.5), _s("22:30", preset="eco")),
            ),
            exceptions={
                date(2026, 12, 24): (_s("07:00", 22.0), _s("23:59", preset="eco")),
                date(2026, 12, 31): (_s("08:00", 21.5),),
                date(2027, 1, 1): (),
            },
        ),
        "climate.bad": RoomPlan(
            enabled=True,
            days=(*(BAD_WERKTAG,) * 5, *(BAD_WOCHENENDE,) * 2),
        ),
        "climate.kinderzimmer": RoomPlan(
            enabled=False,
            days=(*(KIND_WERKTAG,) * 5, (_s("08:00", 20.0), _s("20:00", 18.0)), ()),
            exceptions={date(2026, 12, 27): (_s("09:00", preset="away"),)},
        ),
    },
    overrides={
        "climate.wohnzimmer": Override(
            since=_at(10, "09:12:44", 901377),
            until=_at(10, "09:42:44", 901377),
            kind=OverrideKind.BOOST,
        ),
        "climate.bad": Override(since=_at(10, "07:03:15", 4512), until=None),
        "climate.kinderzimmer": Override(
            since=_at(9, "20:15:02", 775310), until=_at(10, "06:45"), kind=OverrideKind.MANUAL
        ),
    },
    absences=[
        Absence(
            id="u1765312345678",
            name="Weihnachten bei den Eltern",
            start=datetime(2026, 12, 23, 14, 0),
            end=datetime(2026, 12, 27, 18, 0),
            temperature=16.0,
            temperatures={"climate.bad": 18.0, "climate.kinderzimmer": 15.5},
        ),
        Absence(
            id="u1765398765432",
            start=datetime(2027, 2, 13, 8, 0),
            end=datetime(2027, 2, 20, 18, 0),
            temperature=15.0,
        ),
    ],
    settings=Settings(
        presence_auto=True,
        persons=["person.jo_luca", "person.partner"],
        away_delay_minutes=25,
        away_mode=AwayMode.ECO,
        away_temperature=16.5,
        absence_ends_on_return=False,
        override_mode=OverrideMode.UNLIMITED,
        override_hours=4.0,
        preheat=True,
        preheat_sensor="sensor.zuhause_nearest_distance",
        preheat_direction_sensor="sensor.zuhause_nearest_direction_of_travel",
        preheat_km=7.5,
        notify_action="notify.mobile_app_pixel_8",
        window_notice=True,
        window_minutes=12,
        window_snooze_minutes=15,
        outdoor_sensor="sensor.aussentemperatur",
        window_outdoor_max=14.0,
        outage_notice=True,
        outage_minutes=90,
        holidays=True,
        holiday_calendar="calendar.feiertage_nordrhein_westfalen",
        holiday_weekday=5,
        boost_minutes=30,
        boost_temperature=24.5,
        backup=True,
        backup_target="notify.heizplan_sicherung",
    ),
    order=["climate.wohnzimmer", "climate.kinderzimmer", "climate.bad"],
)


def test_fixture_has_all_card_defaults() -> None:
    einstellungen = _attributes()["einstellungen"]
    defaults = _card_defaults()
    assert len(defaults) > 20  # the regex found the block
    assert defaults <= set(einstellungen)
    # every default is either a setting, converted separately or runtime state
    assert defaults - set(legacy._SETTINGS) == {
        "urlaube",
        "reihenfolge",
        legacy._NOTIFY_KEY,
        "sicherung_letzte",  # time of the last backup, not a setting
    }


def test_full_conversion() -> None:
    attributes = _attributes()
    data, warnings = from_legacy(
        attributes["plans"], attributes["einstellungen"], attributes["overrides"]
    )
    assert warnings == []
    assert data.rooms == EXPECTED.rooms
    assert data.overrides == EXPECTED.overrides
    assert data.absences == EXPECTED.absences
    assert data.settings == EXPECTED.settings
    assert data.order == EXPECTED.order
    assert data == EXPECTED


def test_full_conversion_survives_storage_round_trip() -> None:
    attributes = _attributes()
    data, _ = from_legacy(attributes["plans"], attributes["einstellungen"], attributes["overrides"])
    assert HeizplanData.from_dict(json.loads(json.dumps(data.to_dict()))) == EXPECTED
