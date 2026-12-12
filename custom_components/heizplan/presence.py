"""Presence detection: away when nobody is at home, back when someone returns.

Same rules as the package's ``heizplan_anwesenheit``:

* Watches the selected persons (``Settings.persons``; empty = every
  ``person.*`` entity). A person counts as at home only in the state
  ``home``. Without any person nothing happens.
* Nobody at home for ``away_delay_minutes`` -> away on.
* Someone comes home -> away off at once; a running planned absence ends
  when ``absence_ends_on_return`` is set (also if away was already off).
* Only while ``presence_auto`` is on.

Restart and settings changes
    Once Home Assistant runs (and whenever a relevant setting changes) the
    state is reconciled instead of waiting for the next transition: with
    nobody at home the delay runs from the moment the last person left, with
    someone at home an automatic away state ends. A restart of Home Assistant
    resets the persons' last change, so in control mode the last change of
    "anyone at home" is persisted (its own store, :class:`.store.PresenceState`;
    cleared in observe mode, never exported) and used while the persons are still in the
    same state; otherwise (changed while Home Assistant was down, first
    start, settings changed) the persons' last change counts. A manual change of the away
    switch made after that moment is respected. Switching ``presence_auto``
    on applies the presence at once, like the package.

Observe mode
    The settings and the away state come from the decision inputs (the
    package's data). The coordinator only logs what would change (see
    ``HeizplanCoordinator.async_set_away``).
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.const import STATE_HOME
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import (
    TrackStates,
    async_track_state_change_filtered,
)
from homeassistant.util import dt as dt_util

from .const import SAVE_DELAY
from .models import AwaySource, HeizplanData
from .runtime import ChangeKind, ComponentBase
from .settings import Settings
from .store import PresenceState, PresenceStore

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

PERSON_DOMAIN = "person"
PERSON_PREFIX = f"{PERSON_DOMAIN}."


def selected_persons(settings: Settings) -> list[str]:
    """The persons chosen in the settings (empty: all persons)."""
    return [p for p in settings.persons if p.startswith(PERSON_PREFIX)]


def person_states(hass: HomeAssistant, settings: Settings) -> list[State]:
    """States of the watched persons (missing entities are left out)."""
    selected = selected_persons(settings)
    if not selected:
        return hass.states.async_all(PERSON_DOMAIN)
    return [s for e in selected if (s := hass.states.get(e)) is not None]


def anyone_home(states: Sequence[State]) -> bool | None:
    """Whether a person is at home; None without any person (never away)."""
    if not states:
        return None
    return any(s.state == STATE_HOME for s in states)


def manual_since(data: HeizplanData, instant: datetime) -> bool:
    """Whether the away switch was set manually at or after ``instant``.

    Data without a time (older storage) counts as manual before anything.
    """
    if data.away_source is not AwaySource.MANUAL:
        return False
    return data.away_since is None or data.away_since >= instant


@dataclass(frozen=True, slots=True)
class _Config:
    """The settings presence detection depends on."""

    auto: bool
    persons: tuple[str, ...]
    delay: timedelta


class PresenceWatch(ComponentBase):
    """Sets away from the persons' states (follows the settings once Home Assistant runs)."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        super().__init__(coordinator)
        self.away_due: datetime | None = None  # away from then on (delay running)
        self.state = PresenceState()  # anyone at home, since when (stored)
        self._store = PresenceStore(self.hass)
        self._dirty = False
        self._config: _Config | None = None
        self._home: bool | None = None
        self._unsub_states: CALLBACK_TYPE | None = None
        self._delay = self.timer(self._async_on_due)

    async def async_start(self) -> None:
        """Load the stored state; follow the settings once Home Assistant runs."""
        self.state = await self._store.async_load_state()
        await super().async_start()

    def on_stop(self) -> None:
        """Release the person listener and the delay."""
        self._unwatch()
        self._config = None

    # ------------------------------------------------------------------
    # configuration
    # ------------------------------------------------------------------

    def on_started(self) -> None:
        """Follow the settings; watch the persons."""
        self.track(
            self.coordinator.async_add_listener(self._async_on_settings, ChangeKind.SETTINGS)
        )
        self._configure()

    @callback
    def _async_on_settings(self, _kind: ChangeKind) -> None:
        self._configure()

    def _configure(self) -> None:
        """(Re)start watching when a relevant setting changed."""
        settings = self.coordinator.decision_inputs().data.settings
        config = _Config(
            auto=settings.presence_auto,
            persons=tuple(selected_persons(settings)),
            delay=timedelta(minutes=settings.away_delay_minutes),
        )
        if config == self._config:
            return
        first = self._config is None
        just_enabled = self._config is not None and not self._config.auto
        self._unwatch()
        self._config = config
        if not first or not config.auto:
            # the stored change belongs to the previous settings
            self._remember(None, None)
        if not config.auto:
            return
        track = (
            TrackStates(False, set(config.persons), set())
            if config.persons
            else TrackStates(False, set(), {PERSON_DOMAIN})
        )
        self._unsub_states = async_track_state_change_filtered(
            self.hass, track, self._async_on_person
        ).async_remove
        self._reconcile(just_enabled=just_enabled)

    def _unwatch(self) -> None:
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None
        self._cancel_timer()
        self._home = None

    def _reconcile(self, *, just_enabled: bool) -> None:
        """Bring the away state in line with the persons (start, settings).

        Right after ``presence_auto`` was switched on the presence applies at
        once, without delay and regardless of a manual switch (the package's
        ``gerade_an``).
        """
        states = person_states(self.hass, self.coordinator.decision_inputs().data.settings)
        self._home = anyone_home(states)
        if self._home is None:
            return
        data = self.coordinator.decision_inputs().data
        latest = self._stored_change(self._home) or max(s.last_changed for s in states)
        self._remember(self._home, latest)
        if just_enabled:
            nobody_home = not self._home
            if data.away != nobody_home:
                self._request_away(nobody_home)
            return
        if manual_since(data, latest):
            _LOGGER.debug("Heizplan: away was set manually after the last presence change")
            return
        if self._home:
            if data.away:
                self._request_away(False)
        elif not data.away:
            self._arm(latest)

    def _stored_change(self, home: bool) -> datetime | None:
        """The persisted change, if it led to the current state (control mode only)."""
        if not self.coordinator.writer.controls or self.state.home is not home:
            return None
        return self.state.changed_at

    def _remember(self, home: bool | None, since: datetime | None) -> None:
        """Remember whether anyone is at home since when (survives restarts).

        Only in control mode; in observe mode a stored value would go stale,
        so it is cleared.
        """
        if not self.coordinator.writer.controls:
            home, since = None, None
        state = PresenceState(home, since)
        if state == self.state:
            return
        self.state = state
        self._dirty = True
        self._store.async_delay_save(self._data_to_save, SAVE_DELAY)

    def _data_to_save(self) -> dict[str, Any]:
        """What the store writes; the change is no longer pending afterwards."""
        self._dirty = False
        return self.state.to_dict()

    async def async_save(self) -> None:
        """Write a pending change now (on unload)."""
        if self._dirty:
            await self._store.async_save(self._data_to_save())

    # ------------------------------------------------------------------
    # transitions and the delay
    # ------------------------------------------------------------------

    @callback
    def _async_on_person(self, _event: Event[EventStateChangedData]) -> None:
        settings = self.coordinator.decision_inputs().data.settings
        home = anyone_home(person_states(self.hass, settings))
        previous, self._home = self._home, home
        if home == previous:
            return
        self._cancel_timer()
        now = dt_util.utcnow()
        self._remember(home, now if home is not None else None)
        if home:
            self.coordinator.history.add(None, "presence_home")
            self.coordinator.entry.async_create_task(
                self.hass, self._async_on_return(), "heizplan_presence_home"
            )
        elif home is False:
            self._arm(now)

    async def _async_on_return(self) -> None:
        coordinator = self.coordinator
        if coordinator.decision_inputs().data.settings.absence_ends_on_return:
            await coordinator.absences.async_end(source=AwaySource.PRESENCE)
        if coordinator.decision_inputs().data.away:
            await coordinator.async_set_away(False, AwaySource.PRESENCE)

    def _arm(self, nobody_since: datetime) -> None:
        """Away once nobody has been at home for the delay (only while watching)."""
        if self._config is None:  # pragma: no cover - only called while watching
            return
        self._cancel_timer()
        self.away_due = nobody_since + self._config.delay
        self.coordinator.history.add(None, "presence_nobody", due=self.away_due.isoformat())
        now = dt_util.utcnow()
        if self.away_due <= now:  # delay already over (start, reload)
            self._async_on_due(now)
            return
        self._delay.at(self.away_due)

    def _cancel_timer(self) -> None:
        self._delay.cancel()
        self.away_due = None

    @callback
    def _async_on_due(self, _now: datetime) -> None:
        self.away_due = None
        if self._home is False and not self.coordinator.decision_inputs().data.away:
            self._request_away(True)

    def _request_away(self, away: bool) -> None:
        self.coordinator.entry.async_create_task(
            self.hass,
            self.coordinator.async_set_away(away, AwaySource.PRESENCE),
            "heizplan_presence_away",
        )
