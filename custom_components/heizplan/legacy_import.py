"""Importing the YAML package's data (config flow and options flow).

The package keeps its plans, exceptions, absences and settings in the
attributes of ``sensor.heizplan_speicher``. :func:`read_legacy` converts them
(via :func:`.legacy.from_legacy`); the data is then either stored as initial
data of a new entry (:func:`async_store_initial`, config flow) or replaces the
data of the loaded entry through the coordinator
(:func:`async_replace_loaded`, options flow), the same path as
``heizplan.import``. Entries that could not be converted are reported by a
repair issue with their count; the details are only logged.
"""

from __future__ import annotations

from collections.abc import Mapping
import json
import logging

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS, LEGACY_STORAGE_ENTITY
from .coordinator import HeizplanCoordinator
from .legacy import from_legacy
from .models import HeizplanData
from .store import HeizplanStore

_LOGGER = logging.getLogger(__name__)


def read_legacy(hass: HomeAssistant) -> tuple[HeizplanData, list[str]] | None:
    """The package's data, or None if the sensor is missing or holds nothing."""
    state = hass.states.get(LEGACY_STORAGE_ENTITY)
    if state is None:
        return None
    plans = state.attributes.get("plans")
    settings = state.attributes.get("einstellungen")
    plans = plans if isinstance(plans, Mapping) else {}
    settings = settings if isinstance(settings, Mapping) else {}
    if not plans and not settings:
        return None
    return from_legacy(plans, settings, {})


def report_warnings(hass: HomeAssistant, warnings: list[str]) -> None:
    """Log the skipped entries; a repair issue shows how many (none: remove it)."""
    if not warnings:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_LEGACY_IMPORT_WARNINGS)
        return
    _LOGGER.warning("Heizplan: import from the YAML package skipped entries: %s", warnings)
    ir.async_create_issue(
        hass,
        DOMAIN,
        ISSUE_LEGACY_IMPORT_WARNINGS,
        is_fixable=True,
        is_persistent=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_LEGACY_IMPORT_WARNINGS,
        translation_placeholders={"count": str(len(warnings))},
    )


async def async_store_initial(hass: HomeAssistant, data: HeizplanData, warnings: list[str]) -> None:
    """Store ``data`` as the initial data of a new entry (replaces older storage).

    Written through :class:`HeizplanStore`; no entry is loaded yet, so nothing
    else holds data that could overwrite it. Data that was stored before is
    logged, so a mistaken import can be undone from the log.
    """
    store = HeizplanStore(hass)
    previous = await store.async_load()
    if previous is not None:
        _LOGGER.warning(
            "Heizplan: replacing existing data by the import from the YAML package; "
            "previous data: %s",
            json.dumps(previous, ensure_ascii=False, separators=(",", ":")),
        )
    await store.async_save(data.to_dict())
    _LOGGER.info("Heizplan: imported %d plan(s) from %s", len(data.rooms), LEGACY_STORAGE_ENTITY)
    report_warnings(hass, warnings)


async def async_replace_loaded(
    coordinator: HeizplanCoordinator, data: HeizplanData, warnings: list[str]
) -> None:
    """Replace the data of the loaded entry (like ``heizplan.import``).

    Switches, the away state and the overrides of the thermostats that still
    have a plan stay as they are. The coordinator owns the data and its
    pending save, so nothing writes behind its back.
    """
    data.carry_over_state(coordinator.data)
    await coordinator.async_import(data)
    _LOGGER.info("Heizplan: re-imported %d plan(s) from the YAML package", len(data.rooms))
    report_warnings(coordinator.hass, warnings)
