"""Conversion from and to the YAML package format."""

from __future__ import annotations

import copy
from datetime import UTC, date, datetime, time, timedelta, timezone
import json
from typing import Any

import pytest

from custom_components.heizplan import legacy
from custom_components.heizplan.legacy import (
    BACKUP_VERSION,
    from_legacy,
    from_legacy_backup,
    overrides_to_legacy,
    parse_backup_log,
    to_legacy_backup,
)
from custom_components.heizplan.models import (
    Absence,
    AwayMode,
    HeizplanData,
    Override,
    OverrideKind,
    OverrideMode,
    Settings,
    Slot,
)

WERKTAG = [
    {"t": "06:00", "temp": 21},
    {"t": "08:30", "temp": 18.5},
    {"t": "16:30", "temp": 21},
    {"t": "22:00", "preset": "sleep"},
]
WOCHENENDE = [{"t": "08:00", "temp": 21.5}, {"t": "23:00", "temp": 17}]

PLANS: dict[str, Any] = {
    "climate.wohnzimmer": {
        "enabled": True,
        "days": [WERKTAG] * 5 + [WOCHENENDE] * 2,
        "ausnahmen": {"2026-12-24": [{"t": "07:00", "temp": 22}], "2026-12-31": []},
    },
    "climate.bad": {
        "enabled": False,
        "days": [[{"t": "05:30", "temp": 23}, {"t": "07:00", "preset": "eco"}]] * 7,
        "ausnahmen": {},
    },
}

EINSTELLUNGEN: dict[str, Any] = {
    "anwesenheit_auto": True,
    "personen": ["person.jo", "person.anna"],
    "abwesend_verzoegerung": 15,
    "abwesend_modus": "temp",
    "abwesend_temperatur": 16.5,
    "override_modus": "dauer",
    "override_stunden": 2,
    "vorheizen": True,
    "vorheizen_sensor": "sensor.home_jo_distance",
    "vorheizen_richtung": "",
    "vorheizen_km": 4,
    "fenster_hinweis": True,
    "benachrichtigung": "notify.mobile_app_pixel",
    "fenster_minuten": 15,
    "fenster_erinnern": 5,
    "aussen_entity": "weather.forecast_home",
    "fenster_aussen_max": 10,
    "feiertage": True,
    "feiertage_kalender": "calendar.feiertage",
    "feiertage_wie": 5,
    "boost_minuten": 45,
    "boost_temperatur": 25,
    "urlaube": [
        {
            "id": "u1765000000000",
            "name": "Skiurlaub",
            "von": "2027-02-13T08:00",
            "bis": "2027-02-20T18:00",
            "temp": 15,
            "temps": {"climate.bad": 18},
        }
    ],
    "urlaub_ende_bei_heimkehr": False,
    "stoerung_hinweis": True,
    "stoerung_minuten": 90,
    "reihenfolge": ["climate.bad", "climate.wohnzimmer"],
    "sicherung": True,
    "sicherung_ziel": "notify.heizplan_sicherung",
    "sicherung_letzte": "2026-12-09T03:17:00+01:00 · 2 Pläne",
    "init": 5,
}

OVERRIDES: dict[str, Any] = {
    "climate.wohnzimmer": {
        "seit": "2026-12-10T10:00:00.123456+01:00",
        "bis": "2026-12-10T16:30:00+01:00",
        "art": "manuell",
    },
    "climate.bad": {"seit": "2026-12-10T11:00:00+01:00", "bis": "", "art": "boost"},
}


