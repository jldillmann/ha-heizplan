"""Backup file: action, daily timer, repair issue."""

from __future__ import annotations

import json
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events, async_mock_service

from custom_components.heizplan.const import (
    DOMAIN,
    EVENT_HEIZPLAN,
    ISSUE_BACKUP_TARGET_MISSING,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.transfer import parse_import

from .conftest import DEFAULT_PLAN, WOHNZIMMER, SetupHeizplan, advance, room, set_climate

TARGET = "notify.heizplan_sicherung"


async def setup_backup(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    *,
    target_exists: bool = True,
    backup: bool = True,
    **data: Any,
) -> HeizplanCoordinator:
    set_climate(hass, WOHNZIMMER)
    if target_exists:
        hass.states.async_set(TARGET, "unknown")
    entry = await setup_heizplan(settings={"backup": backup, "backup_target": TARGET}, **data)
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def test_action_writes_one_line_of_the_export(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """The action sends one JSON line through notify.send_message; import reads it back."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    events = async_capture_events(hass, EVENT_HEIZPLAN)

    response = await hass.services.async_call(DOMAIN, "backup", blocking=True, return_response=True)
    assert response == {"rooms": 1}
    assert [(e.data["event"], e.data["rooms"]) for e in events] == [("backup", 1)]  # logbook
    assert len(sent) == 1
    assert sent[0].data["entity_id"] == TARGET
    message = sent[0].data["message"]
    assert "\n" not in message
    line = json.loads(message)
    assert (line["version"], line["minor_version"]) == (STORAGE_VERSION, STORAGE_MINOR_VERSION)
    assert not {"overrides", "active", "away"} & line["data"].keys()
    restored, has_state = parse_import(line)
    assert not has_state
    assert restored.rooms == coordinator.data.rooms
    assert coordinator.snapshot().backup_last is not None
    assert next(h for h in coordinator.history if h["event"] == "backup")["trigger"] == "action"


async def test_action_needs_target_and_plans(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """Without an existing target or without plans nothing is written."""
    await setup_backup(hass, setup_heizplan, target_exists=False)
    sent = async_mock_service(hass, "notify", "send_message")
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "backup", blocking=True)
    assert err.value.translation_key == "backup_no_target"

    hass.states.async_set(TARGET, "unknown")
    await hass.services.async_call(DOMAIN, "delete_plan", {"entity_id": WOHNZIMMER}, blocking=True)
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "backup", blocking=True)
    assert err.value.translation_key == "backup_no_plans"
    assert sent == []


async def test_daily_backup_at_fixed_time(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """At 03:17 local time while the backup is on, once per day."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    await advance(hass, frozen, "2026-12-11T03:16:59+01:00")
    assert sent == []
    await advance(hass, frozen, "2026-12-11T03:17:00+01:00")
    assert len(sent) == 1
    assert next(h for h in coordinator.history if h["event"] == "backup")["trigger"] == "daily"
    # unchanged since the last line: the next day writes nothing new
    await advance(hass, frozen, "2026-12-12T03:17:00+01:00")
    assert len(sent) == 1
    await edit_plan(hass, 22.0)
    await advance(hass, frozen, "2026-12-13T03:17:00+01:00")
    assert len(sent) == 2


async def test_no_daily_backup_when_off(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Switched off: nothing is written."""
    await setup_backup(hass, setup_heizplan, backup=False)
    sent = async_mock_service(hass, "notify", "send_message")
    await advance(hass, frozen, "2026-12-11T03:17:00+01:00")
    assert sent == []


async def test_failing_daily_backup_is_only_logged(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A missing target on the daily run does not raise."""
    await setup_backup(hass, setup_heizplan, target_exists=False)
    await advance(hass, frozen, "2026-12-11T03:17:00+01:00")
    assert "daily backup failed" in caplog.text


async def test_repair_while_target_missing(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """The issue shows while the backup is on and the target is missing, then goes away."""
    await setup_backup(hass, setup_heizplan, target_exists=False)
    registry = ir.async_get(hass)
    assert registry.async_get_issue(DOMAIN, ISSUE_BACKUP_TARGET_MISSING) is not None

    hass.states.async_set(TARGET, "unknown")
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"backup_target": TARGET}}, blocking=True
    )
    await hass.async_block_till_done()
    assert registry.async_get_issue(DOMAIN, ISSUE_BACKUP_TARGET_MISSING) is None

    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"backup_target": "notify.weg"}}, blocking=True
    )
    await hass.async_block_till_done()
    assert registry.async_get_issue(DOMAIN, ISSUE_BACKUP_TARGET_MISSING) is not None
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"backup": False}}, blocking=True
    )
    await hass.async_block_till_done()
    assert registry.async_get_issue(DOMAIN, ISSUE_BACKUP_TARGET_MISSING) is None


async def edit_plan(hass: HomeAssistant, temperature: float) -> None:
    plan = room({"t": "06:00", "temp": temperature})
    await hass.services.async_call(
        DOMAIN, "set_plan", {"entity_id": WOHNZIMMER, "plan": plan}, blocking=True
    )


async def test_backup_two_minutes_after_the_last_change(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Debounced: every change restarts the 2 minutes; one write."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    await edit_plan(hass, 22.0)
    await advance(hass, frozen, "2026-12-10T05:01:00+01:00")
    await edit_plan(hass, 23.0)  # restarts the quiet time
    await advance(hass, frozen, "2026-12-10T05:02:59+01:00")
    assert sent == []
    await advance(hass, frozen, "2026-12-10T05:03:00+01:00")
    assert len(sent) == 1
    rooms = json.loads(sent[0].data["message"])["data"]["rooms"]
    assert rooms[WOHNZIMMER]["days"][0][0]["temp"] == 23.0
    assert next(h for h in coordinator.history if h["event"] == "backup")["trigger"] == "quiet"

    # writing the backup is no content change: nothing follows, not even at 03:17
    await advance(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert len(sent) == 1
    await advance(hass, frozen, "2026-12-11T03:17:00+01:00")
    assert len(sent) == 1  # content unchanged since the last line written


async def test_no_quiet_backup_for_state_changes_or_when_off(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Away, boosts and the like are not in the backup; switched off: no timer."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    await coordinator.async_set_away(True)
    await advance(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert sent == []

    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"backup": False}}, blocking=True
    )
    await edit_plan(hass, 22.0)
    await advance(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert sent == []


async def test_reverted_change_is_not_written(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Content equal to what the file holds: no new line."""
    await setup_backup(hass, setup_heizplan, order=[WOHNZIMMER])
    sent = async_mock_service(hass, "notify", "send_message")
    await edit_plan(hass, 22.0)
    await edit_plan(hass, 21.0)
    await hass.services.async_call(
        DOMAIN,
        "set_plan",
        {"entity_id": WOHNZIMMER, "plan": DEFAULT_PLAN},
        blocking=True,
    )
    await advance(hass, frozen, "2026-12-10T05:03:00+01:00")
    assert sent == []


async def test_stop_cancels_the_quiet_timer(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Unloading cancels a pending backup."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    await edit_plan(hass, 22.0)
    coordinator.async_stop()
    await advance(hass, frozen, "2026-12-10T05:03:00+01:00")
    assert sent == []
