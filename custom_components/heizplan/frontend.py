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
import re
from typing import Any, Final
from urllib.parse import urlsplit

from homeassistant.components.http.server import StaticPathConfig
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.components.lovelace.resources import ResourceStorageCollection
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration
from homeassistant.util.hass_dict import HassKey

from .const import DOMAIN, ISSUE_CARD_RESOURCE
from .issues import set_issue

URL_BASE: Final = "/heizplan_static"
CARD_FILE: Final = "heizplan-card.js"
CARD_PATH: Final = Path(__file__).parent / "www" / CARD_FILE
RESOURCE_TYPE: Final = "module"
_STATIC_URLS: HassKey[set[str]] = HassKey(f"{DOMAIN}_static_urls")


HASH_LENGTH: Final = 8
# first line of the bundle, written by frontend/build.mjs
BANNER: Final = re.compile(r"/\* heizplan-card (\S+) ")
STABLE_URL: Final = f"{URL_BASE}/{CARD_FILE}"  # YAML mode: no update needed


def card_url(tag: str) -> str:
    """URL of the card for a cache-busting tag (``<version>-<hash>``)."""
    return f"{URL_BASE}/{tag}/{CARD_FILE}"


def is_card_url(url: str) -> bool:
    """Whether ``url`` points to the card of any Heizplan version."""
    path = urlsplit(url).path
    return path.startswith(f"{URL_BASE}/") and path.endswith(f"/{CARD_FILE}")


def _bundle_version() -> str | None:
    """Version in the banner of the bundle (blocking: run in the executor)."""
    with CARD_PATH.open(encoding="utf-8") as bundle:
        match = BANNER.match(bundle.readline())
    return match.group(1) if match else None


async def async_card_version(hass: HomeAssistant) -> str | None:
    """Version the installed card was built for (diagnostics); None if unknown."""
    try:
        return await hass.async_add_executor_job(_bundle_version)
    except OSError:
        return None


def _bundle_hash() -> str:
    """Start of the SHA-256 of the bundle (blocking: run in the executor)."""
    return hashlib.sha256(CARD_PATH.read_bytes()).hexdigest()[:HASH_LENGTH]


async def async_card_url(hass: HomeAssistant) -> str:
    """Versioned URL of the installed card: ``<version>-<hash>``."""
    integration = await async_get_integration(hass, DOMAIN)
    digest = await hass.async_add_executor_job(_bundle_hash)
    return card_url(f"{integration.version or '0'}-{digest}")


async def async_ensure_static_path(hass: HomeAssistant) -> str:
    """Serve the installed card under its current URL (idempotent); the URL.

    aiohttp cannot unregister routes, so a path is registered once per Home
    Assistant run. The bundle file can change while Home Assistant runs (a
    rebuild, files replaced before a restart); after a reload the resource
    points to a new hashed URL, which is registered here before it is used.
    Changed Python code still needs a restart.
    """
    url = await async_card_url(hass)
    # hass.data is unavoidable here: the registered routes live as long as the
    # HTTP server (the Home Assistant run), not as long as a config entry, so
    # ``runtime_data`` would forget them on reload and registering twice raises.
    registered = hass.data.setdefault(_STATIC_URLS, set())
    configs = [
        StaticPathConfig(path, str(CARD_PATH), cache_headers=cache_headers)
        for path, cache_headers in ((url, True), (STABLE_URL, False))
        if path not in registered
    ]
    if not configs:
        return url
    # mark first: the registration yields, a concurrent call must not repeat it
    registered.update(config.url_path for config in configs)
    try:
        await hass.http.async_register_static_paths(configs)
    except BaseException:
        registered.difference_update(config.url_path for config in configs)
        raise
    return url


async def async_register_resource(hass: HomeAssistant) -> None:
    """Add or update the dashboard resource; in YAML mode ask for it (repair)."""
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None:  # pragma: no cover - lovelace is a dependency
        return
    url = await async_ensure_static_path(hass)
    resources = lovelace.resources
    await resources.async_get_info()  # loads a storage collection
    if not isinstance(resources, ResourceStorageCollection):
        _async_yaml_issue(hass, [item["url"] for item in resources.async_items()])
        return
    set_issue(hass, ISSUE_CARD_RESOURCE, False)
    ours: list[dict[str, Any]] = [i for i in resources.async_items() if is_card_url(i["url"])]
    if not ours:
        await resources.async_create_item({"res_type": RESOURCE_TYPE, "url": url})
        return
    first, *duplicates = ours
    if first["url"] != url or first.get("type") != RESOURCE_TYPE:
        await resources.async_update_item(first["id"], {"res_type": RESOURCE_TYPE, "url": url})
    for item in duplicates:
        await resources.async_delete_item(item["id"])


def _async_yaml_issue(hass: HomeAssistant, urls: list[str]) -> None:
    present = any(is_card_url(u) for u in urls)
    set_issue(hass, ISSUE_CARD_RESOURCE, not present, placeholders={"url": STABLE_URL})


async def async_remove_resource(hass: HomeAssistant) -> None:
    """Remove the resource (storage mode) and the repair issue."""
    set_issue(hass, ISSUE_CARD_RESOURCE, False)
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None or not isinstance(lovelace.resources, ResourceStorageCollection):
        return
    resources = lovelace.resources
    await resources.async_get_info()
    for item in [i for i in resources.async_items() if is_card_url(i["url"])]:
        await resources.async_delete_item(item["id"])
