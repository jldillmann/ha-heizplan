"""User settings of the Heizplan integration.

Pure Python, no Home Assistant imports. :meth:`Settings.coerce` is the
single converter for settings from actions; :func:`validate_setting`
checks ranges.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field, fields
from enum import StrEnum
import logging
import math
from typing import Any

_LOGGER = logging.getLogger(__name__)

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


@dataclass(frozen=True, slots=True)
class Bounds:
    """Range of a numeric setting: ``min`` to ``max`` (inclusive), ``step`` of the card."""

    min: float
    max: float
    step: float
    unit: str = ""

    def as_dict(self) -> dict[str, float | str]:
        return {"min": self.min, "max": self.max, "step": self.step, "unit": self.unit}


# Range of every numeric setting: checked for actions (``validate_setting``), applied to
# stored settings (``Settings.from_dict``) and used by the card's steppers (exported to
# ``frontend/src/generated/settings-bounds.json`` by ``tests/integration/test_contract.py``).
# Whole numbers for int settings. Within 1.x ranges only get wider: no min may rise and
# no max may fall (frozen in ``tests/integration/test_compat.py``).
SETTING_BOUNDS: dict[str, Bounds] = {
    "away_delay_minutes": Bounds(0, 240, 5, "min"),
    "away_temperature": Bounds(MIN_TEMPERATURE, 22.0, 0.5, "°C"),
    "override_hours": Bounds(0.5, 48.0, 0.5, "h"),
    "preheat_km": Bounds(0.5, 50.0, 0.5, "km"),
    "window_minutes": Bounds(1, 120, 1, "min"),
    "window_snooze_minutes": Bounds(5, 120, 5, "min"),
    "window_outdoor_max": Bounds(-20.0, 30.0, 1.0, "°C"),
    "outage_minutes": Bounds(15, 1440, 15, "min"),
    "holiday_weekday": Bounds(0, WEEKDAYS - 1, 1),
    "boost_minutes": Bounds(5, 180, 5, "min"),
    "boost_temperature": Bounds(15.0, MAX_TEMPERATURE, 0.5, "°C"),
}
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


def _to_str_list(value: Any) -> list[str]:
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise TypeError("Liste von Texten erwartet")
    return list(value)


def _check_type(value: Any, default: Any) -> None:
    """No text for numbers or booleans, no number for a boolean."""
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
    if isinstance(default, StrEnum):
        return type(default)(value)
    if isinstance(default, bool | str):
        return value  # the type was checked by _check_type
    if isinstance(default, int):
        return _to_int(value)
    if isinstance(default, float):
        return to_float(value)
    return _to_str_list(value)


def _clamp(name: str, value: Any) -> Any:
    """``value`` moved into the bounds of setting ``name`` (numbers only), with a warning.

    A moved value gets the type of the default (an int stored for a float setting stays
    a float, ``override_hours: 0`` becomes 0.5).
    """
    bounds = SETTING_BOUNDS.get(name)
    if bounds is None or isinstance(value, bool) or not isinstance(value, int | float):
        return value
    if bounds.min <= value <= bounds.max:
        return value
    clamped = type(getattr(_DEFAULTS, name))(bounds.min if value < bounds.min else bounds.max)
    _LOGGER.warning(
        "%s: %s outside %s to %s, using %s", name, value, bounds.min, bounds.max, clamped
    )
    return clamped


def validate_setting(name: str, value: Any) -> None:
    """Check the range of one setting; raise :class:`InvalidSettingError`.

    The type is not checked here (see :meth:`Settings.coerce`).
    """
    bounds = SETTING_BOUNDS.get(name)
    if bounds is not None and not bounds.min <= value <= bounds.max:
        unit = f" {bounds.unit}" if bounds.unit else ""
        raise InvalidSettingError(name, f"{bounds.min:g} bis {bounds.max:g}{unit} erwartet")
    if name == "notify_action" and value and not value.startswith(NOTIFY_ACTION_PREFIX):
        raise InvalidSettingError(name, f"Aktion {NOTIFY_ACTION_PREFIX}… erwartet")
    if name == "notify_entities" and not all(e.startswith("notify.") for e in value):
        raise InvalidSettingError(name, "Entitäten notify.… erwartet")


@dataclass(slots=True)
class Settings:
    """User settings."""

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
        """Stored settings; numbers outside :data:`SETTING_BOUNDS` (from an older version
        with other ranges) are moved into the range instead of failing."""
        known = {f.name for f in fields(cls)}
        obj = cls(**{k: _clamp(k, v) for k, v in data.items() if k in known})
        obj.away_mode = AwayMode(obj.away_mode)
        obj.override_mode = OverrideMode(obj.override_mode)
        obj.validate()
        return obj

    @classmethod
    def coerce(cls, name: str, value: Any) -> Any:
        """Convert and check one setting; raise :class:`InvalidSettingError`.

        The single converter for settings from actions: booleans must be
        booleans, numbers numbers, texts texts.
        """
        if name not in SETTING_NAMES:
            raise InvalidSettingError(name, "unbekannte Einstellung")
        default = getattr(_DEFAULTS, name)
        try:
            _check_type(value, default)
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
