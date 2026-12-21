"""ebusd adapter: the only place that knows ebusd's MQTT topics.

ebusd publishes every message it reads or sees on ``<prefix>/<circuit>/<Name>``, as
JSON with ``--mqttjson`` (``{"temp": {"value": 45.5}, ...}``) or as ``value;value;...``.
A message on ``<prefix>/<circuit>/<Name>/get`` makes ebusd read it right away (its own
polling reaches each value only every few minutes).
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
import json
import logging
import math
from typing import Any, Final

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.util import dt as dt_util

_LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class Field:
    """Where a value is in a message: field name (JSON) and position (plain text)."""

    message: str
    name: str
    index: int = 0
    kind: str = "number"  # number, onoff, text


# key -> field; the keys are what the rest of Heizplan uses
FIELDS: Final[dict[str, Field]] = {
    "flow": Field("FlowTemp", "temp"),
    "return": Field("ReturnTemp", "temp"),
    "flame": Field("Flame", "onoff", kind="onoff"),
    "state_number": Field("Statenumber", "0"),
    "pump": Field("WP", "onoff", kind="onoff"),  # d.10, the internal heating pump
    "modulation": Field("ModulationDesired", "0"),
    "pressure": Field("WaterPressure", "press"),
    "flow_desired": Field("FlowTempDesired", "temp"),
    "external_min": Field("ExtFlowTempDesiredMin", "temp"),
    "partload_kw": Field("PartloadHcKW", "power"),
    "block_time": Field("BlockTimeHcMax", "minutes"),
    "flowset_max": Field("FlowsetHcMax", "temp"),
    "pump_mode": Field("HcPumpMode", "0", kind="text"),
    "postrun": Field("WPPostrunTime", "minutes"),
    "starts_hundreds": Field("HcStarts", "cnt"),
    "starts_rest": Field("HcUnderHundredStarts", "cnt"),
    "burner_hours": Field("HcHours", "hours"),
}
# messages read on our own, by interval in seconds
POLL: Final[dict[int, tuple[str, ...]]] = {
    60: ("FlowTemp", "ReturnTemp", "Flame", "Statenumber", "WP"),
    300: ("ModulationDesired", "WaterPressure", "FlowTempDesired", "ExtFlowTempDesiredMin"),
    3600: (
        "PartloadHcKW",
        "BlockTimeHcMax",
        "FlowsetHcMax",
        "HcPumpMode",
        "WPPostrunTime",
        "HcStarts",
        "HcUnderHundredStarts",
        "HcHours",
    ),
}
SETMODE: Final = "SetMode"  # sent by a controller on the bus (VRT 350)
_BY_MESSAGE: Final = {f.message: (key, f) for key, f in FIELDS.items()}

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
    return {} if value is None else {key: value}


class EbusdAdapter:
    """Reads the boiler through ebusd's MQTT topics (never writes in 1.2)."""

    def __init__(self, hass: HomeAssistant, prefix: str, circuit: str, on_value: ValueCallback):
        self.hass = hass
        self.base = f"{prefix.strip('/')}/{circuit.strip('/')}"
        self._on_value = on_value

    async def async_subscribe(self) -> CALLBACK_TYPE | None:
        """Subscribe to the circuit's messages; None if MQTT is not available."""
        if "mqtt" not in self.hass.config.components:
            return None
        from homeassistant.components import mqtt  # noqa: PLC0415 - optional dependency

        if not await mqtt.async_wait_for_mqtt_client(self.hass):
            return None

        @callback
        def received(msg: mqtt.ReceiveMessage) -> None:
            payload = msg.payload if isinstance(msg.payload, str) else msg.payload.decode()
            name = msg.topic.rsplit("/", 1)[-1]
            now = dt_util.utcnow()
            for key, value in parse(name, payload).items():
                self._on_value(key, value, now)

        return await mqtt.async_subscribe(self.hass, f"{self.base}/+", received)

    async def async_request(self, messages: tuple[str, ...]) -> None:
        """Ask ebusd to read these messages now (answers arrive as normal messages)."""
        from homeassistant.components import mqtt  # noqa: PLC0415 - optional dependency

        for message in messages:
            await mqtt.async_publish(
                self.hass, f"{self.base}/{message}/get", "", qos=0, retain=False
            )