def test_from_legacy_realistic_sample() -> None:
    data, warnings = from_legacy(PLANS, EINSTELLUNGEN, OVERRIDES)
    assert warnings == []

    wohnzimmer = data.rooms["climate.wohnzimmer"]
    assert wohnzimmer.enabled
    assert wohnzimmer.days[0] == (
        Slot(time(6), 21.0),
        Slot(time(8, 30), 18.5),
        Slot(time(16, 30), 21.0),
        Slot(time(22), preset="sleep"),
    )
    assert wohnzimmer.days[6] == (Slot(time(8), 21.5), Slot(time(23), 17.0))
    assert wohnzimmer.exceptions == {
        date(2026, 12, 24): (Slot(time(7), 22.0),),
        date(2026, 12, 31): (),
    }
    assert not data.rooms["climate.bad"].enabled

    assert data.settings == Settings(
        presence_auto=True,
        persons=["person.jo", "person.anna"],
        away_delay_minutes=15,
        away_mode=AwayMode.TEMPERATURE,
        away_temperature=16.5,
        absence_ends_on_return=False,
        override_mode=OverrideMode.DURATION,
        override_hours=2.0,
        preheat=True,
        preheat_sensor="sensor.home_jo_distance",
        preheat_direction_sensor="",
        preheat_km=4.0,
        notify_action="notify.mobile_app_pixel",
        window_notice=True,
        window_minutes=15,
        window_snooze_minutes=5,
        outdoor_sensor="weather.forecast_home",
        window_outdoor_max=10.0,
        outage_notice=True,
        outage_minutes=90,
        holidays=True,
        holiday_calendar="calendar.feiertage",
        holiday_weekday=5,
        boost_minutes=45,
        boost_temperature=25.0,
        backup=True,
        backup_target="notify.heizplan_sicherung",
        backup_last="2026-12-09T03:17:00+01:00 · 2 Pläne",
    )
    assert data.absences == [
        Absence(
            id="u1765000000000",
            name="Skiurlaub",
            start=datetime(2027, 2, 13, 8, 0),
            end=datetime(2027, 2, 20, 18, 0),
            temperature=15.0,
            temperatures={"climate.bad": 18.0},
        )
    ]
    assert data.order == ["climate.bad", "climate.wohnzimmer"]

    cet = timezone(timedelta(hours=1))
    assert data.overrides == {
        "climate.wohnzimmer": Override(
            since=datetime(2026, 12, 10, 10, 0, 0, 123456, tzinfo=cet),
            until=datetime(2026, 12, 10, 16, 30, tzinfo=cet),
            kind=OverrideKind.MANUAL,
        ),
        "climate.bad": Override(
            since=datetime(2026, 12, 10, 11, 0, tzinfo=cet), until=None, kind=OverrideKind.BOOST
        ),
    }


def test_from_legacy_empty_uses_defaults() -> None:
    data, warnings = from_legacy({}, {}, {})
    assert warnings == []
    assert data == HeizplanData()


@pytest.mark.parametrize(
    ("legacy", "expected"),
    [
        ("away", AwayMode.AWAY),
        ("eco", AwayMode.ECO),
        ("temp", AwayMode.TEMPERATURE),
        ("temperatur", AwayMode.TEMPERATURE),
    ],
)
def test_away_modes(legacy: str, expected: AwayMode) -> None:
    data, warnings = from_legacy({}, {"abwesend_modus": legacy}, {})
    assert (data.settings.away_mode, warnings) == (expected, [])


@pytest.mark.parametrize(
    ("legacy", "expected"),
    [
        ("naechstes", OverrideMode.NEXT_SLOT),
        ("dauer", OverrideMode.DURATION),
        ("unbegrenzt", OverrideMode.UNLIMITED),
    ],
)
def test_override_modes(legacy: str, expected: OverrideMode) -> None:
    data, warnings = from_legacy({}, {"override_modus": legacy}, {})
    assert (data.settings.override_mode, warnings) == (expected, [])


@pytest.mark.parametrize(
    ("key", "value", "field", "expected"),
    [
        ("anwesenheit_auto", "off", "presence_auto", False),
        ("anwesenheit_auto", "true", "presence_auto", True),
        ("anwesenheit_auto", 0, "presence_auto", False),
        ("abwesend_verzoegerung", "25", "away_delay_minutes", 25),
        ("abwesend_verzoegerung", 25.0, "away_delay_minutes", 25),
        ("abwesend_temperatur", "17.5", "away_temperature", 17.5),
        ("vorheizen_sensor", None, "preheat_sensor", ""),
        ("personen", ["person.jo", "sensor.x", 3], "persons", ["person.jo"]),
    ],
)
def test_settings_coercion(key: str, value: Any, field: str, expected: Any) -> None:
    data, warnings = from_legacy({}, {key: value}, {})
    assert warnings == []
    assert getattr(data.settings, field) == expected


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("anwesenheit_auto", "vielleicht"),
        ("anwesenheit_auto", 2),
        ("abwesend_verzoegerung", 2.5),
        ("abwesend_verzoegerung", True),
        ("abwesend_temperatur", "warm"),
        ("abwesend_temperatur", float("nan")),
        ("abwesend_modus", "urlaub"),
        ("override_modus", "immer"),
        ("feiertage_wie", 7),
        ("abwesend_verzoegerung", -5),
        ("abwesend_temperatur", 35),
        ("boost_temperatur", 4),
        ("vorheizen_km", 0),
        ("override_stunden", 0),
        ("benachrichtigung", 42),
        ("personen", "person.jo"),
    ],
)
def test_invalid_setting_keeps_default(key: str, value: Any) -> None:
    data, warnings = from_legacy({}, {key: value}, {})
    assert data.settings == Settings()
    assert len(warnings) == 1
    assert key in warnings[0]


