"""Serve the Heizplan card and register it as a dashboard resource.

The bundled card (``www/heizplan-card.js``, built from ``frontend/``) is
served at ``/heizplan_static/<version>/heizplan-card.js``. The version in the
path busts browser caches on every update, so the file can be cached for
long (``cache_headers``).

Dashboard resources in storage mode (the default) are registered
automatically and follow the version; in YAML mode a repair issue names the
URL to add. The resource stays when Heizplan is unloaded (a reload must not
break open dashboards) and is removed when the integration is removed.
"""

from __future__ import annotations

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


def card_url(version: str) -> str:
    """URL of the card for an integration version."""
    return f"{URL_BASE}/{version}/{CARD_FILE}"


def is_card_url(url: str) -> bool:
    """Whether ``url`` points to the card of any Heizplan version."""
    path = urlsplit(url).path
    return path.startswith(f"{URL_BASE}/") and path.endswith(f"/{CARD_FILE}")


async def async_version(hass: HomeAssistant) -> str:
    """Installed version of the integration (manifest)."""
    integration = await async_get_integration(hass, DOMAIN)
    return str(integration.version or "0")


async def async_register_static_path(hass: HomeAssistant) -> None:
    """Serve the card (once per Home Assistant run, from ``async_setup``)."""
    url = card_url(await async_version(hass))
    await hass.http.async_register_static_paths(
        [StaticPathConfig(url, str(CARD_PATH), cache_headers=True)]
    )


async def async_register_resource(hass: HomeAssistant) -> None:
    """Add or update the dashboard resource; in YAML mode ask for it (repair)."""
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None:  # pragma: no cover - lovelace is a dependency
        return
    url = card_url(await async_version(hass))
    resources = lovelace.resources
    if not isinstance(resources, ResourceStorageCollection):
        _async_yaml_issue(hass, url, [item["url"] for item in resources.async_items()])
        return
    ir.async_delete_issue(hass, DOMAIN, ISSUE_CARD_RESOURCE)
    await resources.async_get_info()  # loads the collection
    ours: list[dict[str, Any]] = [i for i in resources.async_items() if is_card_url(i["url"])]
    if not ours:
        await resources.async_create_item({"res_type": RESOURCE_TYPE, "url": url})
        return
    first, *duplicates = ours
    if first["url"] != url or first.get("type") != RESOURCE_TYPE:
        await resources.async_update_item(first["id"], {"res_type": RESOURCE_TYPE, "url": url})
    for item in duplicates:
        await resources.async_delete_item(item["id"])


def _async_yaml_issue(hass: HomeAssistant, url: str, urls: list[str]) -> None:
    if url in urls:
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
        translation_placeholders={"url": url},
    )


async def async_remove_resource(hass: HomeAssistant) -> None:
    """Remove the resource (storage mode) and the repair issue."""
    ir.async_delete_issue(hass, DOMAIN, ISSUE_CARD_RESOURCE)
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None or not isinstance(lovelace.resources, ResourceStorageCollection):
        return
    resources = lovelace.resources
    await resources.async_get_info()
    for item in [i for i in resources.async_items() if is_card_url(i["url"])]:
        await resources.async_delete_item(item["id"])
