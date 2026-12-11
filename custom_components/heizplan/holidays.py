"""Holidays from a calendar (``Settings.holiday_calendar``).

Like the package's ``heizplan_feiertage`` automation, the holidays are loaded
with ``calendar.get_events`` for local today -8 ... today +62 days. Each
event marks the local date it starts on (the package's behaviour). The
engine needs today -7 ... today +8 (see :mod:`.engine`), so a failed reload
keeps the last holidays valid for days.

Loaded once Home Assistant runs, daily at local midnight, when the setting
changes and when the calendar entity becomes available. The coordinator's
first evaluation waits for the first load (at most
:data:`HOLIDAY_WAIT_SECONDS`), so heating never starts with a weekday plan
on a holiday, and never stalls on a slow calendar either.

A calendar that does not exist is reported as a repair issue. In observe mode
the decisions use the package's holidays (:mod:`.observe`); these are only
the fallback when the package's storage sensor is missing.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from datetime import date, datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_change
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from .const import DOMAIN, ISSUE_HOLIDAY_CALENDAR_MISSING
from .runtime import UNAVAILABLE_STATES, ChangeKind

if TYPE_CHECKING:
    from .coordinator import HeizplanCoordinator

_LOGGER = logging.getLogger(__name__)

CALENDAR_DOMAIN = "calendar"
SERVICE_GET_EVENTS = "get_events"
DAYS_BACK = 8  # like the package: today -8 ...
DAYS_AHEAD = 62  # ... today +62
HOLIDAY_FETCH_TIMEOUT = 30  # seconds for calendar.get_events
HOLIDAY_WAIT_SECONDS = 15  # the first evaluation waits at most this long


def _start_date(value: Any) -> date | None:
    """Local date an event starts on (``start`` is a date or an ISO text)."""
    if isinstance(value, datetime):
        return dt_util.as_local(value).date() if value.tzinfo else value.date()
    if isinstance(value, date):
        return value
    if not isinstance(value, str):
        return None
    try:
        if len(value) == len("2026-12-25"):
            return date.fromisoformat(value)
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return None
    return dt_util.as_local(parsed).date() if parsed.tzinfo else parsed.date()


def parse_events(response: Mapping[str, Any], calendar: str) -> dict[date, str]:
    """Holidays (local date -> summary) from a ``calendar.get_events`` response."""
    result = response.get(calendar)
    events = result.get("events") if isinstance(result, Mapping) else None
    holidays: dict[date, str] = {}
    for event in events if isinstance(events, list) else []:
        if not isinstance(event, Mapping):
            continue
        day = _start_date(event.get("start"))
        if day is not None:
            holidays[day] = str(event.get("summary") or "")
    return holidays


def calendar_issue_id(entity_id: str) -> str:
    """Issue id of the repair for a missing holiday calendar."""
    return f"{ISSUE_HOLIDAY_CALENDAR_MISSING}_{entity_id}"


class HolidayCalendar:
    """Loads and keeps the holidays of the configured calendar."""

    def __init__(self, coordinator: HeizplanCoordinator) -> None:
        self.coordinator = coordinator
        self.hass: HomeAssistant = coordinator.hass
        self.holidays: dict[date, str] = {}  # local date -> name
        self.calendar = ""  # calendar the holidays were loaded from
        self._loaded = asyncio.Event()  # first load done (or nothing to load)
        self._issue: str | None = None
        self._unsubs: list[CALLBACK_TYPE] = []
        self._unsub_state: CALLBACK_TYPE | None = None
        self._started = False

    @property
    def _setting(self) -> str:
        return self.coordinator.data.settings.holiday_calendar

    async def async_start(self) -> None:
        """Load once Home Assistant runs; then daily and on changes."""
        self._unsubs.append(
            async_track_time_change(self.hass, self._async_on_midnight, hour=0, minute=0, second=0)
        )
        self._unsubs.append(
            self.coordinator.async_add_listener(self._async_on_settings, ChangeKind.SETTINGS)
        )
        self._unsubs.append(async_at_started(self.hass, self._async_on_started))

    @callback
    def async_stop(self) -> None:
        """Cancel the listeners (the repair issue stays)."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        self._track(None)
        self._loaded.set()  # never keep an evaluation waiting

    async def async_wait_loaded(self) -> None:
        """Wait for the first load, at most :data:`HOLIDAY_WAIT_SECONDS`."""
        try:
            async with asyncio.timeout(HOLIDAY_WAIT_SECONDS):
                await self._loaded.wait()
        except TimeoutError:
            _LOGGER.warning(
                "Holidays of %s not loaded after %s s; evaluating without them",
                self._setting,
                HOLIDAY_WAIT_SECONDS,
            )

    # ------------------------------------------------------------------
    # triggers
    # ------------------------------------------------------------------

    @callback
    def _async_on_started(self, _hass: HomeAssistant) -> None:
        self._started = True
        self._request_load("start")

    @callback
    def _async_on_midnight(self, _now: datetime) -> None:
        self._request_load("midnight")

    @callback
    def _async_on_settings(self, _kind: ChangeKind) -> None:
        if self._started and self._setting != self.calendar:
            self._request_load("settings")

    @callback
    def _async_on_calendar_state(self, event: Event[EventStateChangedData]) -> None:
        old, new = event.data["old_state"], event.data["new_state"]
        came_up = new is not None and new.state not in UNAVAILABLE_STATES
        if came_up and (old is None or old.state in UNAVAILABLE_STATES):
            self._request_load("calendar_available")

    @callback
    def _request_load(self, reason: str) -> None:
        self.coordinator.entry.async_create_background_task(
            self.hass, self.async_load(reason), f"heizplan_holidays_{reason}"
        )

    def _track(self, calendar: str | None) -> None:
        """Follow the state of ``calendar`` (load when it becomes available)."""
        if self._unsub_state is not None:
            self._unsub_state()
            self._unsub_state = None
        if calendar:
            self._unsub_state = async_track_state_change_event(
                self.hass, calendar, self._async_on_calendar_state
            )

    # ------------------------------------------------------------------
    # loading
    # ------------------------------------------------------------------

    async def async_load(self, reason: str = "update") -> None:
        """(Re)load the holidays; evaluate all rooms if they changed."""
        calendar = self._setting
        try:
            if calendar != self.calendar:
                self._track(calendar or None)
            holidays = await self._async_fetch(calendar)
        finally:
            self._loaded.set()
        if holidays is None:
            return  # keep the last holidays
        self.calendar = calendar
        if holidays == self.holidays:
            return
        self.holidays = holidays
        self.coordinator.history.add(None, "holidays", trigger=reason, count=len(holidays))
        self.coordinator.async_request_evaluate(None, "holidays")

    async def _async_fetch(self, calendar: str) -> dict[date, str] | None:
        """Holidays of ``calendar``; None if they cannot be read now."""
        self._update_issue(calendar)
        if not calendar:
            return {}
        state = self.hass.states.get(calendar)
        if state is None or state.state in UNAVAILABLE_STATES:
            _LOGGER.debug("Holiday calendar %s is not available", calendar)
            return None
        today = dt_util.start_of_local_day()
        try:
            async with asyncio.timeout(HOLIDAY_FETCH_TIMEOUT):
                response = await self.hass.services.async_call(
                    CALENDAR_DOMAIN,
                    SERVICE_GET_EVENTS,
                    {
                        "entity_id": calendar,
                        "start_date_time": (today - timedelta(days=DAYS_BACK)).isoformat(),
                        "end_date_time": (today + timedelta(days=DAYS_AHEAD)).isoformat(),
                    },
                    blocking=True,
                    return_response=True,
                )
        except (HomeAssistantError, TimeoutError) as err:
            _LOGGER.warning("Could not load the holidays from %s: %s", calendar, err)
            return None
        return parse_events(response or {}, calendar)

    def _update_issue(self, calendar: str) -> None:
        """Repair issue while the configured calendar does not exist."""
        missing = bool(calendar) and self.hass.states.get(calendar) is None
        wanted = calendar_issue_id(calendar) if missing else None
        if wanted == self._issue:
            return
        if self._issue is not None:
            ir.async_delete_issue(self.hass, DOMAIN, self._issue)
        self._issue = wanted
        if wanted is not None:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                wanted,
                is_fixable=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key=ISSUE_HOLIDAY_CALENDAR_MISSING,
                translation_placeholders={"entity_id": calendar},
            )
