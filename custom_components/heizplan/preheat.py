"""Preheating on the way home (proximity integration).

Same three triggers as the package's ``heizplan_vorheizen``:

1. *near*: the distance drops into the radius (``preheat_km``) and stays
   there for 45 s (filters GPS jumps; the direction does not matter, so
   traffic lights do not interrupt it),
2. *towards*: within the radius and travelling towards home for 2 minutes,
3. *far*: farther than twice the radius for 3 minutes (hysteresis).

Like a template trigger with ``for``, a condition fires once when it has
held for its time after being false; it must become false again before it
can fire again. A condition that already holds when watching starts (start,
other sensor) does not fire. A new radius re-evaluates the conditions with
their previous values, so one that becomes true by it starts its hold time.

*near*/*towards* end a running planned absence (``absence_ends_on_return``)
and switch away off; *far* switches away on again, unless the direction is
``towards`` or someone is at home. Everything only while ``preheat`` and
``presence_auto`` are on. In observe mode the coordinator only logs.

The direction-of-travel sensor is the configured one, else the proximity
sensor next to the distance sensor (entity registry, language-independent),
else the package's fallback (``_distance`` -> ``_direction_of_travel``).
A configured distance sensor that disappears is reported as a repair issue.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.const import ATTR_UNIT_OF_MEASUREMENT, UnitOfLength
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util.unit_conversion import DistanceConverter

from .const import ISSUE_PREHEAT_SENSOR_MISSING
from .issues import set_issue
from .models import AwaySource
from .presence import anyone_home, person_states
from .runtime import ChangeKind, ComponentBase, Timer, service_error
from .settings import Settings, to_float

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

PROXIMITY_DOMAIN = "proximity"
SENSOR_DOMAIN = "sensor"
# unique ids and translation keys of the proximity integration's sensors
DISTANCE_KEY = "dist_to_zone"
DIRECTION_KEY = "dir_of_travel"
DISTANCE_TRANSLATION_KEYS = frozenset({"dist_to_zone", "nearest_dist_to_zone"})
TOWARDS = "towards"

NEAR_HOLD = timedelta(seconds=45)
TOWARDS_HOLD = timedelta(minutes=2)
FAR_HOLD = timedelta(minutes=3)
FAR_FACTOR = 2  # "far" beyond this multiple of the radius


# ---------------------------------------------------------------------------
# proximity sensors (also for settings and the card)
# ---------------------------------------------------------------------------


def proximity_distance_sensors(hass: HomeAssistant) -> list[str]:
    """Distance sensors of the proximity integration (by translation key)."""
    registry = er.async_get(hass)
    return sorted(
        e.entity_id
        for e in registry.entities.values()
        if e.platform == PROXIMITY_DOMAIN
        and e.domain == SENSOR_DOMAIN
        and e.translation_key in DISTANCE_TRANSLATION_KEYS
    )


def detect_direction_sensor(hass: HomeAssistant, distance_entity_id: str) -> str | None:
    """The direction-of-travel sensor belonging to a proximity distance sensor.

    The proximity integration builds both unique ids from the same prefix
    (``<entry>[_<tracked>]_dist_to_zone`` / ``..._dir_of_travel``) in the
    same config entry, for the per-person and the nearest sensors alike.
    """
    registry = er.async_get(hass)
    entry = registry.async_get(distance_entity_id)
    if (
        entry is None
        or entry.platform != PROXIMITY_DOMAIN
        or not entry.unique_id.endswith(DISTANCE_KEY)
    ):
        return None
    unique_id = entry.unique_id.removesuffix(DISTANCE_KEY) + DIRECTION_KEY
    entity_id = registry.async_get_entity_id(SENSOR_DOMAIN, PROXIMITY_DOMAIN, unique_id)
    direction = registry.async_get(entity_id) if entity_id else None
    if direction is None or direction.config_entry_id != entry.config_entry_id:
        return None
    return direction.entity_id


def is_distance_sensor(hass: HomeAssistant, entity_id: str) -> bool:
    """A proximity distance sensor, or any sensor reporting a length unit."""
    if entity_id in proximity_distance_sensors(hass):
        return True
    state = hass.states.get(entity_id)
    unit = state.attributes.get(ATTR_UNIT_OF_MEASUREMENT) if state is not None else None
    return unit in DistanceConverter.VALID_UNITS


def direction_sensor(hass: HomeAssistant, settings: Settings) -> str:
    """The direction sensor to use: configured, detected or the package's fallback."""
    if settings.preheat_direction_sensor:
        return settings.preheat_direction_sensor
    detected = detect_direction_sensor(hass, settings.preheat_sensor)
    if detected is not None:
        return detected
    return settings.preheat_sensor.replace("_distance", "_direction_of_travel")


