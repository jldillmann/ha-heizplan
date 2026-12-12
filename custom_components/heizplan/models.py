"""Data model of the Heizplan integration.

Pure Python, no Home Assistant imports. Shared contract between the
calculation layer (engine), the storage layer (store) and the runtime.

Storage format (``.storage/heizplan``, schema version 1.5)::

    {
      "active": true,   # master switch (1.2)
      "away": false,    # nobody at home (1.2)
      "away_source": "presence",   # who set away last: manual|presence|preheat|null (1.5)
      "away_since": "<iso>|null",  # when away was set last (1.5)
      "presence_home": true,  # presence detection: anyone at home (1.5)
      "presence_changed_at": "<iso>|null",  # ... since then (1.5)
      "rooms": {
        "climate.wohnzimmer": {
          "enabled": true,
          # 7 lists, 0 = Monday
          "days": [[{"t": "06:00", "temp": 21.0}, {"t": "22:00", "preset": "sleep"}], ...],
          "exceptions": {"2026-12-24": [{"t": "07:00", "temp": 22.0}]}
        }
      },
      "overrides": {
        "climate.wohnzimmer": {"since": "<iso>", "until": "<iso>|null", "kind": "manual",
                               "temperature": null}  # boost temperature asked for (1.4)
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
from dataclasses import dataclass, field, replace
from datetime import UTC, date, datetime, time
from enum import StrEnum
from typing import Any

from .settings import MAX_TEMPERATURE, MIN_TEMPERATURE, WEEKDAYS, Settings

DEFAULT_ABSENCE_TEMPERATURE = 16.0  # °C


class AwaySource(StrEnum):
    """Who changed the away state last."""

    MANUAL = "manual"  # switch, voice assistant, action
    PRESENCE = "presence"  # presence detection (persons)
    PREHEAT = "preheat"  # preheating on the way home (proximity)


class OverrideKind(StrEnum):
    """Why a room is temporarily not following its plan."""

    MANUAL = "manual"
    BOOST = "boost"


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

    def with_exception(self, day: date, slots: tuple[Slot, ...] | None) -> RoomPlan:
        """This plan with the exception of ``day`` set (``None``: removed)."""
        exceptions = {k: v for k, v in self.exceptions.items() if k != day}
        if slots is not None:
            exceptions[day] = slots
        return replace(self, exceptions=exceptions)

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
    temperature: float | None = None  # boost: temperature asked for (None = default)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Override:
        """Read an override; ``since`` and ``until`` must be timezone-aware."""
        until = data.get("until")
        temperature = data.get("temperature")
        return cls(
            since=_aware(data["since"]),
            until=_aware(until) if until else None,
            kind=OverrideKind(data.get("kind", OverrideKind.MANUAL)),
            temperature=float(temperature) if temperature is not None else None,
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "since": self.since.isoformat(),
            "until": self.until.isoformat() if self.until else None,
            "kind": str(self.kind),
            "temperature": self.temperature,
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
    temperature: float = DEFAULT_ABSENCE_TEMPERATURE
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
    away_source: AwaySource | None = None  # who changed ``away`` last (None: never)
    away_since: datetime | None = None  # when ``away`` was changed last (aware)
    # presence detection: whether anyone is at home and since when (aware);
    # survives a restart of Home Assistant, which resets the persons' last_changed
    presence_home: bool | None = None
    presence_changed_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> HeizplanData:
        source = data.get("away_source")
        since = data.get("away_since")
        changed = data.get("presence_changed_at")
        home = data.get("presence_home")
        return cls(
            active=bool(data.get("active", True)),
            away=bool(data.get("away", False)),
            away_source=AwaySource(source) if source else None,
            away_since=_aware(since) if since else None,
            presence_home=bool(home) if home is not None else None,
            presence_changed_at=_aware(changed) if changed else None,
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
            "away_source": str(self.away_source) if self.away_source else None,
            "away_since": self.away_since.isoformat() if self.away_since else None,
            "presence_home": self.presence_home,
            "presence_changed_at": (
                self.presence_changed_at.isoformat() if self.presence_changed_at else None
            ),
        }

    def carry_over_state(self, current: HeizplanData) -> None:
        """Keep the runtime state of ``current`` (switches, away, overrides of kept rooms).

        For data converted from the package, which has none of it; presence
        detection state is reset (it belongs to this installation's persons).
        """
        self.active, self.away = current.active, current.away
        self.away_source, self.away_since = current.away_source, current.away_since
        self.overrides = {e: o for e, o in current.overrides.items() if e in self.rooms}
        self.presence_home, self.presence_changed_at = None, None

    def set_away(self, away: bool, source: AwaySource, now: datetime) -> None:
        """Set the away state and remember who changed it when."""
        self.away = away
        self.away_source = source
        self.away_since = now

    def upsert_absence(self, absence: Absence) -> None:
        """Replace the absence with the same id, or append it."""
        for index, current in enumerate(self.absences):
            if current.id == absence.id:
                self.absences[index] = absence
                return
        self.absences.append(absence)

    def ordered(self, entity_ids: Iterable[str]) -> list[str]:
        """``entity_ids`` in the room order; rooms without position last, sorted."""
        wanted = set(entity_ids)
        ordered = [e for e in self.order if e in wanted]
        return ordered + sorted(wanted.difference(ordered))

    def references(self, entity_id: str) -> bool:
        """Whether a plan, override, order entry or absence mentions ``entity_id``."""
        return (
            entity_id in self.rooms
            or entity_id in self.overrides
            or entity_id in self.order
            or any(entity_id in a.temperatures for a in self.absences)
        )

    def rename_room(self, old: str, new: str) -> bool:
        """Move plan, override, order entry and absence temperatures to ``new``.

        Returns False (and changes nothing) if ``old`` is not referenced or
        ``new`` already has a plan. Settings are renamed separately
        (:meth:`Settings.rename_entity`).
        """
        if not self.references(old) or new in self.rooms:
            return False

        def rename[V](mapping: dict[str, V]) -> dict[str, V]:
            return {(new if key == old else key): value for key, value in mapping.items()}

        self.rooms = rename(self.rooms)
        self.overrides = rename(self.overrides)
        self.order = [new if e == old else e for e in self.order]
        self.absences = [
            replace(a, temperatures=rename(a.temperatures)) if old in a.temperatures else a
            for a in self.absences
        ]
        return True

    def remove_room(self, entity_id: str) -> None:
        """Delete the plan, override and order entry of a room."""
        self.rooms.pop(entity_id, None)
        self.overrides.pop(entity_id, None)
        self.order = [e for e in self.order if e != entity_id]

    def expire_overrides(self, now: datetime) -> list[str]:
        """Remove overrides that ended at ``now``; return their rooms."""
        expired = [e for e, o in self.overrides.items() if not o.active(now)]
        for entity_id in expired:
            del self.overrides[entity_id]
        return expired
