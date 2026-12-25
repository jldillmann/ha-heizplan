"""WebSocket API of the Heizplan card.

* ``heizplan/state`` - one-shot :class:`CardState`.
* ``heizplan/subscribe`` - sends a :class:`CardUpdate` with the full state
  right away and again after every change of the coordinator. Changes within
  one event loop iteration are sent as one update. With ``partial: true`` (added
  in 1.1, optional) an update of nothing but ``heat`` carries only the changed
  keys (:class:`CardPatch`, :data:`PATCH_KEYS`); the first update and any
  other change are always the full state. Cards that do not send ``partial``
  keep getting the full state.

* ``heizplan/set_boiler_parameter`` - changes one setting of the boiler itself.
  Administrators only, and no action on purpose: automations, scripts and voice
  assistants must not reach it (:mod:`.heat_source.boiler_params`).

Everything else the card writes through the ``heizplan.*`` actions (so the same
permission rules apply as for automations). The reading commands are open
to every logged-in user, like entity states: the payload holds plans,
settings (entity ids of persons, sensors and notify targets) and absences,
nothing that is not visible to users through states and the card anyway. Every payload carries
:data:`API_VERSION`; the card refuses to work with an unknown major version.
The card's types (``frontend/src/types.ts``) mirror this module, checked by
``tests/integration/test_contract.py``.
"""

from __future__ import annotations

from functools import reduce
from operator import or_
from typing import Any, Final, TypedDict, cast

from homeassistant.components.websocket_api import async_register_command
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.const import (
    ERR_SERVICE_VALIDATION_ERROR,
    ERR_UNAUTHORIZED,
)
from homeassistant.components.websocket_api.decorators import (
    async_response,
    require_admin,
    websocket_command,
)
from homeassistant.components.websocket_api.messages import event_message
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.loader import async_get_loaded_integration
import probatio

from .const import DOMAIN
from .coordinator import HeizplanCoordinator, loaded_coordinator
from .entity import entity_unique_id
from .heat_source.boiler_params import BOILER_PARAMS
from .preheat import direction_sensor
from .runtime import ChangeKind, heat_as_dict, service_error

# Bump for changes that break the card (removed or renamed keys). New keys
# do not need a new version: the card ignores what it does not know.
API_VERSION: Final = 1

WS_STATE: Final = "heizplan/state"
WS_SUBSCRIBE: Final = "heizplan/subscribe"
WS_SET_BOILER_PARAMETER: Final = "heizplan/set_boiler_parameter"

ERR_NOT_LOADED: Final = "not_loaded"
HOLIDAY: Final = "Feiertag"  # name of a holiday the calendar has no name for

# switches of the service device the card toggles (unique id suffix -> key)
SWITCH_KEYS: Final = ("active", "away")

# Keys of CardState that a change of one kind alone can alter (HEAT: see ``heat.HeatWatch``,
# it notifies HEAT only for the demand of rooms; ``next_rise`` and everything else change
# with DECISIONS or SETTINGS). A partial update is sent when everything flushed is of
# these kinds and carries the keys of all of them. A new kind needs an entry here and a
# value in ``_patch_value``.
PATCH_KEYS: Final[dict[ChangeKind, tuple[str, ...]]] = {
    ChangeKind.HEAT: ("heat",),
    ChangeKind.HEAT_SOURCE: ("heat_source",),
}

_KIND_NAMES: Final = {
    ChangeKind.ROOMS: "rooms",
    ChangeKind.SETTINGS: "settings",
    ChangeKind.STATE: "state",
    ChangeKind.DECISIONS: "decisions",
    ChangeKind.HEAT: "heat",
    ChangeKind.HEAT_SOURCE: "heat_source",
}


def _patch_value(coordinator: HeizplanCoordinator, key: str) -> Any:
    """The value of one key of :data:`PATCH_KEYS` (without building a snapshot)."""
    if key == "heat":
        return heat_as_dict(coordinator.heat_watch.demands())
    if key == "heat_source":
        source = coordinator.heat_source
        return source.snapshot().as_dict() if source else None
    raise KeyError(key)  # pragma: no cover - PATCH_KEYS and this function go together