def test_unknown_settings_ignored() -> None:
    data, warnings = from_legacy({}, {"init": 5, "neu_in_6": True}, {})
    assert (data.settings, warnings) == (Settings(), [])


def test_invalid_plans_are_skipped_with_warnings() -> None:
    plans: dict[str, Any] = {
        "sensor.kein_thermostat": PLANS["climate.wohnzimmer"],
        "climate.kein_objekt": [],
        "climate.sechs_tage": {"days": [[]] * 6},
        "climate.kaputt": {
            "days": [
                [
                    {"t": "06:00", "temp": 21},
                    {"t": "6:00", "temp": 21},
                    {"t": "07:00"},
                    {"t": "08:00", "temp": "warm"},
                    "09:00",
                    {"t": "10:00:00", "temp": 19},
                    {"t": "11:00", "preset": "", "temp": 18},
                ],
                "nicht-liste",
                [],
                [],
                [],
                [],
                [],
            ],
            "ausnahmen": {"24.12.2026": [], "2026-12-24": [{"t": "x"}]},
        },
        "climate.ausnahmen_kaputt": {"days": [[]] * 7, "ausnahmen": ["2026-12-24"]},
    }
    data, warnings = from_legacy(plans, {}, {})
    assert set(data.rooms) == {"climate.kaputt", "climate.ausnahmen_kaputt"}
    room = data.rooms["climate.kaputt"]
    assert room.enabled  # missing "enabled" means enabled, like the package
    assert room.days[0] == (Slot(time(6), 21.0), Slot(time(10), 19.0), Slot(time(11), 18.0))
    assert room.days[1] == ()
    assert room.exceptions == {date(2026, 12, 24): ()}
    assert data.rooms["climate.ausnahmen_kaputt"].exceptions == {}
    expected_fragments = [
        "sensor.kein_thermostat",
        "climate.kein_objekt",
        "climate.sechs_tage",
        "day 0[1]",
        "day 0[2]",
        "day 0[3]",
        "day 0[4]",
        "day 1",
        "24.12.2026",
        "2026-12-24[0]",
        "climate.ausnahmen_kaputt",
    ]
    assert len(warnings) == len(expected_fragments)
    for fragment in expected_fragments:
        assert any(fragment in w for w in warnings), fragment


def test_invalid_absences_and_order() -> None:
    einstellungen = {
        "urlaube": [
            {"id": "a", "von": "2027-01-01T08:00", "bis": "2027-01-01T08:00", "temp": 15},
            {"id": "b", "von": "kaputt", "bis": "2027-01-02T08:00"},
            {"id": "c", "von": "2027-01-01T08:00+01:00", "bis": "2027-01-02T08:00+01:00"},
            "d",
            {"id": "e", "von": "2027-01-01T08:00", "bis": "2027-01-02T08:00", "temp": "x"},
            {
                "von": "2027-03-01T08:00",
                "bis": "2027-03-02T08:00",
                "temps": {"climate.bad": "x", "climate.kueche": 14},
            },
            {"id": "g", "von": "2027-04-01T08:00", "bis": "2027-04-02T08:00", "temps": [1]},
        ],
        "reihenfolge": [
            "climate.bad",
            3,
            None,
            "sensor.bad",
            "climate.kueche",
            "climate.bad",
        ],
    }
    data, warnings = from_legacy({}, einstellungen, {})
    assert data.absences == [
        Absence(
            id="legacy-5",
            start=datetime(2027, 3, 1, 8),
            end=datetime(2027, 3, 2, 8),
            temperature=16.0,
            temperatures={"climate.kueche": 14.0},
        ),
        Absence(id="g", start=datetime(2027, 4, 1, 8), end=datetime(2027, 4, 2, 8)),
    ]
    assert data.order == ["climate.bad", "climate.kueche"]
    for fragment in [
        "absence 0",
        "absence 1",
        "absence 2",
        "absence 3",
        "absence 4",
        "absence 5: missing id",
        "absence legacy-5: temperature for climate.bad",
        "absence g: room temperatures",
        "reihenfolge: 3 ",
        "reihenfolge: None ",
        "reihenfolge: 'sensor.bad' ",
    ]:
        assert any(w.startswith(fragment) for w in warnings), fragment
    assert len(warnings) == 11


