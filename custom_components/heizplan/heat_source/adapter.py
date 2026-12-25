"""Interface between the heat source component and the way a boiler is reached.

An adapter is the only place that knows topics, message names or entity ids of a heat
source. :mod:`.reader` drives it: subscribes, polls with the adapter's intervals and
treats values older than the adapter's ``live`` ages as unknown. New ways to reach a
heat source (a vendor integration, a heat pump) add an entry to :data:`ADAPTERS`.
"""

from __future__ import annotations

from collections.abc import Callable, Mapping
from datetime import timedelta
from typing import Any, Protocol

from homeassistant.core import CALLBACK_TYPE, HomeAssistant

from .ebusd import EbusdAdapter, ValueCallback


class HeatSourceAdapter(Protocol):
    """Reads and writes one heat source."""

    @property
    def poll(self) -> Mapping[timedelta, tuple[str, ...]]:
        """What to ask for how often."""

    @property
    def at_start(self) -> tuple[str, ...]:
        """What to ask for right when the burner starts (values that mean nothing before)."""

    @property
    def energy(self) -> tuple[str, ...]:
        """What to ask for to bring the energy counters up to date (empty: it has none)."""

    @property
    def energy_keys(self) -> frozenset[str]:
        """The values that are energy counters (their sum rises with the energy burnt)."""

    @property
    def live(self) -> Mapping[str, timedelta]:
        """Live values and how long they hold (others: parameters and counters)."""

    @property
    def device_hint(self) -> tuple[str, str] | None:
        """(platform, text contained in its entity ids) of the device of the heat source in
        Home Assistant, if one exists (e.g. ebusd's MQTT discovery); shown as "via"."""

    async def async_subscribe(self) -> CALLBACK_TYPE | None:
        """Start receiving values; None while the transport (MQTT) is not available."""

    async def async_request(self, messages: tuple[str, ...]) -> None:
        """Ask for these values now (they arrive through the value callback)."""

    def message_of(self, key: str) -> str:
        """The message that carries this value (to ask for it)."""

    async def async_write_param(self, key: str, value: str) -> bool:
        """Write a setting of the heat source itself; True when handed over."""

    async def async_write(self, flow: float, blocked: bool) -> bool:
        """Give the heat source a flow setpoint or block heating; True when handed over
        (whether it reached the heat source shows by the echo, ``setmode`` values)."""


type AdapterFactory = Callable[[HomeAssistant, Mapping[str, Any], ValueCallback], HeatSourceAdapter]

ADAPTERS: dict[str, AdapterFactory] = {"ebusd": EbusdAdapter}


def create_adapter(
    hass: HomeAssistant, data: Mapping[str, Any], on_value: ValueCallback
) -> HeatSourceAdapter:
    """The adapter the subentry is set up with (ebusd if unknown)."""
    factory = ADAPTERS.get(str(data.get("adapter", "ebusd")), EbusdAdapter)
    return factory(hass, data, on_value)
