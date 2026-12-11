"""Actions for planned absences: ``set_absence`` and ``end_absence``.

Registered in ``async_setup`` next to :mod:`.services`. Start and end of an
absence are naive local wall-clock times (``YYYY-MM-DDTHH:MM``) in the Home
Assistant time zone, like in the storage (see :class:`.models.Absence`).
Planning an absence is not restricted to administrators (like the package).
"""

from __future__ import annotations

from dataclasses import replace
from datetime import datetime
from typing import Any

from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util
from homeassistant.util.ulid import ulid_now
import probatio

from .const import DOMAIN
from .models import Absence
from .services import _CLIMATE, ATTR_TEMPERATURE, _coordinator, _error
from .settings import MAX_TEMPERATURE, MIN_TEMPERATURE

SERVICE_SET_ABSENCE = "set_absence"
SERVICE_END_ABSENCE = "end_absence"

ATTR_ID = "id"
ATTR_NAME = "name"
ATTR_START = "start"
ATTR_END = "end"
ATTR_TEMPERATURES = "temperatures"

DEFAULT_TEMPERATURE = 16.0

_TEMPERATURE = probatio.All(
    probatio.Coerce(float), probatio.Range(min=MIN_TEMPERATURE, max=MAX_TEMPERATURE)
)
SET_ABSENCE_SCHEMA = probatio.Schema(
    {
        probatio.Optional(ATTR_ID): cv.string,
        probatio.Optional(ATTR_NAME, default=""): probatio.Any(None, cv.string),
        probatio.Required(ATTR_START): cv.string,
        probatio.Required(ATTR_END): cv.string,
        probatio.Optional(ATTR_TEMPERATURE, default=DEFAULT_TEMPERATURE): _TEMPERATURE,
        probatio.Optional(ATTR_TEMPERATURES, default=dict): {_CLIMATE: _TEMPERATURE},
    }
)
END_ABSENCE_SCHEMA = probatio.Schema({probatio.Optional(ATTR_ID): cv.string})


def _local_minute(value: str, field: str) -> datetime:
    """A naive local wall-clock time ``YYYY-MM-DDTHH:MM`` (seconds dropped)."""
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError as err:
        raise _error("invalid_absence", error=f"{field}: {err}") from err
    if parsed.tzinfo is not None:
        raise _error("invalid_absence", error=f"{field}: Ortszeit ohne Zeitzone erwartet")
    return parsed.replace(second=0, microsecond=0)


def _local_now() -> datetime:
    """Current local wall-clock time (Home Assistant time zone), naive, to the minute."""
    return dt_util.now().replace(tzinfo=None, second=0, microsecond=0)


async def _set_absence(call: ServiceCall) -> ServiceResponse:
    """Plan an absence or change one (same ``id``); ended absences are dropped."""
    coordinator = _coordinator(call.hass)
    start = _local_minute(call.data[ATTR_START], ATTR_START)
    end = _local_minute(call.data[ATTR_END], ATTR_END)
    if end <= start:
        raise _error("absence_end_before_start")
    now = _local_now()
    if end <= now:
        raise _error("absence_in_past")
    absence = Absence(
        id=call.data.get(ATTR_ID) or ulid_now(),
        name=(call.data[ATTR_NAME] or "").strip(),
        start=start,
        end=end,
        temperature=call.data[ATTR_TEMPERATURE],
        temperatures=dict(call.data[ATTR_TEMPERATURES]),
    )
    others = [a for a in coordinator.data.absences if a.id != absence.id and a.end > now]
    await coordinator.async_set_absences([*others, absence])
    return {"id": absence.id}


async def _end_absence(call: ServiceCall) -> ServiceResponse:
    """End a running absence now or delete a planned one (no ``id``: all running ones)."""
    coordinator = _coordinator(call.hass)
    now = _local_now()
    wanted = call.data.get(ATTR_ID)
    absences = coordinator.data.absences
    if wanted is not None and not any(a.id == wanted for a in absences):
        raise _error("no_absence", id=wanted)

    def running(absence: Absence) -> bool:
        return absence.start <= now < absence.end

    result: list[Absence] = []
    ended: list[Any] = []
    for absence in absences:
        if (absence.id != wanted) if wanted is not None else not running(absence):
            result.append(absence)
            continue
        ended.append(absence.id)
        if running(absence):
            # keep what has passed (like the package): it ends now
            result.append(replace(absence, end=now))
    if ended:
        await coordinator.async_set_absences(result)
    return {"ids": ended}


@callback
def async_setup_absence_services(hass: HomeAssistant) -> None:
    """Register the absence actions."""
    for service, handler, schema in (
        (SERVICE_SET_ABSENCE, _set_absence, SET_ABSENCE_SCHEMA),
        (SERVICE_END_ABSENCE, _end_absence, END_ABSENCE_SCHEMA),
    ):
        hass.services.async_register(
            DOMAIN, service, handler, schema=schema, supports_response=SupportsResponse.OPTIONAL
        )