def test_absences_and_order_wrong_type() -> None:
    data, warnings = from_legacy({}, {"urlaube": {"id": "x"}, "reihenfolge": "climate.bad"}, {})
    assert (data.absences, data.order) == ([], [])
    assert len(warnings) == 2


@pytest.mark.parametrize(
    "raw",
    [
        pytest.param("2026-12-10", id="not-an-object"),
        pytest.param({"seit": "2026-12-10T10:00:00", "bis": ""}, id="naive-since"),
        pytest.param({"seit": "gestern", "bis": ""}, id="invalid-since"),
        pytest.param({"bis": ""}, id="missing-since"),
        pytest.param(
            {"seit": "2026-12-10T10:00:00+01:00", "bis": "2026-12-10T12:00"}, id="naive-until"
        ),
        pytest.param({"seit": "2026-12-10T10:00:00+01:00", "art": "urlaub"}, id="unknown-kind"),
    ],
)
def test_invalid_override_skipped(raw: Any) -> None:
    data, warnings = from_legacy({}, {}, {"climate.bad": raw})
    assert data.overrides == {}
    assert len(warnings) == 1
    assert warnings[0].startswith("override climate.bad")


def test_override_defaults() -> None:
    data, warnings = from_legacy({}, {}, {"climate.bad": {"seit": "2026-12-10T10:00:00+00:00"}})
    assert warnings == []
    assert data.overrides["climate.bad"] == Override(
        since=datetime(2026, 12, 10, 10, tzinfo=UTC), until=None, kind=OverrideKind.MANUAL
    )


# ---------------------------------------------------------------------------
# export
# ---------------------------------------------------------------------------


def test_backup_format() -> None:
    data, _ = from_legacy(PLANS, EINSTELLUNGEN, OVERRIDES)
    now = datetime(2026, 12, 10, 3, 17, tzinfo=UTC)
    backup = to_legacy_backup(data, now)
    assert backup["heizplan_backup"] == BACKUP_VERSION == 5
    assert backup["zeit"] == "2026-12-10T03:17:00+00:00"
    assert set(backup) == {"heizplan_backup", "zeit", "plans", "einstellungen"}
    # must be serialisable exactly like the package's to_json
    assert json.loads(json.dumps(backup)) == backup

    expected_plans = copy.deepcopy(PLANS)
    for p in expected_plans.values():
        p["days"] = [
            [
                {
                    "t": s["t"],
                    **({"preset": s["preset"]} if "preset" in s else {"temp": float(s["temp"])}),
                }
                for s in d
            ]
            for d in p["days"]
        ]
        p["ausnahmen"] = {
            k: [{"t": s["t"], "temp": float(s["temp"])} for s in v]
            for k, v in p["ausnahmen"].items()
        }
    assert backup["plans"] == expected_plans

    # same keys as the package, sicherung_letzte cleared like heizplan_sichern
    assert backup["einstellungen"] == EINSTELLUNGEN | {"sicherung_letzte": ""}


def test_backup_default_timestamp() -> None:
    before = datetime.now(UTC)
    backup = to_legacy_backup(HeizplanData())
    stamp = datetime.fromisoformat(backup["zeit"])
    assert stamp.tzinfo is not None
    assert before <= stamp <= datetime.now(UTC)
    assert backup["plans"] == {}
    assert backup["einstellungen"]["abwesend_modus"] == "away"
    assert backup["einstellungen"]["override_modus"] == "naechstes"
    assert backup["einstellungen"]["urlaube"] == []