class CardState(TypedDict):
    """Everything the card shows; mirrored by ``CardState`` in ``types.ts``.

    Built from :meth:`.runtime.Snapshot.as_dict` (without ``history``) plus
    the data the snapshot does not hold.
    """

    api_version: int
    version: str  # integration version (the card warns if it was built for another)
    active: bool
    away: bool
    holidays: dict[str, str]  # ISO date -> name, the holidays the decisions use
    next_change: dict[str, Any] | None  # NextChange.as_dict()
    decisions: dict[str, Any]  # entity_id -> RoomDecision.as_dict()
    deviations: dict[str, Any]  # entity_id -> Deviation.as_dict()
    orphaned: list[str]  # rooms whose thermostat is missing
    windows_open: dict[str, str]  # entity_id -> open since (ISO)
    doors_open: dict[str, str]  # entity_id -> open since (ISO); added in 1.0.2
    thermostats_offline: dict[str, str]  # entity_id -> unreachable since (ISO)
    heat: dict[str, Any]  # entity_id -> HeatDemand.as_dict() (demand, heating, ...)
    next_rise: dict[str, Any] | None  # engine.Rise.as_dict()
    # HeatSourceSnapshot.as_dict(); None: no heat source set up. Added in 1.2.0
    heat_source: dict[str, Any] | None
    away_source: str | None  # models.AwaySource: who set away last
    away_since: str | None  # ISO timestamp of the last away change
    away_due: str | None  # presence: away from then on unless someone returns
    backup_last: str | None  # ISO timestamp of the last backup file write
    entities: dict[str, str | None]  # SWITCH_KEYS -> entity_id
    rooms: dict[str, Any]  # entity_id -> RoomPlan.to_dict()
    overrides: dict[str, Any]  # entity_id -> Override.to_dict()
    absences: list[Any]  # Absence.to_dict()
    settings: dict[str, Any]  # Settings.to_dict()
    order: list[str]
    preheat_direction_sensor: (
        str  # effective one (configured, detected or fallback); "" without preheat sensor
    )


class CardStateUpdate(TypedDict):
    """Event of ``heizplan/subscribe`` with the full state."""

    kinds: list[str]  # names of the ChangeKind flags; all of them on the first event
    entity_ids: list[str] | None  # rooms the change is about; None = any or all
    state: CardState


class CardPatchUpdate(TypedDict):
    """Event of a ``partial`` subscription for a pure heat change; added in 1.1."""

    kinds: list[str]  # only kinds of PATCH_KEYS ("heat", "heat_source")
    entity_ids: list[str] | None
    patch: dict[str, Any]  # keys of PATCH_KEYS of CardState; each replaces the card's key


type CardUpdate = CardStateUpdate | CardPatchUpdate


class CardStopped(TypedDict):
    """Last event of ``heizplan/subscribe`` when Heizplan is unloaded."""

    stopped: bool


def _switches(hass: HomeAssistant, coordinator: HeizplanCoordinator) -> dict[str, str | None]:
    registry = er.async_get(hass)
    entry_id = coordinator.entry.entry_id
    return {
        key: registry.async_get_entity_id("switch", DOMAIN, entity_unique_id(entry_id, key))
        for key in SWITCH_KEYS
    }


@callback
def card_state(hass: HomeAssistant, coordinator: HeizplanCoordinator) -> CardState:
    """The state of the card: the runtime snapshot plus the stored data."""
    snapshot = coordinator.snapshot()
    state = snapshot.as_dict(detail=False)
    data = coordinator.data.to_dict()
    names = coordinator.holiday_calendar.holidays
    return cast(
        CardState,
        {
            "api_version": API_VERSION,
            "version": str(async_get_loaded_integration(hass, DOMAIN).version or ""),
            **state,
            "holidays": {d.isoformat(): names.get(d) or HOLIDAY for d in sorted(snapshot.holidays)},
            "entities": _switches(hass, coordinator),
            "rooms": data["rooms"],
            "overrides": data["overrides"],
            "absences": data["absences"],
            "settings": data["settings"],
            "order": data["order"],
            "preheat_direction_sensor": direction_sensor(hass, coordinator.data.settings)
            if coordinator.data.settings.preheat_sensor
            else "",
        },
    )


def kind_names(kind: ChangeKind) -> list[str]:
    """Names of the flags in ``kind`` (``STOPPED`` is never sent as a kind)."""
    return [name for flag, name in _KIND_NAMES.items() if flag & kind]


def _not_loaded(connection: ActiveConnection, msg_id: int) -> None:
    connection.send_error(
        msg_id, ERR_NOT_LOADED, "Heizplan ist nicht eingerichtet oder nicht geladen."
    )


