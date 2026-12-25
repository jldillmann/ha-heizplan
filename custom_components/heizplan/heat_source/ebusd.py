"""ebusd adapter: the only place that knows ebusd's MQTT topics.

ebusd publishes every message it reads or sees on ``<prefix>/<circuit>/<Name>``, as
JSON with ``--mqttjson`` (``{"temp": {"value": 45.5}, ...}``) or as ``value;value;...``.
A message on ``<prefix>/<circuit>/<Name>/get`` makes ebusd read it right away (its own
polling reaches each value only every few minutes). ``<prefix>/<circuit>/SetMode/set``
makes ebusd send ``SetMode`` like a room controller (needs ``--accesslevel=*``: without
it ebusd drops the write without a word); ebusd then publishes it on
``<prefix>/<circuit>/SetMode`` like one it saw on the bus (our echo).
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
import json
import logging
import math
from typing import Any, Final

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

_LOGGER = logging.getLogger(__name__)


BURNER: Final = 10  # s; short runs last only 20-30 s
FAST: Final = 60
MEDIUM: Final = 300
SLOW: Final = 3600
STALE_INTERVALS: Final = 3  # a value older than this many poll intervals is unknown


@dataclass(frozen=True, slots=True)
class Field:
    """Where a value is in a message (field name in JSON, position in plain text) and how
    often Heizplan asks for it (seconds)."""

    message: str
    name: str
    poll: int
    index: int = 0
    kind: str = "number"  # number, onoff, text, pumpstate, error


# key -> field; the keys are what the rest of Heizplan uses
FIELDS: Final[dict[str, Field]] = {
    "flow": Field("FlowTemp", "temp", FAST),
    "return": Field("ReturnTemp", "temp", FAST),
    # Status01 (flow, return, outdoor, dhw, storage, pumpstate): its last field is
    # "on" ("hwc" for hot water) exactly while the burner burns (checked against Flame
    # and the flow on a BAI00); read every 10 s it catches runs between two Flame reads
    "burner": Field("Status01", "pumpstate", BURNER, index=5, kind="pumpstate"),
    "flame": Field("Flame", "onoff", FAST, kind="onoff"),  # fallback without Status01
    "state_number": Field("Statenumber", "0", FAST),
    "pump": Field("WP", "onoff", FAST, kind="onoff"),  # d.10, the internal heating pump
    # 100 % with the burner off; asked for at its start as well (AT_START)
    "modulation": Field("ModulationDesired", "0", FAST),
    "pressure": Field("WaterPressure", "press", MEDIUM),
    "error": Field("Currenterror", "error", MEDIUM, kind="error"),  # F.xx, empty: none
    "flow_desired": Field("FlowTempDesired", "temp", MEDIUM),
    "external_min": Field("ExtFlowTempDesiredMin", "temp", MEDIUM),
    # energy per power stage (%-seconds), heating and hot water; see .gas
    "energy_hc1": Field("PrEnergySumHc1", "0", MEDIUM),
    "energy_hc2": Field("PrEnergySumHc2", "0", MEDIUM),
    "energy_hc3": Field("PrEnergySumHc3", "0", MEDIUM),
    "energy_hwc1": Field("PrEnergySumHwc1", "0", MEDIUM),
    "energy_hwc2": Field("PrEnergySumHwc2", "0", MEDIUM),
    "energy_hwc3": Field("PrEnergySumHwc3", "0", MEDIUM),
    "partload_kw": Field("PartloadHcKW", "power", SLOW),
    "block_time": Field("BlockTimeHcMax", "minutes", SLOW),
    "flowset_max": Field("FlowsetHcMax", "temp", SLOW),
    "pump_mode": Field("HcPumpMode", "0", SLOW, kind="text"),
    "postrun": Field("WPPostrunTime", "minutes", SLOW),
    "starts_hundreds": Field("HcStarts", "cnt", SLOW),
    "starts_rest": Field("HcUnderHundredStarts", "cnt", SLOW),
    "burner_hours": Field("HcHours", "hours", SLOW),
    "limiter": Field("DeactivationsTemplimiter", "0", SLOW),  # d.60
}
# messages read on our own, by interval
POLL: Final[dict[timedelta, tuple[str, ...]]] = {
    timedelta(seconds=seconds): tuple(f.message for f in FIELDS.values() if f.poll == seconds)
    for seconds in (BURNER, FAST, MEDIUM, SLOW)
}
AT_START: Final = (FIELDS["modulation"].message,)
ENERGY_KEYS: Final = frozenset(key for key in FIELDS if key.startswith("energy_"))
ENERGY: Final = tuple(FIELDS[key].message for key in sorted(ENERGY_KEYS))
# live values (not device parameters and counters, read hourly) and how long they hold
LIVE: Final[dict[str, timedelta]] = {
    key: timedelta(seconds=f.poll * STALE_INTERVALS) for key, f in FIELDS.items() if f.poll < SLOW
}
# the first field of Status01 is the flow (in half degrees): fresh enough to follow the water
FLOW_NOW: Final = "flow_now"
LIVE[FLOW_NOW] = timedelta(seconds=BURNER * STALE_INTERVALS)
SETMODE: Final = "SetMode"  # sent by a controller on the bus (VRT 350)
_BY_MESSAGE: Final = {f.message: (key, f) for key, f in FIELDS.items()}

# Status01's pumpstate, as name or number: "on" burns for heating, "hwc" for hot water
PUMPSTATES: Final = ("off", "on", "overrun", "hwc")

type ValueCallback = Callable[[str, Any, datetime], None]


def _field(payload: str, name: str, index: int) -> Any:
    """Raw value of one field of a payload (JSON object or ``a;b;c``)."""
    try:
        data = json.loads(payload)
    except ValueError:
        data = None
    if isinstance(data, dict):
        lowered = {str(k).lower(): v for k, v in data.items()}
        entry = lowered.get(name.lower())
        if entry is None:
            entries = [v for v in data.values() if isinstance(v, dict)]
            entry = entries[index] if index < len(entries) else None
        return entry.get("value") if isinstance(entry, dict) else entry
    if isinstance(data, (int, float)) and not isinstance(data, bool):
        return data if index == 0 else None
    parts = payload.split(";")
    return parts[index].strip() if index < len(parts) else None


def convert(raw: Any, kind: str) -> Any:
    """A raw value as number, bool or text (None if unusable)."""
    if kind == "error" and raw in (None, "", "-"):
        return 0.0  # the message came, without an error
    if raw is None or raw in ("", "-"):
        return None
    if kind == "onoff":
        text = str(raw).lower()
        return (
            True
            if text in ("on", "1", "true")
            else False
            if text in ("off", "0", "false")
            else None
        )
    if kind == "pumpstate":
        text = str(raw).lower()
        return (
            PUMPSTATES[int(text)]
            if text in ("0", "1", "2", "3")
            else (text if text in PUMPSTATES else None)
        )
    if kind == "text":
        return str(raw)
    try:
        value = float(str(raw))
    except ValueError:
        return None
    return value if math.isfinite(value) else None


def parse(message: str, payload: str) -> dict[str, Any]:
    """Values of one message: ``{key: value}`` (empty if not ours or unusable)."""
    if message == SETMODE:
        flow = convert(_field(payload, "flowtempdesired", 1), "number")
        blocked = convert(_field(payload, "disablehc", 4), "onoff")
        if flow is None and blocked is None:
            return {}
        return {"setmode": (flow, bool(blocked))}
    found = _BY_MESSAGE.get(message)
    if found is None:
        return {}
    key, spec = found
    value = convert(_field(payload, spec.name, spec.index), spec.kind)
    if value is None:
        return {}
    if key == "pressure" and _field(payload, "sensor", 1) in ("circuit", "cutoff"):
        return {}  # the sensor is broken
    if key == "burner":
        flow = convert(_field(payload, "temp1", 0), "number")
        return {key: value} if flow is None else {FLOW_NOW: flow, key: value}
    return {key: value}


class EbusdAdapter:
    """Reads and writes the boiler through ebusd's MQTT topics.

    Implements :class:`.adapter.HeatSourceAdapter`.
    """

    poll = POLL
    at_start = AT_START
    energy = ENERGY
    energy_keys = ENERGY_KEYS
    live = LIVE

    def __init__(self, hass: HomeAssistant, data: Mapping[str, Any], on_value: ValueCallback):
        self.hass = hass
        prefix = str(data.get("mqtt_prefix", "ebusd")).strip("/ ")
        circuit = str(data.get("circuit", "bai")).strip("/ ")
        self.base = f"{prefix}/{circuit}"
        # ebusd's MQTT discovery names its entities like sensor.<name>_ebusd_bai_flowtemp_temp
        self.device_hint: tuple[str, str] | None = ("mqtt", f"ebusd_{circuit.lower()}_")
        self._on_value = on_value
        self._publish_failed = False

    async def async_subscribe(self) -> CALLBACK_TYPE | None:
        """Subscribe to the circuit's messages; None if MQTT is not available."""
        if "mqtt" not in self.hass.config.components:
            return None
        from homeassistant.components import mqtt  # noqa: PLC0415 - optional dependency

        # shielded: the wait shares one future with every integration waiting for MQTT;
        # cancelling our start (stop, mode off) must not cancel it for them
        if not await asyncio.shield(mqtt.async_wait_for_mqtt_client(self.hass)):
            return None

        @callback
        def received(msg: mqtt.ReceiveMessage) -> None:
            if msg.retain:  # a stored old value says nothing about the boiler now
                return
            payload = msg.payload if isinstance(msg.payload, str) else msg.payload.decode()
            name = msg.topic.rsplit("/", 1)[-1]
            now = dt_util.utcnow()
            for key, value in parse(name, payload).items():
                self._on_value(key, value, now)

        return await mqtt.async_subscribe(self.hass, f"{self.base}/+", received)

    async def async_write(self, flow: float, blocked: bool) -> bool:
        """Send ``SetMode`` in the format of the VRT 350 (heating only: hot water fields
        as the VRT sends them); never retained."""
        return await self._async_set(
            SETMODE, f"auto;{flow:.1f};60;-;{1 if blocked else 0};0;1;0;0;0"
        )

    def message_of(self, key: str) -> str:
        """The ebusd message of a value."""
        return FIELDS[key].message

    async def async_write_param(self, key: str, value: str) -> bool:
        """Write a parameter of the boiler (needs ``--accesslevel=*`` like SetMode)."""
        return await self._async_set(FIELDS[key].message, value)

    async def _async_set(self, message: str, text: str) -> bool:
        from homeassistant.components import mqtt  # noqa: PLC0415 - optional dependency

        try:
            await mqtt.async_publish(
                self.hass, f"{self.base}/{message}/set", text, qos=0, retain=False
            )
        except HomeAssistantError as err:
            if not self._publish_failed:
                _LOGGER.warning("Heizplan: cannot send %s to ebusd: %s", message, err)
            self._publish_failed = True
            return False
        self._publish_failed = False
        return True

    async def async_request(self, messages: tuple[str, ...]) -> None:
        """Ask ebusd to read these messages now (answers arrive as normal messages)."""
        from homeassistant.components import mqtt  # noqa: PLC0415 - optional dependency

        try:
            for message in messages:
                await mqtt.async_publish(
                    self.hass, f"{self.base}/{message}/get", "", qos=0, retain=False
                )
        except HomeAssistantError as err:
            if not self._publish_failed:  # once per outage; missing values show anyway
                _LOGGER.warning("Heizplan: cannot ask ebusd for values: %s", err)
            self._publish_failed = True
        else:
            self._publish_failed = False