def test_round_trip() -> None:
    data, _ = from_legacy(PLANS, EINSTELLUNGEN, OVERRIDES)
    backup = to_legacy_backup(data, datetime(2026, 12, 10, tzinfo=UTC))
    again, warnings = from_legacy(
        backup["plans"], backup["einstellungen"], overrides_to_legacy(data)
    )
    assert warnings == []
    data.settings.backup_last = ""  # cleared in backups, like the package
    assert again == data


def test_round_trip_through_storage_format() -> None:
    data, _ = from_legacy(PLANS, EINSTELLUNGEN, OVERRIDES)
    assert HeizplanData.from_dict(json.loads(json.dumps(data.to_dict()))) == data


def test_overrides_to_legacy() -> None:
    data, _ = from_legacy({}, {}, OVERRIDES)
    assert overrides_to_legacy(data) == OVERRIDES


def test_backup_skips_settings_without_package_key(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delitem(legacy._SETTINGS_OUT, "preheat_km")
    assert "vorheizen_km" not in to_legacy_backup(HeizplanData())["einstellungen"]


@pytest.mark.parametrize(
    ("enabled", "expected"),
    [
        pytest.param(None, True, id="null"),
        pytest.param(True, True, id="true"),
        pytest.param(False, False, id="false"),
        pytest.param(0, True, id="zero-is-not-false"),
        pytest.param("false", True, id="string-is-not-false"),
    ],
)
def test_plan_enabled_like_card(enabled: Any, expected: bool) -> None:
    # normPlan of the card: p.enabled = p.enabled !== false
    data, warnings = from_legacy({"climate.bad": {"enabled": enabled, "days": [[]] * 7}}, {}, {})
    assert data.rooms["climate.bad"].enabled is expected
    assert warnings == []


# ---------------------------------------------------------------------------
# backup file of the package (file notify entity, one JSON line per backup)
# ---------------------------------------------------------------------------


def _to_json(obj: Any) -> str:
    """Like HA's to_json filter (orjson): compact, non-ASCII kept."""
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=False)


def _backup(zeit: str, plans: dict[str, Any], **einstellungen: Any) -> dict[str, Any]:
    return {
        "heizplan_backup": 5,
        "zeit": zeit,
        "plans": plans,
        "einstellungen": EINSTELLUNGEN | {"sicherung_letzte": ""} | einstellungen,
    }


OLD_BACKUP = _backup(
    "2026-12-08T03:17:00.412345+01:00",
    {"climate.wohnzimmer": PLANS["climate.wohnzimmer"]},
    boost_temperatur=23,
)
NEW_BACKUP = _backup("2026-12-09T21:04:11.000123+01:00", PLANS)

# file notify entity with "timestamp" enabled: header with UTC ISO time and a
# line of 80 dashes when the file is created, then "<utc iso> <message>"
BACKUP_LOG = (
    "Home Assistant notifications (Log started: 2026-12-01T19:02:45.123456+00:00)\n"
    + "-" * 80
    + "\n"
    + f"2026-12-08T02:17:00.512345+00:00 {_to_json(OLD_BACKUP)}\n"
    + f"2026-12-09T20:04:11.100123+00:00 {_to_json(NEW_BACKUP)}\n"
)


def test_parse_backup_log_newest_wins() -> None:
    assert parse_backup_log(BACKUP_LOG) == NEW_BACKUP


def test_parse_backup_log_without_timestamps_and_crlf() -> None:
    text = "Home Assistant notifications (Log started: 2026-12-01T19:02:45+00:00)\r\n"
    text += "-" * 80 + "\r\n" + _to_json(NEW_BACKUP) + "\r\n" + _to_json(OLD_BACKUP) + "\r\n"
    assert parse_backup_log(text) == OLD_BACKUP


def test_parse_backup_log_skips_invalid_newer_lines() -> None:
    truncated = _to_json(NEW_BACKUP)[:200]
    text = (
        BACKUP_LOG.replace(_to_json(NEW_BACKUP), truncated)
        + "2026-12-10T02:17:00+00:00 Heizplan-Sicherung fehlgeschlagen\n"
        + '2026-12-10T02:18:00+00:00 {"heizplan_backup": 5, "plans": []}\n'
        + "2026-12-10T02:19:00+00:00 [1, 2]\n"
        + "\n"
    )
    assert parse_backup_log(text) == OLD_BACKUP