def distance_km(hass: HomeAssistant, entity_id: str) -> float | None:
    """Distance in km (any length unit; without unit km); None if unknown."""
    state = hass.states.get(entity_id)
    if state is None:
        return None
    try:
        value = to_float(state.state)
    except TypeError, ValueError:
        return None
    if value < 0:
        return None
    unit = state.attributes.get(ATTR_UNIT_OF_MEASUREMENT) or UnitOfLength.KILOMETERS
    try:
        return DistanceConverter.convert(value, unit, UnitOfLength.KILOMETERS)
    except HomeAssistantError:
        return None


def sensor_exists(hass: HomeAssistant, entity_id: str) -> bool:
    """Whether an entity exists in the registry or as a state."""
    return er.async_get(hass).async_get(entity_id) is not None or (
        hass.states.get(entity_id) is not None
    )


def check_preheat_settings(
    hass: HomeAssistant, values: Mapping[str, Any], settings: Settings
) -> None:
    """Validate the preheat sensors of changed settings (``set_settings``).

    A new distance sensor must report a distance; its direction sensor is
    detected unless given (and dropped with the distance sensor). Proximity
    distance sensors are recognised by their translation key
    (language-independent), other sensors by a length unit. A direction sensor
    given explicitly must exist. Raises a translated error.
    """
    direction = settings.preheat_direction_sensor
    if "preheat_direction_sensor" in values and direction and not sensor_exists(hass, direction):
        raise service_error("invalid_preheat_direction_sensor", entity_id=direction)
    sensor = settings.preheat_sensor
    if "preheat_sensor" not in values:
        return
    if sensor and not is_distance_sensor(hass, sensor):
        raise service_error("invalid_preheat_sensor", entity_id=sensor)
    if "preheat_direction_sensor" not in values:
        settings.preheat_direction_sensor = (
            detect_direction_sensor(hass, sensor) or "" if sensor else ""
        )


# ---------------------------------------------------------------------------
# a condition with a hold time (template trigger with ``for``)
# ---------------------------------------------------------------------------


class HeldCondition:
    """Fires once a condition has held for ``hold`` after being false."""

    def __init__(
        self, hass: HomeAssistant, name: str, hold: timedelta, action: Callable[[str], None]
    ) -> None:
        self.name = name
        self.hold = hold
        self._action = action
        self.value: bool | None = None  # None: not known yet (no transition)
        self._timer = Timer(hass, self._fire)

    def update(self, value: bool) -> None:
        """New value of the condition."""
        previous, self.value = self.value, value
        if not value:
            self.cancel()
        elif previous is False and not self._timer.armed:
            self._timer.after(self.hold)

    def cancel(self) -> None:
        self._timer.cancel()

    def _fire(self, _now: datetime) -> None:
        self._action(self.name)


# ---------------------------------------------------------------------------
# the component
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class _Config:
    """The settings preheating depends on."""

    enabled: bool
    sensor: str
    direction: str
    radius_km: float


