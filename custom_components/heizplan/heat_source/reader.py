"""Reading the boiler: values, connection, burner runs and the short history.

:class:`BoilerReader` belongs to :class:`.control.HeatSourceControl` and uses its timers
and tasks (``ComponentBase``). :meth:`BoilerReader.start` runs one start task: it
subscribes through the adapter, retrying with growing waits while the transport (MQTT)
is missing, then polls with the adapter's intervals. :meth:`BoilerReader.stop` cancels
that task and every subscription and forgets all values, so a stop while the start
still waits leaves nothing behind.
"""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Callable
from dataclasses import replace
from datetime import datetime, timedelta
from functools import partial
from typing import TYPE_CHECKING, Any, Final

from homeassistant.core import CALLBACK_TYPE, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

from . import logic
from .adapter import create_adapter
from .logic import BoilerValues, BurnerRun, Sample, SetModeSeen

if TYPE_CHECKING:
    from collections.abc import Mapping

    from ..runtime import ComponentBase

CONNECTION_TIMEOUT: Final = timedelta(minutes=3)
SAMPLE_INTERVAL: Final = timedelta(minutes=2)
HISTORY_SAMPLES: Final = 120  # 4 hours
RUNS_KEPT: Final = 500
SETMODE_MAX_AGE: Final = timedelta(minutes=2)  # a controller sends it every ~10 s
COUNT_WINDOW: Final = timedelta(hours=24)  # the start counter comparison begins anew
# the modulation jumps to 100 % seconds before the burner is reported off: the message that
# confirms a value must be this much younger
MODULATION_AGE: Final = timedelta(seconds=8)
RETRY_DELAYS: Final = (10, 30, 60, 300)  # s between attempts while MQTT is missing