def test_parse_backup_log_single_export() -> None:
    # export of the card: one (pretty-printed) JSON document
    assert parse_backup_log("\n" + json.dumps(NEW_BACKUP, indent=2) + "\n") == NEW_BACKUP


@pytest.mark.parametrize(
    "text",
    [
        pytest.param("", id="empty"),
        pytest.param(BACKUP_LOG.partition("\n2026-12-08")[0] + "\n", id="header-only"),
        pytest.param('{"heizplan_backup": 5}\n', id="no-plans"),
        pytest.param("2026-12-10T02:17:00+00:00 {kaputt\n", id="broken-json"),
    ],
)
def test_parse_backup_log_nothing_valid(text: str) -> None:
    with pytest.raises(ValueError, match="no valid Heizplan backup"):
        parse_backup_log(text)


def test_from_legacy_backup() -> None:
    data, warnings = from_legacy_backup(parse_backup_log(BACKUP_LOG))
    assert warnings == []
    expected, _ = from_legacy(PLANS, EINSTELLUNGEN, {})
    expected.settings.backup_last = ""
    assert data == expected
    assert data.overrides == {}  # not part of the backup format


def test_from_legacy_backup_ignores_backup_last() -> None:
    backup = _backup("2026-12-09T21:04:11+01:00", PLANS, sicherung_letzte="gestern · 2 Pläne")
    data, _ = from_legacy_backup(backup)
    assert data.settings.backup_last == ""


def test_from_legacy_backup_round_trip() -> None:
    data, _ = from_legacy(PLANS, EINSTELLUNGEN, OVERRIDES)
    line = _to_json(to_legacy_backup(data, datetime(2026, 12, 10, 3, 17, tzinfo=UTC)))
    again, warnings = from_legacy_backup(parse_backup_log(BACKUP_LOG + f"2026-12-10 {line}\n"))
    assert warnings == []
    data.overrides.clear()
    data.settings.backup_last = ""
    assert again == data


def test_from_legacy_backup_without_settings() -> None:
    data, warnings = from_legacy_backup({"plans": PLANS})
    assert warnings == []
    assert data.settings == Settings()
    assert set(data.rooms) == set(PLANS)


def test_from_legacy_backup_settings_not_an_object() -> None:
    data, warnings = from_legacy_backup({"plans": {}, "einstellungen": ["x"]})
    assert data == HeizplanData()
    assert warnings == ["einstellungen: not an object, ignored"]


def test_from_legacy_backup_without_plans() -> None:
    with pytest.raises(ValueError, match="without plans"):
        from_legacy_backup({"heizplan_backup": 5, "plans": None})


def test_slot_out_of_range_is_skipped() -> None:
    plan = {"days": [[{"t": "06:00", "temp": 35}, {"t": "08:00", "temp": 20}]] * 7}
    data, warnings = from_legacy({"climate.bad": plan}, {}, {})
    assert [s.temperature for s in data.rooms["climate.bad"].days[0]] == [20.0]
    assert len(warnings) == 7
    assert "5" in warnings[0]


@pytest.mark.parametrize(
    ("value", "action", "entities"),
    [
        pytest.param("notify.mobile_app_pixel", "notify.mobile_app_pixel", [], id="action"),
        pytest.param("notify.familie", "", ["notify.familie"], id="entity"),
        pytest.param("", "", [], id="empty"),
        pytest.param(None, "", [], id="none"),
    ],
)
def test_notification_target_is_split(value: Any, action: str, entities: list[str]) -> None:
    """benachrichtigung: mobile_app actions stay actions, everything else is an entity."""
    data, warnings = from_legacy({}, {"benachrichtigung": value}, {})
    assert warnings == []
    assert data.settings.notify_action == action
    assert data.settings.notify_entities == entities


def test_notification_entity_exported() -> None:
    data = HeizplanData(settings=Settings(notify_entities=["notify.familie", "notify.jo"]))
    backup = to_legacy_backup(data, datetime(2026, 12, 10, tzinfo=UTC))
    assert backup["einstellungen"]["benachrichtigung"] == "notify.familie"


def test_invalid_notification_target_keeps_default() -> None:
    data, warnings = from_legacy({}, {"benachrichtigung": "light.flur"}, {})
    assert data.settings == Settings()
    assert len(warnings) == 1
    assert "benachrichtigung" in warnings[0]
