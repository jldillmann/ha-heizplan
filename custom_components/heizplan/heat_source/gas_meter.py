"""Gas consumption of the boiler: feeds :mod:`.gas` with the counters read, stores it and
takes readings of the gas meter. Belongs to :class:`.control.HeatSourceControl`."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import datetime, timedelta
import logging
from typing import TYPE_CHECKING, Any, Final

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from ..runtime import service_error
from ..store import GasStore
from .gas import GasState, Reading

if TYPE_CHECKING:
    from ..runtime import ComponentBase
    from .reader import BoilerReader

_LOGGER = logging.getLogger(__name__)

SAVE_DELAY: Final = 300  # s; what is lost is counted again from the boiler's counters
FRESH_WAIT: Final = 5  # s to wait for the counters when a reading is entered
FRESH: Final = timedelta(minutes=6)  # one poll interval: near enough to a reading
NOW_WITHIN: Final = timedelta(minutes=1)  # a reading this recent is one of now
CURRENT: Final = timedelta(hours=1)  # older counters say nothing about now


class GasMeter:
    """Counts the gas burnt (see module docstring)."""

    def __init__(
        self, owner: ComponentBase, reader: BoilerReader, on_change: Callable[[], None]
    ) -> None:
        self._owner = owner
        self._reader = reader
        self._on_change = on_change
        self._store = GasStore(owner.hass)
        self._unsaved = False
        self._stopped = False
        self._keep_file = False  # written by a newer Heizplan: count, but never save
        self._waiting: tuple[set[str], asyncio.Event] | None = None
        self.state = GasState()
        reader.on_energy = self._on_energy

    async def async_load(self) -> None:
        """Load what was counted so far. Whatever is wrong with the file, the heating plan
        must run: a damaged one is set aside, one of a newer version left alone."""
        try:
            raw = await self._store.async_load()
        except (HomeAssistantError, NotImplementedError) as err:
            _LOGGER.warning("Heizplan: gas consumption is not saved, cannot read it: %s", err)
            self._keep_file = True
            return
        if raw is None:
            return
        try:
            self.state = GasState.from_dict(raw)
        except (AttributeError, KeyError, TypeError, ValueError) as err:
            damaged = self._store.damaged
            _LOGGER.warning(
                "Heizplan: stored gas consumption is unusable (kept as %s): %s", damaged.key, err
            )
            await damaged.async_save(raw)

    def stop(self) -> None:
        """Save what is still pending (awaited before the entry is set up again)."""
        self._stopped = True
        if self._unsaved:
            self._owner.spawn(self._async_save(), "heizplan gas save")

    @callback
    def _data(self) -> dict[str, Any]:
        self._unsaved = False
        return self.state.to_dict()

    async def _async_save(self) -> None:
        if self._keep_file:
            return
        await self._store.async_save(self._data())

    @property
    def available(self) -> bool:
        """The boiler has the counters and they were read lately."""
        now = dt_util.utcnow()
        return any(now - at <= CURRENT for at in self.state.seen.values())

    @callback
    def _on_energy(self, key: str, value: float, at: datetime) -> None:
        burnt = self.state.count(key, value, at, dt_util.as_local(at).date())
        # not put off by every value: that would never save
        if not self._unsaved and not self._keep_file:
            self._unsaved = True
            self._store.async_delay_save(self._data, SAVE_DELAY)
        if self._waiting is not None:
            missing, event = self._waiting
            missing.discard(key)
            if not missing:
                event.set()
        if burnt:
            self._on_change()

    # ------------------------------------------------------------------
    # readings
    # ------------------------------------------------------------------

    async def _async_refresh(self) -> None:
        """Read the counters now, so that they belong to the reading; raises when they
        are not known well enough."""
        event = asyncio.Event()
        self._waiting = (set(self.state.counters), event)
        self._reader.request_energy()
        try:
            async with asyncio.timeout(FRESH_WAIT):
                await event.wait()
        except TimeoutError:
            pass  # the last values may do
        finally:
            self._waiting = None
        if self._stopped:
            raise service_error("not_loaded")
        now = dt_util.utcnow()
        if any(now - at > FRESH for at in self.state.seen.values()):
            raise service_error("gas_no_counter")

    async def async_add_reading(
        self, value: float, at: datetime | None, counter: float | None
    ) -> None:
        """Enter a reading of the gas meter: of now, of the last days, or older with the
        sum of the boiler's counters at that time."""
        now = dt_util.utcnow()
        at = now if at is None else dt_util.as_utc(at)
        if at > now + NOW_WITHIN:
            raise service_error("gas_reading_future")
        if not self.available:
            raise service_error("gas_no_counter")
        if now - at <= NOW_WITHIN and counter is None:
            await self._async_refresh()
            units: float | None = self.state.units
        elif counter is not None:
            units = self.state.units - (sum(self.state.counters.values()) - counter)
        else:
            units = self.state.units_at(at)
        if units is None:
            raise service_error("gas_reading_too_old")
        reading = Reading(at.replace(microsecond=0), value, units)
        if not self.state.fits(reading):
            raise service_error("gas_reading_order")
        self.state.add(reading)
        await self._async_changed()

    async def async_remove_reading(self, at: datetime) -> None:
        if not self.state.remove(dt_util.as_utc(at)):
            raise service_error("gas_reading_not_found")
        await self._async_changed()

    async def async_set_energy(self, energy: float) -> None:
        """kWh per m³ of the gas bill."""
        self.state.energy = energy
        await self._async_changed()

    async def _async_changed(self) -> None:
        self._on_change()
        await self._async_save()

    # ------------------------------------------------------------------
    # results
    # ------------------------------------------------------------------

    def today(self) -> float | None:
        """m³ burnt today."""
        day = dt_util.now().date()
        return self.state.volume(day, day)

    def total(self) -> float | None:
        """m³ burnt since the first calibration."""
        return self.state.total if self.state.calibration is not None else None

    def total_kwh(self) -> float | None:
        """kWh burnt since the first calibration."""
        return self.state.total_kwh if self.state.calibration is not None else None

    def as_dict(self) -> dict[str, Any]:
        """For the card and the diagnostics."""
        return self.state.summary(
            dt_util.now().date(),
            available=self.available,
            power=self._reader.value("partload_kw"),
        )
