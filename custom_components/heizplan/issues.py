"""Repair issues: one helper creates or removes them (see :mod:`.repairs` for the flows)."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN


def set_issue(
    hass: HomeAssistant,
    issue_id: str,
    active: bool,
    *,
    translation_key: str | None = None,
    placeholders: dict[str, str] | None = None,
    fixable: bool = False,
    persistent: bool = False,
    data: dict[str, str | int | float | None] | None = None,
) -> None:
    """Create the warning ``issue_id`` while ``active``, else remove it.

    ``translation_key`` defaults to ``issue_id`` (issues whose id carries a
    suffix, such as one per room, pass the key of their text).
    """
    if not active:
        ir.async_delete_issue(hass, DOMAIN, issue_id)
        return
    ir.async_create_issue(
        hass,
        DOMAIN,
        issue_id,
        is_fixable=fixable,
        is_persistent=persistent,
        severity=ir.IssueSeverity.WARNING,
        translation_key=translation_key or issue_id,
        translation_placeholders=placeholders,
        data=data,
    )
