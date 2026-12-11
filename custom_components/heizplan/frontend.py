"""Serve the Heizplan card and register it as a dashboard resource.

The bundled card (``www/heizplan-card.js``, built from ``frontend/``) is
served at ``/heizplan_static/<version>-<hash>/heizplan-card.js``: version and
the first characters of the bundle's SHA-256 bust browser caches on every
change (also a rebuild without a version bump), so the file can be cached for
long (``cache_headers``).

Dashboard resources in storage mode (the default) are registered
automatically and follow the version. In YAML mode Heizplan cannot change
the resources: a repair issue names the stable URL
``/heizplan_static/heizplan-card.js`` (served without long cache headers, so
browsers revalidate it) and disappears once any card URL is listed.

The resource stays when Heizplan is unloaded (a reload must not break open
dashboards) and is removed when the integration is removed.
"""

from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any, Final
from urllib.parse import urlsplit

from homeassistant.components.http.server import StaticPathConfig
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.components.lovelace.resources import ResourceStorageCollection
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from homeassistant.loader import async_get_integration

from .const import DOMAIN

URL_BASE: Final = "/heizplan_static"
CARD_FILE: Final = "heizplan-card.js"
CARD_PATH: Final = Path(__file__).parent / "www" / CARD_FILE
RESOURCE_TYPE: Final = "module"
ISSUE_CARD_RESOURCE: Final = "card_resource"
ISSUE_LEGACY_RESOURCE: Final = "legacy_card_resource"
# card (or loader) of the YAML package; reported, never removed automatically
LEGACY_URL_PREFIX: Final = "/local/heizplan/"


HASH_LENGTH: Final = 8
STABLE_URL: Final = f"{URL_BASE}/{CARD_FILE}"  # YAML mode: no update needed


def card_url(tag: str) -> str:
    """URL of the card for a cache-busting tag (``<version>-<hash>``)."""
    return f"{URL_BASE}/{tag}/{CARD_FILE}"


def is_card_url(url: str) -> bool:
    """Whether ``url`` points to the card of any Heizplan version."""
    path = urlsplit(url).path
    return path.startswith(f"{URL_BASE}/") and path.endswith(f"/{CARD_FILE}")


def _bundle_hash() -> str:
    """Start of the SHA-256 of the bundle (blocking: run in the executor)."""
    return hashlib.sha256(CARD_PATH.read_bytes()).hexdigest()[:HASH_LENGTH]


async def async_card_url(hass: HomeAssistant) -> str:
    """Versioned URL of the installed card: ``<version>-<hash>``."""
    integration = await async_get_integration(hass, DOMAIN)
    digest = await hass.async_add_executor_job(_bundle_hash)
    return card_url(f"{integration.version or '0'}-{digest}")


async def async_register_static_path(hass: HomeAssistant) -> None:
    """Serve the card (once per Home Assistant run, from ``async_setup``)."""
    url = await async_card_url(hass)
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(url, str(CARD_PATH), cache_headers=True),
            StaticPathConfig(STABLE_URL, str(CARD_PATH), cache_headers=False),
        ]
    )


async def async_register_resource(hass: HomeAssistant) -> None:
    """Add or update the dashboard resource; in YAML mode ask for it (repair)."""
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None:  # pragma: no cover - lovelace is a dependency
        return
    url = await async_card_url(hass)
    resources = lovelace.resources
    await resources.async_get_info()  # loads a storage collection
    _async_legacy_issue(hass, [item["url"] for item in resources.async_items()])
    if not isinstance(resources, ResourceStorageCollection):
        _async_yaml_issue(hass, [item["url"] for item in resources.async_items()])
        return
    ir.async_delete_issue(hass, DOMAIN, ISSUE_CARD_RESOURCE)
    ours: list[dict[str, Any]] = [i for i in resources.async_items() if is_card_url(i["url"])]
    if not ours:
        await resources.async_create_item({"res_type": RESOURCE_TYPE, "url": url})
        return
    first, *duplicates = ours
    if first["url"] != url or first.get("type") != RESOURCE_TYPE:
        await resources.async_update_item(first["id"], {"res_type": RESOURCE_TYPE, "url": url})
    for item in duplicates:
        await resources.async_delete_item(item["id"])


def _async_legacy_issue(hass: HomeAssistant, urls: list[str]) -> None:
    """Ask to remove the YAML package's card resource (both would register the card)."""
    legacy = [u for u in urls if urlsplit(u).path.startswith(LEGACY_URL_PREFIX)]
    if not legacy:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_LEGACY_RESOURCE)
        return
    ir.async_create_issue(
        hass,
        DOMAIN,
        ISSUE_LEGACY_RESOURCE,
        is_fixable=False,
        is_persistent=False,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_LEGACY_RESOURCE,
        translation_placeholders={"url": ", ".join(legacy)},
    )


def _async_yaml_issue(hass: HomeAssistant, urls: list[str]) -> None:
    if any(is_card_url(u) for u in urls):
        ir.async_delete_issue(hass, DOMAIN, ISSUE_CARD_RESOURCE)
        return
    ir.async_create_issue(
        hass,
        DOMAIN,
        ISSUE_CARD_RESOURCE,
        is_fixable=False,
        is_persistent=False,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ISSUE_CARD_RESOURCE,
        translation_placeholders={"url": STABLE_URL},
    )


async def async_remove_resource(hass: HomeAssistant) -> None:
    """Remove the resource (storage mode) and the repair issues."""
    ir.async_delete_issue(hass, DOMAIN, ISSUE_CARD_RESOURCE)
    ir.async_delete_issue(hass, DOMAIN, ISSUE_LEGACY_RESOURCE)
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None or not isinstance(lovelace.resources, ResourceStorageCollection):
        return
    resources = lovelace.resources
    await resources.async_get_info()
    for item in [i for i in resources.async_items() if is_card_url(i["url"])]:
        await resources.async_delete_item(item["id"])
