"""Tests for serving the card and registering it as a dashboard resource."""

from __future__ import annotations

import hashlib
import json
from typing import Any
from unittest.mock import patch

from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.frontend import (
    CARD_PATH,
    ISSUE_CARD_RESOURCE,
    ISSUE_LEGACY_RESOURCE,
    STABLE_URL,
    card_url,
    is_card_url,
)

from .conftest import ClimateCalls, SetupHeizplan

DIGEST = hashlib.sha256(CARD_PATH.read_bytes()).hexdigest()[:8]
VERSION = json.loads((CARD_PATH.parents[1] / "manifest.json").read_text())["version"]
URL = card_url(f"{VERSION}-{DIGEST}")


def resources(hass: HomeAssistant) -> list[dict[str, Any]]:
    return list(hass.data[LOVELACE_DATA].resources.async_items())


def test_card_url() -> None:
    assert f"/heizplan_static/{VERSION}-{DIGEST}/heizplan-card.js" == URL
    assert is_card_url(URL)
    assert is_card_url("/heizplan_static/0.0.9/heizplan-card.js?v=1")
    assert not is_card_url("/local/heizplan/heizplan-card.js")
    assert not is_card_url("/heizplan_static/0.1.0/other.js")


async def test_static_path(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_client: ClientSessionGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """The bundled card is served under the versioned URL, cacheable."""
    await setup_heizplan()
    client = await hass_client()
    response = await client.get(URL)
    assert response.status == 200
    assert "max-age" in response.headers["Cache-Control"]
    assert await response.read() == CARD_PATH.read_bytes()
    assert (await client.get("/heizplan_static/0.0.1/heizplan-card.js")).status == 404
    # stable URL for YAML resources: same file, revalidated by the browser
    stable = await client.get(STABLE_URL)
    assert stable.status == 200
    assert "max-age" not in stable.headers.get("Cache-Control", "")
    assert await stable.read() == CARD_PATH.read_bytes()


async def test_resource_storage_mode(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Storage mode: the resource is added once, kept on unload, removed with the entry."""
    entry = await setup_heizplan()
    assert [(r["type"], r["url"]) for r in resources(hass)] == [("module", URL)]

    # reload: still exactly one resource
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert [r["url"] for r in resources(hass)] == [URL]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert [r["url"] for r in resources(hass)] == [URL]

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert resources(hass) == []


async def test_resource_updated_on_new_version(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """An older URL is replaced, duplicates are removed, foreign resources stay."""
    assert await async_setup_component(hass, "lovelace", {})
    collection = hass.data[LOVELACE_DATA].resources
    await collection.async_create_item({"res_type": "js", "url": card_url("0.0.9")})
    await collection.async_create_item({"res_type": "module", "url": card_url("0.0.8")})
    await collection.async_create_item({"res_type": "module", "url": "/local/other.js"})
    await setup_heizplan()
    assert sorted((r["type"], r["url"]) for r in resources(hass)) == [
        ("module", URL),
        ("module", "/local/other.js"),
    ]


async def test_resource_current_kept(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """The current resource is left alone (no write on every start)."""
    assert await async_setup_component(hass, "lovelace", {})
    collection = hass.data[LOVELACE_DATA].resources
    item = await collection.async_create_item({"res_type": "module", "url": URL})
    await setup_heizplan()
    assert resources(hass) == [item]


@pytest.mark.parametrize("listed", [None, STABLE_URL, f"{STABLE_URL}?v=2", URL])
async def test_resource_yaml_mode(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
    listed: str | None,
) -> None:
    """YAML mode: a repair issue names the stable URL until a card URL is listed."""
    yaml_resources = [{"url": listed, "type": "module"}] if listed else []
    assert await async_setup_component(
        hass, "lovelace", {"lovelace": {"resource_mode": "yaml", "resources": yaml_resources}}
    )
    entry = await setup_heizplan()
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_CARD_RESOURCE)
    if listed:
        assert issue is None
    else:
        assert issue is not None
        assert issue.translation_placeholders == {"url": STABLE_URL}
        assert issue.severity is ir.IssueSeverity.WARNING
    # removing the integration removes the issue; YAML resources stay untouched
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_CARD_RESOURCE) is None
    assert [r["url"] for r in resources(hass)] == ([listed] if listed else [])


@pytest.mark.parametrize("mode", ["storage", "yaml"])
async def test_legacy_resource_reported(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    issue_registry: ir.IssueRegistry,
    mode: str,
) -> None:
    """The YAML package's card resource is reported, never removed."""
    legacy = "/local/heizplan/heizplan-loader.js?v=5"
    if mode == "yaml":
        config = {"resource_mode": "yaml", "resources": [{"url": legacy, "type": "module"}]}
        assert await async_setup_component(hass, "lovelace", {"lovelace": config})
    else:
        assert await async_setup_component(hass, "lovelace", {})
        await hass.data[LOVELACE_DATA].resources.async_create_item(
            {"res_type": "module", "url": legacy}
        )
    entry = await setup_heizplan()
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_RESOURCE)
    assert issue is not None
    assert issue.translation_placeholders == {"url": legacy}
    assert legacy in [r["url"] for r in resources(hass)]

    if mode == "storage":
        # removed by the user: the issue disappears with the next setup
        collection = hass.data[LOVELACE_DATA].resources
        item = next(r for r in resources(hass) if r["url"] == legacy)
        await collection.async_delete_item(item["id"])
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        assert issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_RESOURCE) is None


async def test_resource_error_does_not_fail_setup(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A broken resource collection only logs a warning; Heizplan runs."""
    with patch(
        "custom_components.heizplan.async_register_resource",
        side_effect=HomeAssistantError("storage broken"),
    ):
        entry = await setup_heizplan()
    assert entry.state is ConfigEntryState.LOADED
    assert "could not register the card" in caplog.text