class PreheatWatch(ComponentBase):
    """Switches away off on the way home and on again when far away."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self._config: _Config | None = None
        self._unsub_states: CALLBACK_TYPE | None = None
        self._near = HeldCondition(self.hass, "near", NEAR_HOLD, self._on_fired)
        self._towards = HeldCondition(self.hass, "towards", TOWARDS_HOLD, self._on_fired)
        self._far = HeldCondition(self.hass, "far", FAR_HOLD, self._on_fired)

    @property
    def _conditions(self) -> tuple[HeldCondition, ...]:
        return (self._near, self._towards, self._far)

    def on_stop(self) -> None:
        """Cancel the sensor listener and hold timers (the repair issue stays)."""
        self._unwatch()
        self._config = None

    # ------------------------------------------------------------------
    # configuration
    # ------------------------------------------------------------------

    def on_started(self) -> None:
        """Follow the settings; watch the sensors."""
        self.track(
            self.coordinator.async_add_listener(self._async_on_settings, ChangeKind.SETTINGS)
        )
        self._configure()

    @callback
    def _async_on_settings(self, _kind: ChangeKind) -> None:
        self._configure()

    def _configure(self) -> None:
        settings = self.coordinator.decision_inputs().data.settings
        enabled = settings.preheat and settings.presence_auto and bool(settings.preheat_sensor)
        config = _Config(
            enabled=enabled,
            sensor=settings.preheat_sensor if enabled else "",
            direction=direction_sensor(self.hass, settings) if enabled else "",
            radius_km=settings.preheat_km,
        )
        self._check_sensor(config)
        previous, self._config = self._config, config
        if config == previous:
            return
        if (
            previous is not None
            and previous.enabled
            and enabled
            and ((previous.sensor, previous.direction) == (config.sensor, config.direction))
        ):
            # only the radius changed: like a template trigger, re-evaluate and
            # keep what held before (a condition that becomes true starts its hold)
            self._update(config)
            return
        self._unwatch()
        if not enabled:
            return
        self._unsub_states = async_track_state_change_event(
            self.hass, [config.sensor, config.direction], self._async_on_sensor
        )
        self._update(config)  # initial values: nothing fires

    def _unwatch(self) -> None:
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        for condition in self._conditions:
            condition.cancel()
            condition.value = None

    def _check_sensor(self, config: _Config) -> None:
        """Report a configured distance sensor that does not exist."""
        missing = config.enabled and not sensor_exists(self.hass, config.sensor)
        set_issue(
            self.hass,
            ISSUE_PREHEAT_SENSOR_MISSING,
            missing,
            placeholders={"entity_id": config.sensor},
        )

    # ------------------------------------------------------------------
    # sensor changes and triggers
    # ------------------------------------------------------------------

    @callback
    def _async_on_sensor(self, event: Event[EventStateChangedData]) -> None:
        config = self._config
        if config is None:  # pragma: no cover - unsubscribed before the config is dropped
            return
        if event.data["entity_id"] == config.sensor and (
            event.data["new_state"] is None or event.data["old_state"] is None
        ):
            self._check_sensor(config)  # removed or (re)added
        self._update(config)

    def _update(self, config: _Config) -> None:
        km = distance_km(self.hass, config.sensor)
        radius = config.radius_km
        near = km is not None and km <= radius
        self._near.update(near)
        self._towards.update(near and self._direction(config) == TOWARDS)
        self._far.update(km is not None and km > FAR_FACTOR * radius)

    def _direction(self, config: _Config | None) -> str | None:
        if config is None:
            return None
        state = self.hass.states.get(config.direction)
        return state.state if state is not None else None

    def _on_fired(self, name: str) -> None:
        self.coordinator.history.add(None, f"preheat_{name}")
        _LOGGER.debug("Heizplan: preheat trigger %s", name)
        handler = self._async_on_far() if name == self._far.name else self._async_on_near()
        self.coordinator.entry.async_create_task(self.hass, handler, f"heizplan_preheat_{name}")

    async def _async_on_near(self) -> None:
        coordinator = self.coordinator
        if coordinator.decision_inputs().data.settings.absence_ends_on_return:
            await coordinator.absences.async_end(source=AwaySource.PREHEAT)
        if coordinator.decision_inputs().data.away:
            await coordinator.async_set_away(False, AwaySource.PREHEAT)

    async def _async_on_far(self) -> None:
        coordinator = self.coordinator
        data = coordinator.decision_inputs().data
        if data.away or self._direction(self._config) == TOWARDS:
            return
        if anyone_home(person_states(self.hass, data.settings)) is False:
            await coordinator.async_set_away(True, AwaySource.PREHEAT)
