"""Data model of the Heizplan integration.

Pure Python, no Home Assistant imports. Shared contract between the
calculation layer (engine), the storage layer (store) and the runtime.

Storage format (``.storage/heizplan``, schema version 1.2)::

    {
      "active": true,   # master switch (1.2)
      "away": false,    # nobody at home (1.2)
      "rooms": {
        "climate.wohnzimmer": {
          "enabled": true,
          # 7 lists, 0 = Monday
          "days": [[{"t": "06:00", "temp": 21.0}, {"t": "22:00", "preset": "sleep"}], ...],
          "exceptions": {"2026-12-24": [{"t": "07:00", "temp": 22.0}]}
        }
      },
      "overrides": {
        "climate.wohnzimmer": {"since": "<iso>", "until": "<iso>|null", "kind": "manual"}
      },
      "absences": [
        {"id": "...", "name": "", "start": "YYYY-MM-DDTHH:MM", "end": "...",
         "temp": 16.0, "temps": {}}
      ],
      "settings": {...},
      "order": ["climate.wohnzimmer", ...]
    }

Times of day and absence start/end are *local* wall-clock times in the
Home Assistant time zone. Override timestamps are timezone-aware ISO strings.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import asdict, dataclass, field, fields
from datetime import UTC, date, datetime, time
from enum import StrEnum
import math
from typing import Any

WEEKDAYS = 7
MIN_TEMPERATURE = 5.0  # °C, lowest target a slot or setting may ask for
MAX_TEMPERATURE = 30.0  # °C, highest target a slot or setting may ask for


class OverrideKind(StrEnum):
    """Why a room is temporarily not following its plan."""

    MANUAL = "manual"
    BOOST = "boost"


class OverrideMode(StrEnum):
    """How long a manual change is kept."""

    NEXT_SLOT = "next_slot"  # until the next slot of the plan
    DURATION = "duration"  # a fixed number of hours
    UNLIMITED = "unlimited"  # until reset by the user


class AwayMode(StrEnum):
    """What to set while nobody is at home."""

    AWAY = "away"  # Better Thermostat preset "away"
    ECO = "eco"  # Better Thermostat preset "eco"
    TEMPERATURE = "temperature"  # fixed temperature


@dataclass(frozen=True, slots=True)
class Slot:
    """A switching point: from ``start`` on, use ``temperature`` or ``preset``.

    Exactly one of ``temperature`` and ``preset`` is set.
    """

    start: time
    temperature: float | None = None
    preset: str | None = None

    def __post_init__(self) -> None:
        if (self.temperature is None) == (self.preset is None):
            raise ValueError("slot needs exactly one of temperature or preset")
        if self.temperature is not None and not (
            MIN_TEMPERATURE <= self.temperature <= MAX_TEMPERATURE
        ):
            raise ValueError(
                f"temperature {self.temperature} outside {MIN_TEMPERATURE:g} to "
                f"{MAX_TEMPERATURE:g} °C"
            )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Slot:
        temp = data.get("temp")
        preset = data.get("preset") or None
        return cls(
            start=time.fromisoformat(str(data["t"])),
            temperature=float(temp) if temp is not None and preset is None else None,
            preset=preset,
        )

    def to_dict(self) -> dict[str, Any]:
        out: dict[str, Any] = {"t": self.start.strftime("%H:%M")}
        if self.preset is not None:
            out["preset"] = self.preset
        else:
            out["temp"] = self.temperature
        return out


def _slots(raw: list[dict[str, Any]] | None) -> tuple[Slot, ...]:
    return tuple(Slot.from_dict(s) for s in raw or [])


def sort_slots(slots: Iterable[Slot]) -> tuple[Slot, ...]:
    """Slots ordered by start time (the invariant of :class:`RoomPlan`)."""
    return tuple(sorted(slots, key=lambda s: s.start))


@dataclass(frozen=True, slots=True)
class RoomPlan:
    """Weekly plan of one Better Thermostat climate entity.

    Slots of every day and exception are kept sorted by start time; nothing
    else needs to sort them.
    """

    enabled: bool = True
    days: tuple[tuple[Slot, ...], ...] = field(default_factory=lambda: ((),) * WEEKDAYS)
    exceptions: dict[date, tuple[Slot, ...]] = field(default_factory=dict)

    def __post_init__(self) -> None:
        if len(self.days) != WEEKDAYS:
            raise ValueError("a room plan needs exactly 7 days")
        # frozen: assign through object.__setattr__ (only here, during init)
        object.__setattr__(self, "days", tuple(sort_slots(d) for d in self.days))
        object.__setattr__(
            self, "exceptions", {k: sort_slots(v) for k, v in self.exceptions.items()}
        )

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> RoomPlan:
        """Read a plan; raise ValueError unless ``days`` holds exactly 7 lists."""
        days = data.get("days")
        if not isinstance(days, list) or len(days) != WEEKDAYS:
            raise ValueError("a room plan needs exactly 7 days")
        return cls(
            enabled=bool(data.get("enabled", True)),
            days=tuple(_slots(d) for d in days),
            exceptions={
                date.fromisoformat(k): _slots(v) for k, v in (data.get("exceptions") or {}).items()
            },
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "enabled": self.enabled,
            "days": [[s.to_dict() for s in d] for d in self.days],
            "exceptions": {
                k.isoformat(): [s.to_dict() for s in v] for k, v in sorted(self.exceptions.items())
            },
        }


def _aware(value: Any) -> datetime:
    result = datetime.fromisoformat(str(value))
    if result.tzinfo is None:
        raise ValueError(f"timestamp without time zone: {value!r}")
    return result


@dataclass(frozen=True, slots=True)
class Override:
    """A room temporarily not following its plan."""

    since: datetime
    until: datetime | None  # None = until reset
    kind: OverrideKind = OverrideKind.MANUAL

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Override:
        """Read an override; ``since`` and ``until`` must be timezone-aware."""
        until = data.get("until")
        return cls(
            since=_aware(data["since"]),
            until=_aware(until) if until else None,
            kind=OverrideKind(data.get("kind", OverrideKind.MANUAL)),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "since": self.since.isoformat(),
            "until": self.until.isoformat() if self.until else None,
            "kind": str(self.kind),
        }

    def active(self, now: datetime) -> bool:
        """Whether the override still applies at the aware instant ``now``.

        Compared in UTC: aware datetimes sharing one ``tzinfo`` are compared
        by wall time ignoring ``fold``, which is wrong in the repeated hour
        of a DST fall-back.
        """
        return self.until is None or self.until.astimezone(UTC) > now.astimezone(UTC)


@dataclass(frozen=True, slots=True)
class Absence:
    """Planned absence (holiday): one temperature per room for a period.

    ``start`` and ``end`` are naive local wall-clock times; active while
    ``start <= now < end``, compared as instants after localizing both
    (see ``engine.localize``: gap times move to the end of the gap,
    ambiguous times use their first occurrence).
    """

    id: str
    start: datetime
    end: datetime
    temperature: float = 16.0
    temperatures: dict[str, float] = field(default_factory=dict)
    name: str = ""

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Absence:
        return cls(
            id=str(data["id"]),
            name=str(data.get("name") or ""),
            start=datetime.fromisoformat(data["start"]),
            end=datetime.fromisoformat(data["end"]),
            temperature=float(data.get("temp", 16.0)),
            temperatures={k: float(v) for k, v in (data.get("temps") or {}).items()},
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "start": self.start.strftime("%Y-%m-%dT%H:%M"),
            "end": self.end.strftime("%Y-%m-%dT%H:%M"),
            "temp": self.temperature,
            "temps": dict(self.temperatures),
        }

    def temperature_for(self, entity_id: str) -> float:
        return self.temperatures.get(entity_id, self.temperature)


class InvalidSettingError(ValueError):
    """A setting outside its allowed range; ``setting`` names it."""

    def __init__(self, setting: str, message: str) -> None:
        super().__init__(f"{setting}: {message}")
        self.setting = setting
        self.message = message


_MINUTE_SETTINGS = (
    "away_delay_minutes",
    "window_minutes",
    "window_snooze_minutes",
    "outage_minutes",
    "boost_minutes",
)
_POSITIVE_SETTINGS = ("override_hours", "preheat_km")
_TEMPERATURE_SETTINGS = ("away_temperature", "boost_temperature")
NOTIFY_ACTION_PREFIX = "notify.mobile_app_"

# Settings holding entity ids (a string or a list of strings). Renaming one of
# these entities updates the settings; a new setting with entity ids only
# needs to be added here.
ENTITY_SETTINGS: tuple[str, ...] = (
    "persons",
    "preheat_sensor",
    "preheat_direction_sensor",
    "outdoor_sensor",
    "holiday_calendar",
    "notify_entities",
)


_TRUE = frozenset({"true", "on", "1"})
_FALSE = frozenset({"false", "off", "0"})


def _to_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, int) and value in (0, 1):
        return bool(value)
    if isinstance(value, str) and value.strip().lower() in _TRUE | _FALSE:
        return value.strip().lower() in _TRUE
    raise ValueError("Wahrheitswert erwartet")


def to_float(value: Any) -> float:
    """A finite number (also from numeric text); raise TypeError/ValueError."""
    if isinstance(value, bool) or not isinstance(value, (int, float, str)):
        raise TypeError("Zahl erwartet")
    result = float(value)  # ValueError for text that is no number
    if not math.isfinite(result):
        raise ValueError("endliche Zahl erwartet")
    return result


def _to_int(value: Any) -> int:
    try:
        number = to_float(value)
    except (TypeError, ValueError) as err:
        raise ValueError("ganze Zahl erwartet") from err
    if not number.is_integer():
        raise ValueError("ganze Zahl erwartet")
    return int(number)


def _to_str(value: Any) -> str:
    if value is None:
        return ""
    if not isinstance(value, str):
        raise TypeError("Text erwartet")
    return value


def _to_str_list(value: Any) -> list[str]:
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise TypeError("Liste von Texten erwartet")
    return list(value)


def _convert(value: Any, default: Any) -> Any:
    """Convert ``value`` to the type of ``default``; raise TypeError/ValueError."""
    if isinstance(default, bool):
        return _to_bool(value)
    if isinstance(default, StrEnum):
        return type(default)(value)
    if isinstance(default, int):
        return _to_int(value)
    if isinstance(default, float):
        return to_float(value)
    if isinstance(default, str):
        return _to_str(value)
    return _to_str_list(value)


def validate_setting(name: str, value: Any) -> None:
    """Check the range of one setting; raise :class:`InvalidSettingError`.

    The type is not checked here (see :meth:`Settings.coerce`).
    """
    if name in _MINUTE_SETTINGS and value < 0:
        raise InvalidSettingError(name, "Wert ab 0 erwartet")
    if name in _POSITIVE_SETTINGS and value <= 0:
        raise InvalidSettingError(name, "Wert größer als 0 erwartet")
    if name == "holiday_weekday" and not 0 <= value < WEEKDAYS:
        raise InvalidSettingError(name, "0 bis 6 erwartet")
    if name in _TEMPERATURE_SETTINGS and not MIN_TEMPERATURE <= value <= MAX_TEMPERATURE:
        raise InvalidSettingError(name, f"{MIN_TEMPERATURE:g} bis {MAX_TEMPERATURE:g} °C erwartet")
    if name == "notify_action" and value and not value.startswith(NOTIFY_ACTION_PREFIX):
        raise InvalidSettingError(name, f"Aktion {NOTIFY_ACTION_PREFIX}… erwartet")
    if name == "notify_entities" and not all(e.startswith("notify.") for e in value):
        raise InvalidSettingError(name, "Entitäten notify.… erwartet")


@dataclass(slots=True)
class Settings:
    """User settings. Defaults match YAML package 5.5."""

    # presence
    presence_auto: bool = True
    persons: list[str] = field(default_factory=list)  # empty = all person entities
    away_delay_minutes: int = 20
    away_mode: AwayMode = AwayMode.AWAY
    away_temperature: float = 17.0
    absence_ends_on_return: bool = True
    # manual changes
    override_mode: OverrideMode = OverrideMode.NEXT_SLOT
    override_hours: float = 3.0
    # preheating on the way home
    preheat: bool = False
    preheat_sensor: str = ""  # proximity distance sensor
    preheat_direction_sensor: str = ""
    preheat_km: float = 5.0
    # notifications
    # notify.mobile_app_<device>: per-device action of the Mobile App, called
    # directly as an action
    notify_action: str = ""
    # notify.* entities, used through the action notify.send_message
    notify_entities: list[str] = field(default_factory=list)
    window_notice: bool = False
    window_minutes: int = 10
    window_snooze_minutes: int = 10
    outdoor_sensor: str = ""
    window_outdoor_max: float = 12.0
    outage_notice: bool = False
    outage_minutes: int = 60
    # holidays
    holidays: bool = False
    holiday_calendar: str = ""
    holiday_weekday: int = 6  # holidays use this weekday's plan (0 = Monday)
    # boost
    boost_minutes: int = 30
    boost_temperature: float = 24.0
    # backup file
    backup: bool = False
    backup_target: str = ""
    backup_last: str = ""

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Settings:
        known = {f.name for f in fields(cls)}
        obj = cls(**{k: v for k, v in data.items() if k in known})
        obj.away_mode = AwayMode(obj.away_mode)
        obj.override_mode = OverrideMode(obj.override_mode)
        obj.validate()
        return obj

    @classmethod
    def coerce(cls, name: str, value: Any) -> Any:
        """Convert and check one setting; raise :class:`InvalidSettingError`.

        The single converter for every source of settings (actions, the
        package import, the observe-mode mirror). Lenient like the package:
        booleans also accept ``"on"``/``"off"``/``"true"``/``"false"``/0/1,
        numbers also numeric text, ``None`` becomes an empty text.
        """
        if name not in SETTING_NAMES:
            raise InvalidSettingError(name, "unbekannte Einstellung")
        try:
            converted = _convert(value, getattr(_DEFAULTS, name))
        except (TypeError, ValueError) as err:
            raise InvalidSettingError(name, str(err)) from err
        validate_setting(name, converted)
        return converted

    def validate(self) -> None:
        """Check all value ranges; raise :class:`InvalidSettingError`."""
        for f in fields(self):
            validate_setting(f.name, getattr(self, f.name))

    def rename_entity(self, old: str, new: str) -> bool:
        """Replace ``old`` by ``new`` in all :data:`ENTITY_SETTINGS`; True if changed."""
        changed = False
        for name in ENTITY_SETTINGS:
            value = getattr(self, name)
            if isinstance(value, list):
                if old in value:
                    setattr(self, name, [new if v == old else v for v in value])
                    changed = True
            elif value == old:
                setattr(self, name, new)
                changed = True
        return changed

    def to_dict(self) -> dict[str, Any]:
        out = asdict(self)
        out["away_mode"] = str(self.away_mode)
        out["override_mode"] = str(self.override_mode)
        return out


_DEFAULTS = Settings()
SETTING_NAMES = frozenset(f.name for f in fields(Settings))


@dataclass(slots=True)
class HeizplanData:
    """Everything persisted by the integration."""

    rooms: dict[str, RoomPlan] = field(default_factory=dict)
    overrides: dict[str, Override] = field(default_factory=dict)
    absences: list[Absence] = field(default_factory=list)
    settings: Settings = field(default_factory=Settings)
    order: list[str] = field(default_factory=list)
    active: bool = True  # master switch
    away: bool = False  # nobody at home

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> HeizplanData:
        return cls(
            active=bool(data.get("active", True)),
            away=bool(data.get("away", False)),
            rooms={k: RoomPlan.from_dict(v) for k, v in (data.get("rooms") or {}).items()},
            overrides={k: Override.from_dict(v) for k, v in (data.get("overrides") or {}).items()},
            absences=[Absence.from_dict(a) for a in data.get("absences") or []],
            settings=Settings.from_dict(data.get("settings") or {}),
            order=list(data.get("order") or []),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "rooms": {k: v.to_dict() for k, v in self.rooms.items()},
            "overrides": {k: v.to_dict() for k, v in self.overrides.items()},
            "absences": [a.to_dict() for a in self.absences],
            "settings": self.settings.to_dict(),
            "order": list(self.order),
            "active": self.active,
            "away": self.away,
        }
