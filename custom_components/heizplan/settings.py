"""User settings of the Heizplan integration.

Pure Python, no Home Assistant imports. :meth:`Settings.coerce` is the
single converter for settings from every source (actions, the package
import, the observe-mode mirror); :func:`validate_setting` checks ranges.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field, fields
from enum import StrEnum
import math
from typing import Any

WEEKDAYS = 7
MIN_TEMPERATURE = 5.0  # °C, lowest target a slot or setting may ask for
MAX_TEMPERATURE = 30.0  # °C, highest target a slot or setting may ask for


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


def _check_strict_type(value: Any, default: Any) -> None:
    """Actions: no text for numbers or booleans, no number for a boolean."""
    if isinstance(default, bool):
        if not isinstance(value, bool):
            raise TypeError("Wahrheitswert erwartet")
    elif isinstance(default, StrEnum | str):
        if not isinstance(value, str):
            raise TypeError("Text erwartet")
    elif isinstance(default, int | float) and (
        isinstance(value, bool) or not isinstance(value, int | float)
    ):
        raise TypeError("Zahl erwartet")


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

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Settings:
        known = {f.name for f in fields(cls)}
        obj = cls(**{k: v for k, v in data.items() if k in known})
        obj.away_mode = AwayMode(obj.away_mode)
        obj.override_mode = OverrideMode(obj.override_mode)
        obj.validate()
        return obj

    @classmethod
    def coerce(cls, name: str, value: Any, *, lenient: bool = False) -> Any:
        """Convert and check one setting; raise :class:`InvalidSettingError`.

        The single converter for every source of settings. Strict by default
        (actions): booleans must be booleans, numbers numbers, texts texts.
        ``lenient`` is for the package's data (import and observe mirror),
        like the package itself: booleans also accept ``"on"``/``"off"``/
        ``"true"``/``"false"``/0/1, numbers also numeric text, ``None``
        becomes an empty text.
        """
        if name not in SETTING_NAMES:
            raise InvalidSettingError(name, "unbekannte Einstellung")
        default = getattr(_DEFAULTS, name)
        try:
            if not lenient:
                _check_strict_type(value, default)
            converted = _convert(value, default)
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