class BoilerReader:
    """Values of the boiler as read through the adapter (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        data: Mapping[str, Any],
        on_change: Callable[[bool, bool], None],
        on_missing: Callable[[bool], None],
    ) -> None:
        """``on_change(at_once, limit_changed)`` after new values or a new history point
        (at once: tell now, e.g. after a gap, else may be delayed); ``on_missing(bool)``
        when the transport goes missing or comes back."""
        self._owner = owner
        self._adapter = create_adapter(owner.hass, data, self._on_value)
        self._on_change = on_change
        self._on_missing = on_missing
        self._values: dict[str, tuple[Any, datetime]] = {}
        # a modulation read while the burner burnt, until the next message says it still does
        self._modulation: tuple[Any, datetime] | None = None
        self._last_message: datetime | None = None
        self._foreign: SetModeSeen | None = None
        self._runs: deque[BurnerRun] = deque(maxlen=RUNS_KEPT)
        self.history: deque[Sample] = deque(maxlen=HISTORY_SAMPLES)
        self._observed_since: datetime | None = None
        # the boiler's heating start counter at the start of the comparison window,
        # heating runs seen since, and the starts it counted that were not seen
        self._count_since: tuple[int, datetime] | None = None
        self._heating_seen = 0
        self._missed: int | None = None
        # told for every message of the heat source, after its value is stored
        self.on_message: Callable[[], None] | None = None
        # asked first for every SetMode on the bus: True when it is our own echo
        self.own_setmode: Callable[[float | None, bool], bool] | None = None
        # told for every energy counter read
        self.on_energy: Callable[[str, float, datetime], None] | None = None
        # told when a run begins (without an end) and when it ends
        self.on_run: Callable[[BurnerRun], None] | None = None
        # told for every modulation read during a run
        self.on_modulation: Callable[[float, datetime], None] | None = None
        # told every two minutes while values arrive
        self.on_tick: Callable[[datetime], None] | None = None
        # who waits for the next value of a key
        self._waiting: dict[str, asyncio.Future[Any]] = {}
        self._unsubs: list[CALLBACK_TYPE] = []
        self._task: asyncio.Task[None] | None = None

    @property
    def reading(self) -> bool:
        """Subscribed and polling."""
        return bool(self._unsubs)

    # ------------------------------------------------------------------
    # lifecycle
    # ------------------------------------------------------------------

    def start(self) -> None:
        """Start reading (once; a start that is already on its way is kept)."""
        if self._unsubs or (self._task is not None and not self._task.done()):
            return
        self._task = self._owner.spawn(self._async_start(), "heizplan heat source", background=True)

    async def _async_start(self) -> None:
        attempt = 0
        while (unsub := await self._subscribe()) is None:
            self._on_missing(True)
            await asyncio.sleep(RETRY_DELAYS[min(attempt, len(RETRY_DELAYS) - 1)])
            attempt += 1
        self._on_missing(False)
        hass = self._owner.hass
        self._unsubs.append(unsub)
        self._observed_since = dt_util.utcnow()
        for interval, messages in self._adapter.poll.items():
            self._unsubs.append(
                async_track_time_interval(
                    hass,
                    partial(self._poll, messages),
                    interval,
                    name=f"heizplan heat source poll {interval}",
                )
            )
        self._unsubs.append(
            async_track_time_interval(
                hass, self._take_sample, SAMPLE_INTERVAL, name="heizplan heat source sample"
            )
        )
        for messages in self._adapter.poll.values():
            self._request(messages)

    async def _subscribe(self) -> CALLBACK_TYPE | None:
        """Subscribe through the adapter; a failure counts like a missing transport."""
        try:
            return await self._adapter.async_subscribe()
        except HomeAssistantError:
            return None

    @callback
    def _poll(self, messages: tuple[str, ...], _now: datetime) -> None:
        self._request(messages)

    def _request(self, messages: tuple[str, ...]) -> None:
        self._owner.spawn(
            self._adapter.async_request(messages), "heizplan heat source request", background=True
        )

    def request_energy(self) -> None:
        """Ask for the energy counters now."""
        self._request(self._adapter.energy)

    def stop(self) -> None:
        """Stop reading at once (also a start that still waits) and forget all values."""
        if self._task is not None and not self._task.done():
            self._task.cancel()
        self._task = None
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        self._values.clear()
        self._modulation = None
        self._last_message = None
        self._foreign = None
        self._runs.clear()
        self.history.clear()
        self._observed_since = None
        self._count_since = None
        self._heating_seen = 0
        self._missed = None

    # ------------------------------------------------------------------
    # values
    # ------------------------------------------------------------------

    @callback
    def _on_value(self, key: str, value: Any, at: datetime) -> None:
        if not self._unsubs:
            return
        at_once = not self.connected(at)  # after a gap
        self._last_message = at
        limit_changed = False
        if key == "setmode":
            flow, blocked = value
            self._seen_setmode(flow, blocked, at)
        elif key == "flame" and self.value("burner", at) is not None:
            pass  # Status01 is read every 10 s; Flame counts only while it is missing
        elif key == "modulation":
            self._modulation = (value, at) if self.value("flame", at) else None
        else:
            hot_water = False
            if key == "burner":
                self._values["burner"] = (value, at)
                key, value, hot_water = "flame", value in ("on", "hwc"), value == "hwc"
            if key == "flame" and self._track_flame(bool(value), at) and not hot_water:
                self._heating_seen += 1
            previous = self._values.get(key)
            if key == "flame":
                at_once |= self._confirm_modulation(bool(value), at)
            self._values[key] = (value, at)
            limit_changed = key == "flowset_max" and (previous is None or previous[0] != value)
            # burner and pump at once: a run of 20 s must not vanish in the delayed update
            at_once |= key in ("flame", "pump") and (previous is None or previous[0] != value)
            self._note_counter(key, value, at)
            if (waiting := self._waiting.get(key)) is not None and not waiting.done():
                waiting.set_result(value)
        if self.on_message is not None and key != "setmode":  # an echo proves no reading
            self.on_message()
        self._on_change(at_once, limit_changed)

    def _note_counter(self, key: str, value: Any, at: datetime) -> None:
        if key.startswith("starts_"):
            self._compare_count()
        elif key in self._adapter.energy_keys and self.on_energy is not None:
            self.on_energy(key, value, at)

    def _seen_setmode(self, flow: float | None, blocked: bool, at: datetime) -> None:
        if self.own_setmode is None or not self.own_setmode(flow, blocked):
            self._foreign = SetModeSeen(at, flow, blocked)

    def _confirm_modulation(self, on: bool, at: datetime) -> bool:
        """Take over the modulation read since the last flame message (called before the
        flame is stored); True when it changes.

        With the burner off the boiler reports a meaningless 100 %, and it goes off up to
        one reading before Heizplan knows: only a value between two messages of a burning
        burner counts. At the start of a run it is asked for at once."""
        was_on, read = bool(self.value("flame", at)), self._modulation
        self._modulation = None
        if not (on and was_on):
            self._values.pop("modulation", None)
            if on:
                self._request(self._adapter.at_start)
            return False
        if read is None:
            return False
        if at - read[1] < MODULATION_AGE:
            self._modulation = read  # not yet: the next message decides
            return False
        previous = self._values.get("modulation")
        self._values["modulation"] = read
        if self.on_modulation is not None:
            self.on_modulation(*read)
        return previous is None or previous[0] != read[0]

    def _compare_count(self) -> None:
        """Compare the boiler's heating start counter with the heating runs seen since
        the window began; a new window every 24 hours or after a counter reset."""
        count = self._start_count()
        if count is None:
            return
        since = self._count_since
        if since is None or count[0] < since[0] or count[1] - since[1] > COUNT_WINDOW:
            self._count_since, self._heating_seen = count, 0
            self._missed = None if since is None or count[0] < since[0] else self._missed
            return
        if count[1] > since[1]:
            self._missed = max(0, count[0] - since[0] - self._heating_seen)

    def _track_flame(self, on: bool, at: datetime) -> bool:
        """Count a run only from a seen off->on to a seen on->off (called before storing);
        True when a run starts."""
        previous = self._values.get("flame")
        running = bool(self._runs) and self._runs[-1].end is None
        if previous is None or at - previous[1] > self._adapter.live["flame"]:
            # unknown before: a run open across the gap ended at the latest when last seen,
            # and one burning now has an unknown start
            if running and previous is not None:
                self._end_run(previous[1])
            return False
        if on and not previous[0] and not running:
            self._runs.append(BurnerRun(at))
            if self.on_run is not None:
                self.on_run(self._runs[-1])
            return True
        if not on and running:
            self._end_run(at)
        return False

    def _end_run(self, at: datetime) -> None:
        self._runs[-1] = replace(self._runs[-1], end=at)
        if self.on_run is not None:
            self.on_run(self._runs[-1])

    def value(self, key: str, now: datetime | None = None) -> Any:
        """A value read (None: never read, or a live value that is too old)."""
        found = self._values.get(key)
        if found is None:
            return None
        value, at = found
        max_age = self._adapter.live.get(key)
        now = now or dt_util.utcnow()
        return None if max_age is not None and now - at > max_age else value

    def values(self, now: datetime | None = None) -> BoilerValues:
        """The live values, without stale ones."""
        now = now or dt_util.utcnow()
        state = self.value("state_number", now)
        flame = self.value("flame", now)
        return BoilerValues(
            flow=self.value("flow", now),
            return_=self.value("return", now),
            flame=flame,
            state_number=int(state) if state is not None else None,
            pump=self.value("pump", now),
            # only while the burner burns, see _confirm_modulation
            modulation=self.value("modulation", now) if flame else None,
            pressure=self.value("pressure", now),
            flow_desired=self.value("flow_desired", now),
            external_min=self.value("external_min", now),
            error=self.value("error", now),
        )

    def device(self) -> dict[str, Any]:
        """Device parameters and counters (read hourly, never written)."""
        live = self._adapter.live
        found = {k: v[0] for k, v in self._values.items() if k not in live}
        found.pop("starts_hundreds", None)
        found.pop("starts_rest", None)
        if (count := self._start_count()) is not None:
            found["starts_total"] = count[0]
        return found

    def _start_count(self) -> tuple[int, datetime] | None:
        """The boiler's own start counter and when it was read (both parts)."""
        hundreds, rest = self._values.get("starts_hundreds"), self._values.get("starts_rest")
        if hundreds is None or rest is None:
            return None
        return int(hundreds[0] + rest[0]), max(hundreds[1], rest[1])

    async def async_write(self, flow: float, blocked: bool) -> bool:
        """Hand a setpoint to the adapter (only while reading)."""
        return self.reading and await self._adapter.async_write(flow, blocked)

    async def async_write_param(self, key: str, value: str) -> bool:
        """Hand a setting of the boiler to the adapter (only while reading)."""
        return self.reading and await self._adapter.async_write_param(key, value)

    async def async_read_now(self, key: str, seconds: float) -> Any:
        """Ask for a value and wait for the answer (None: none came)."""
        self._waiting[key] = answer = self._owner.hass.loop.create_future()
        self._request((self._adapter.message_of(key),))
        try:
            async with asyncio.timeout(seconds):
                return await answer
        except TimeoutError:
            return None
        finally:
            del self._waiting[key]

    def device_hint(self) -> tuple[str, str] | None:
        """(platform, text in the entity ids) of the device the adapter reads from."""
        return self._adapter.device_hint

    def connected(self, now: datetime | None = None) -> bool:
        """A message arrived within the last 3 minutes."""
        now = now or dt_util.utcnow()
        return self._last_message is not None and now - self._last_message <= CONNECTION_TIMEOUT

    def foreign(self, now: datetime | None = None) -> SetModeSeen | None:
        """SetMode of another controller, if it was seen recently."""
        now = now or dt_util.utcnow()
        seen = self._foreign
        return seen if seen is not None and now - seen.at <= SETMODE_MAX_AGE else None

    def burning_for(self, now: datetime | None = None) -> float | None:
        """Seconds the current burner run lasts (None: no flame, or its start not seen)."""
        now = now or dt_util.utcnow()
        if not self.value("flame", now) or not self._runs or self._runs[-1].end is not None:
            return None
        return (now - self._runs[-1].start).total_seconds()

    def stats(self, now: datetime | None = None) -> logic.BurnerStats:
        """Burner runs of the last 24 hours (while reading), with the heating starts the
        boiler counted that Heizplan did not see (within the last day)."""
        now = now or dt_util.utcnow()
        stats = logic.burner_stats(self._runs, now, self._observed_since or now)
        return replace(stats, missed=self._missed)

    def runs(self) -> list[BurnerRun]:
        """The burner runs seen, oldest first."""
        return list(self._runs)

    @callback
    def _take_sample(self, now: datetime) -> None:
        values = self.values(now)
        self.history.append(Sample(now, values.flow, values.return_, values.flame))
        if self.on_tick is not None and self.connected(now):
            self.on_tick(now)
        self._on_change(True, False)
