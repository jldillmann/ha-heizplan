"""Backup file: action, daily timer, repair issue."""

from __future__ import annotations

import json
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.heizplan.const import (
    DOMAIN,
    ISSUE_BACKUP_TARGET_MISSING,
    ISSUE_LEGACY_BACKUP_ACTIVE,
    Mode,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.legacy_backup import from_legacy_backup, parse_backup_log

from .conftest import DEFAULT_PLAN, WOHNZIMMER, SetupHeizplan, advance, room, set_climate

TARGET = "notify.heizplan_sicherung"


async def setup_backup(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    *,
    target_exists: bool = True,
    mode: Mode = Mode.CONTROL,
    backup: bool = True,
    **data: Any,
) -> HeizplanCoordinator:
    set_climate(hass, WOHNZIMMER)
    if target_exists:
        hass.states.async_set(TARGET, "unknown")
    entry = await setup_heizplan(
        mode=mode, settings={"backup": backup, "backup_target": TARGET}, **data
    )
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def test_action_writes_one_line_in_package_format(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """The action sends one JSON line through notify.send_message; import reads it back."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")

    response = await hass.services.async_call(DOMAIN, "backup", blocking=True, return_response=True)
    assert response == {"rooms": 1}
    assert len(sent) == 1
    assert sent[0].data["entity_id"] == TARGET
    message = sent[0].data["message"]
    assert "\n" not in message
    assert json.loads(message)["heizplan_backup"] == 5
    restored, warnings = from_legacy_backup(parse_backup_log(f"2026-12-10 {message}\n"))
    assert warnings == []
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


@pytest.mark.parametrize(("mode", "backup"), [(Mode.CONTROL, False), (Mode.OBSERVE, True)])
async def test_no_daily_backup_when_off_or_observing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
    mode: Mode,
    backup: bool,
) -> None:
    """Switched off, or observe mode (the package writes its own backups)."""
    await setup_backup(hass, setup_heizplan, mode=mode, backup=backup)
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


async def test_observe_mode_action_refuses(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """In observe mode the package writes backups; the action says so."""
    await setup_backup(hass, setup_heizplan, mode=Mode.OBSERVE)
    sent = async_mock_service(hass, "notify", "send_message")
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "backup", blocking=True)
    assert err.value.translation_key == "backup_observe_mode"
    assert sent == []


async def test_no_repairs_in_observe_mode(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """A missing target is no problem while the package does the backups."""
    await setup_backup(hass, setup_heizplan, mode=Mode.OBSERVE, target_exists=False)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_BACKUP_TARGET_MISSING) is None


async def test_repair_while_package_backup_runs(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """Two writers: the package's backup automation is still on."""
    er.async_get(hass).async_get_or_create(
        "automation", "automation", "heizplan_sicherung", suggested_object_id="heizplan_sicherung"
    )
    hass.states.async_set("automation.heizplan_sicherung", "on")
    await setup_backup(hass, setup_heizplan)
    registry = ir.async_get(hass)
    assert registry.async_get_issue(DOMAIN, ISSUE_LEGACY_BACKUP_ACTIVE) is not None
    hass.states.async_set("automation.heizplan_sicherung", "off")
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"away_delay_minutes": 21}}, blocking=True
    )
    assert registry.async_get_issue(DOMAIN, ISSUE_LEGACY_BACKUP_ACTIVE) is None


async def edit_plan(hass: HomeAssistant, temperature: float) -> None:
    plan = room({"t": "06:00", "temp": temperature})
    await hass.services.async_call(
        DOMAIN, "set_plan", {"entity_id": WOHNZIMMER, "plan": plan}, blocking=True
    )


async def test_backup_two_minutes_after_the_last_change(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Debounced like the package: every change restarts the 2 minutes; one write."""
    coordinator = await setup_backup(hass, setup_heizplan)
    sent = async_mock_service(hass, "notify", "send_message")
    await edit_plan(hass, 22.0)
    await advance(hass, frozen, "2026-12-10T05:01:00+01:00")
    await edit_plan(hass, 23.0)  # restarts the quiet time
    await advance(hass, frozen, "2026-12-10T05:02:59+01:00")
    assert sent == []
    await advance(hass, frozen, "2026-12-10T05:03:00+01:00")
    assert len(sent) == 1
    assert json.loads(sent[0].data["message"])["plans"][WOHNZIMMER]["days"][0][0]["temp"] == 23.0
    assert next(h for h in coordinator.history if h["event"] == "backup")["trigger"] == "quiet"

    # writing the backup is no content change: nothing follows, not even at 03:17
    await advance(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert len(sent) == 1
    await advance(hass, frozen, "2026-12-11T03:17:00+01:00")
    assert len(sent) == 1  # content unchanged since the last line written


async def test_no_quiet_backup_for_state_changes_or_when_off(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, frozen: FrozenDateTimeFactory
) -> None:
    """Away, boosts and the like are not in the backup; off or observing: no timer."""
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
