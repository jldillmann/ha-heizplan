"""A small state of the heat source in its own file under ``.storage``.

Whatever is wrong with the file, the heating plan must run: a damaged one is set aside,
one of a newer Heizplan is left alone (then nothing is saved).
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
import logging
from typing import TYPE_CHECKING, Any, Final

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError

from ..store import HeatSourceStore

if TYPE_CHECKING:
    from ..runtime import ComponentBase

_LOGGER = logging.getLogger(__name__)

# s until a change is saved at the latest: the files are written as a whole, and a crash
# loses little (the gas is counted again from the boiler's counters)
SAVE_DELAY: Final = 1800.0


class StateFile[T]:
    """Loads and saves one state (see module docstring)."""

    def __init__(
        self,
        owner: ComponentBase,
        key: str,
        read: Callable[[Mapping[str, Any]], T],
        dump: Callable[[], dict[str, Any]],
    ) -> None:
        """``read``: stored data to state (raises if damaged); ``dump``: what to store."""
        self._owner = owner
        self._store = HeatSourceStore(owner.hass, key)
        self._read = read
        self._dump = dump
        self._unsaved = False
        self._leave = False  # written by a newer Heizplan

    async def async_load(self) -> T | None:
        """The stored state, None if there is none (or none to be used)."""
        try:
            raw = await self._store.async_load()
        except (HomeAssistantError, NotImplementedError) as err:
            _LOGGER.warning("Heizplan: %s is not saved, cannot read it: %s", self._store.key, err)
            self._leave = True
            return None
        if raw is None:
            return None
        try:
            return self._read(raw)
        except (AttributeError, KeyError, TypeError, ValueError) as err:
            damaged = self._store.damaged
            _LOGGER.warning(
                "Heizplan: %s is unusable (kept as %s): %s", self._store.key, damaged.key, err
            )
            await damaged.async_save(raw)
            return None

    def changed(self) -> None:
        """Save within the delay (not put off by further changes)."""
        if not self._unsaved and not self._leave:
            self._unsaved = True
            self._store.async_delay_save(self._data, SAVE_DELAY)

    async def async_save(self) -> None:
        """Save now."""
        if not self._leave:
            await self._store.async_save(self._data())

    def stop(self) -> None:
        """Save what is still pending (awaited before the entry is set up again)."""
        if self._unsaved:
            self._owner.spawn(self.async_save(), "heizplan save")

    @callback
    def _data(self) -> dict[str, Any]:
        self._unsaved = False
        return self._dump()