@websocket_command({probatio.Required("type"): WS_STATE})
@callback
def ws_state(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Send the state once."""
    coordinator = loaded_coordinator(hass, required=False)
    if coordinator is None:
        _not_loaded(connection, msg["id"])
        return
    connection.send_result(msg["id"], card_state(hass, coordinator))


class _Subscription:
    """Forwards coalesced coordinator changes to one websocket subscription."""

    def __init__(
        self,
        hass: HomeAssistant,
        connection: ActiveConnection,
        msg_id: int,
        coordinator: HeizplanCoordinator,
        *,
        partial: bool,
    ) -> None:
        self.partial = partial
        self.hass = hass
        self.connection = connection
        self.msg_id = msg_id
        self.coordinator = coordinator
        self.kind = ChangeKind(0)
        self.entity_ids: set[str] | None = set()
        self.scheduled = False
        self.unsubs = [
            coordinator.async_add_room_listener(
                self._on_change, ChangeKind.ALL | ChangeKind.HEAT_SOURCE | ChangeKind.STOPPED
            ),
        ]

    @callback
    def unsubscribe(self) -> None:
        for unsub in self.unsubs:
            unsub()

    @callback
    def send(self, kind: ChangeKind, entity_ids: set[str] | None) -> None:
        kinds = kind_names(kind)
        ids = sorted(entity_ids) if entity_ids is not None else None
        update: CardUpdate
        if self.partial and kind and not kind & ~reduce(or_, PATCH_KEYS, ChangeKind(0)):
            # straight from the watchers: no snapshot, no stored data
            patch = {
                key: _patch_value(self.coordinator, key)
                for patch_kind, keys in PATCH_KEYS.items()
                if kind & patch_kind
                for key in keys
            }
            update = {"kinds": kinds, "entity_ids": ids, "patch": patch}
        else:
            update = {
                "kinds": kinds,
                "entity_ids": ids,
                "state": card_state(self.hass, self.coordinator),
            }
        self.connection.send_message(event_message(self.msg_id, update))

    @callback
    def _on_change(self, kind: ChangeKind, entity_ids: frozenset[str] | None) -> None:
        if kind & ChangeKind.STOPPED:
            # Unloaded (e.g. a reload after changing the options): end the
            # subscription; the card subscribes again after a moment.
            self.unsubscribe()
            self.connection.subscriptions.pop(self.msg_id, None)
            stopped: CardStopped = {"stopped": True}
            self.connection.send_message(event_message(self.msg_id, stopped))
            return
        self.kind |= kind
        if self.entity_ids is not None:
            self.entity_ids = None if entity_ids is None else self.entity_ids | entity_ids
        if not self.scheduled:
            self.scheduled = True
            self.hass.loop.call_soon(self._flush)

    @callback
    def _flush(self) -> None:
        self.scheduled = False
        if self.msg_id not in self.connection.subscriptions:
            return  # unsubscribed or stopped in the meantime
        kind, entity_ids = self.kind, self.entity_ids
        self.kind, self.entity_ids = ChangeKind(0), set()
        self.send(kind, entity_ids)


@websocket_command(
    {
        probatio.Required("type"): WS_SUBSCRIBE,
        probatio.Optional("partial", default=False): bool,
    }
)
@callback
def ws_subscribe(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Send the state now and after every change."""
    coordinator = loaded_coordinator(hass, required=False)
    if coordinator is None:
        _not_loaded(connection, msg["id"])
        return
    subscription = _Subscription(hass, connection, msg["id"], coordinator, partial=msg["partial"])
    connection.subscriptions[msg["id"]] = subscription.unsubscribe
    connection.send_result(msg["id"])
    subscription.send(ChangeKind.ALL, None)


_BOILER_VALUE = probatio.Any(int, float, str)


@websocket_command(
    {
        probatio.Required("type"): WS_SET_BOILER_PARAMETER,
        probatio.Required("parameter"): probatio.In(list(BOILER_PARAMS)),
        probatio.Required("value"): _BOILER_VALUE,
        probatio.Required("expected"): _BOILER_VALUE,  # the value the user saw
    }
)
@require_admin
@async_response
async def ws_set_boiler_parameter(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a setting of the boiler; answers once it was read back."""
    if connection.user.system_generated:  # an app, not a person
        connection.send_error(msg["id"], ERR_UNAUTHORIZED, "Unauthorized")
        return
    try:
        source = loaded_coordinator(hass).heat_source
        if source is None:
            raise service_error("no_heat_source")
        await source.boiler_params.async_set(msg["parameter"], msg["value"], msg["expected"])
    except ServiceValidationError as err:
        connection.send_error(
            msg["id"],
            ERR_SERVICE_VALIDATION_ERROR,
            str(err),
            translation_domain=err.translation_domain,
            translation_key=err.translation_key,
            translation_placeholders=err.translation_placeholders,
        )
        return
    connection.send_result(msg["id"])


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    """Register the commands (once, in ``async_setup``)."""
    async_register_command(hass, ws_state)
    async_register_command(hass, ws_subscribe)
    async_register_command(hass, ws_set_boiler_parameter)
