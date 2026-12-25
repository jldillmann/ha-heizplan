"""Changing settings of the boiler itself (d.00, d.01, d.02, d.18) by hand.

They are stored in the boiler and stay when Heizplan is gone. So nothing changes them on
its own: the only way is :meth:`BoilerParams.async_set`, called by the websocket command
``heizplan/set_boiler_parameter`` for an administrator at the card. There is no action and
no writable entity on purpose, or automations, scripts, scenes and voice assistants could
write. It writes one value once and reads it back.
"""

from __future__ import annotations

import asyncio
from collections.abc import Mapping
from dataclasses import dataclass
from types import MappingProxyType
from typing import TYPE_CHECKING, Any, Final

from ..runtime import service_error

if TYPE_CHECKING:
    from collections.abc import Callable

    from .reader import BoilerReader

SETTLE: Final = 2.0  # s before each reading back: late messages arrive meanwhile
ANSWER: Final = 10.0  # s to wait for a value asked for
READ_AGAIN: Final = 3


@dataclass(frozen=True, slots=True)
class BoilerParam:
    """What may be written: whole numbers within bounds, or one of the options."""

    name: str  # as in the card
    unit: str = ""
    minimum: int = 0
    maximum: int = 0
    options: Mapping[str, str] = MappingProxyType({})  # value -> name
    lower_only: bool = False  # never above the value the boiler had

    def text(self, value: Any) -> str:
        """A value for people."""
        text = f"{value:g}" if isinstance(value, float) else str(value)
        return self.options.get(text, text) if self.options else f"{text} {self.unit}"


# keys as read by the adapter
BOILER_PARAMS: Final[dict[str, BoilerParam]] = {
    "postrun": BoilerParam("Pumpennachlauf (d.01)", "min", 2, 60),
    "block_time": BoilerParam("Sperrzeit (d.02)", "min", 2, 60),
    # how much the boiler can do is not known: only down, and back up again
    "partload_kw": BoilerParam("Teillast (d.00)", "kW", 4, 100, lower_only=True),
    "pump_mode": BoilerParam(
        "Betriebsart der Pumpe (d.18)",
        options=MappingProxyType(
            {"post_run": "Nachlauf", "permanent": "Dauerlauf", "winter": "Winterbetrieb"}
        ),
    ),
}


class BoilerParams:
    """The settings of the boiler that can be changed (see module docstring)."""

    def __init__(
        self,
        reader: BoilerReader,
        originals: Mapping[str, Any],
        on_originals: Callable[[], None],
        on_written: Callable[[str, Any, Any], None],
    ) -> None:
        """``originals``: values from before the first change, ``on_originals()`` when they
        change (to be stored at once); ``on_written(key, before, value)`` after a write,
        with the value read back (None: not known)."""
        self._reader = reader
        self.originals = dict(originals)
        self._on_originals = on_originals
        self._on_written = on_written
        self._lock = asyncio.Lock()

    def _limits(self, key: str, value: Any) -> tuple[int, int]:
        spec = BOILER_PARAMS[key]
        if not spec.lower_only:
            return spec.minimum, spec.maximum
        top = int(self.originals.get(key, value))
        return min(spec.minimum, top), top

    def as_list(self) -> list[dict[str, Any]]:
        """The settings read from this boiler, with what may be written."""
        found = []
        for key, spec in BOILER_PARAMS.items():
            value = self._reader.value(key)
            if value is None or (spec.options and value not in spec.options):
                continue  # not read, or a boiler with other options
            low, high = (0, 0) if spec.options else self._limits(key, value)
            found.append(
                {
                    "key": key,
                    "value": value,
                    "original": self.originals.get(key),
                    "unit": spec.unit,
                    "minimum": low,
                    "maximum": high,
                    "options": list(spec.options),
                }
            )
        return found

    def _checked(self, key: str, before: Any, value: Any) -> int | str:
        """The value to write; raises when it is not allowed."""
        spec = BOILER_PARAMS[key]
        if spec.options:
            if before not in spec.options:
                raise service_error("boiler_param_unknown")
            if value not in spec.options:
                raise service_error(
                    "boiler_param_invalid", allowed=", ".join(spec.options.values())
                )
            return str(value)
        low, high = self._limits(key, before)
        # back to what the boiler had is always allowed
        if value == self.originals.get(key):
            return int(value)
        try:
            number = float(value)
        except TypeError, ValueError:
            number = -1
        if not low <= number <= high or number != int(number):
            raise service_error("boiler_param_invalid", allowed=f"{low}-{high} {spec.unit}")
        return int(number)

    async def async_set(self, key: str, value: Any, expected: Any) -> None:
        """Write one setting and read it back. ``expected``: the value the user saw."""
        if self._lock.locked():
            raise service_error("boiler_param_busy")
        async with self._lock:
            if not self._reader.connected():
                raise service_error("heat_source_not_read")
            before = await self._read(key)
            if before is None:
                raise service_error("boiler_param_unknown")
            if not _same(expected, before):
                raise service_error("boiler_param_changed", value=BOILER_PARAMS[key].text(before))
            wanted = self._checked(key, before, value)
            if _same(wanted, before):
                return
            await self._write(key, before, wanted)

    async def _write(self, key: str, before: Any, wanted: int | str) -> None:
        # remembered before anything is sent, and kept whatever the answers say: the way back
        # must be known (an original like the current value is not shown)
        first = key not in self.originals
        if first:
            self.originals[key] = before
            self._on_originals()
        now: Any = None
        try:
            if not await self._reader.async_write_param(key, str(wanted)):
                now = before
                if first:
                    del self.originals[key]
                    self._on_originals()
                raise service_error("boiler_param_not_sent")
            now = await self._read_back(key)
        finally:  # also when cancelled
            if now is None or not _same(now, before):
                self._on_written(key, before, now)
        if now is None:
            raise service_error("boiler_param_unclear")
        if _same(now, before):
            raise service_error("boiler_param_refused", value=BOILER_PARAMS[key].text(now))
        if not _same(now, wanted):
            raise service_error("boiler_param_other", value=BOILER_PARAMS[key].text(now))

    async def _read_back(self, key: str) -> Any:
        """The value after a write, once two answers agree: the first may be ebusd repeating
        what it wrote, or a value read before the write (None: no clear answer)."""
        await asyncio.sleep(SETTLE)
        last = await self._read(key)
        for _ in range(READ_AGAIN):
            await asyncio.sleep(SETTLE)
            now = await self._read(key)
            if now is not None and last is not None and _same(now, last):
                return now
            last = now
        return None

    async def _read(self, key: str) -> Any:
        """The value the boiler has now (None: no answer)."""
        return await self._reader.async_read_now(key, ANSWER)


def _same(one: Any, other: Any) -> bool:
    try:
        return float(one) == float(other)
    except TypeError, ValueError:
        return str(one) == str(other)
