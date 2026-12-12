"""Runtime tests: timer, priority, observe/control mode and manual changes."""

from __future__ import annotations

import asyncio
from datetime import date, datetime
import logging
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import STATE_UNAVAILABLE, EntityCategory
from homeassistant.core import Context, CoreState, HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import (
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.heizplan.climate_writer import ClimateWriter
from custom_components.heizplan.const import (
    DOMAIN,
    ISSUE_LEGACY_ACTIVE,
    LEGACY_ACTIVE_ENTITY,
    LEGACY_AWAY_ENTITY,
    LEGACY_CONTROL_AUTOMATION,
    LEGACY_STORAGE_ENTITY,
    Mode,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.engine import Reason, RoomStatus, Target
from custom_components.heizplan.models import Absence, Override, OverrideKind, RoomPlan
from custom_components.heizplan.runtime import ChangeKind

from .conftest import (
    BAD,
    DEFAULT_PLAN,
    LEGACY_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    advance,
    legacy_plan,
    room,
    set_climate,
    set_legacy,
)


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def local(iso: str) -> datetime:
    return datetime.fromisoformat(iso)


# ---------------------------------------------------------------------------
# start, timer and priority
# ---------------------------------------------------------------------------


async def test_start_sets_current_target(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """On start every room gets its current target (look-back to yesterday 22:00)."""
    set_climate(hass, WOHNZIMMER, temperature=20.0, preset_mode="none")
    entry = await setup_heizplan()

    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]
    decision = coordinator_of(entry).decisions[WOHNZIMMER]
    assert decision.reason == "schedule"
    assert decision.executed
    assert decision.actions


async def test_start_waits_for_home_assistant_started(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Set up during startup, the first evaluation waits for 'started'."""
    set_climate(hass, WOHNZIMMER)
    hass.set_state(CoreState.starting)
    await setup_heizplan()
    assert climate_calls.all() == []

    hass.set_state(CoreState.running)
    hass.bus.async_fire("homeassistant_started")
    await hass.async_block_till_done()
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]


async def test_timer_fires_at_next_slot(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """One exact timer: nothing before 06:00, the new slot at 06:00, re-planned for 22:00."""
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    assert climate_calls.all() == []
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.at == local("2026-12-10T06:00:00+01:00")
    assert coordinator.scheduler.next_change.entity_id == WOHNZIMMER

    await advance(hass, frozen, "2026-12-10T05:59:59+01:00")
    assert climate_calls.all() == []

    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 21.0)]
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.at == local("2026-12-10T22:00:00+01:00")

    climate_calls.clear()
    await advance(hass, frozen, "2026-12-10T22:00:00+01:00")
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]


async def test_timer_only_touches_due_rooms(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A slot change of one room does not re-set another room (like the package's tick)."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, temperature=19.0)
    await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: room({"t": "05:00", "temp": 23.0})},
        order=[BAD, WOHNZIMMER],
    )
    assert climate_calls.all() == [(BAD, "temp", 23.0)]
    climate_calls.clear()
    # someone turned the bathroom down while the window was open (not a manual change)
    set_climate(hass, BAD, temperature=18.0, window_open=True)
    set_climate(hass, BAD, temperature=18.0, window_open=True)

    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 21.0)]


async def test_midnight_refresh_clears_expired_overrides(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """The daily refresh re-plans and drops expired overrides without setting anything."""
    set_climate(hass, WOHNZIMMER, temperature=21.0)
    entry = await setup_heizplan({WOHNZIMMER: room({"t": "04:00", "temp": 21.0})})
    coordinator = coordinator_of(entry)
    # an override that has no timer of its own (e.g. left over by an import)
    coordinator.data.overrides[BAD] = Override.from_dict(
        {"since": "2026-12-10T09:00:00+01:00", "until": "2026-12-10T10:00:00+01:00"}
    )
    await advance(hass, frozen, "2026-12-10T23:59:59+01:00")
    assert BAD in coordinator.data.overrides
    await advance(hass, frozen, "2026-12-11T00:00:00+01:00")
    assert BAD not in coordinator.data.overrides
    assert climate_calls.all() == []
    assert coordinator.history[-1]["event"] == "override_expired"


@pytest.mark.parametrize(
    ("data", "expected"),
    [
        pytest.param({}, [(WOHNZIMMER, "preset", "sleep")], id="weekday"),
        pytest.param(
            {"away": True},
            [(WOHNZIMMER, "preset", "away")],
            id="away",
        ),
        pytest.param(
            {
                "away": True,
                "absences": [
                    {
                        "id": "a1",
                        "start": "2026-12-09T08:00",
                        "end": "2026-12-12T18:00",
                        "temp": 16.0,
                        "temps": {WOHNZIMMER: 15.5},
                    }
                ],
            },
            [(WOHNZIMMER, "temp", 15.5)],
            id="absence_beats_away",
        ),
        pytest.param(
            {
                "away": True,
                "overrides": {
                    WOHNZIMMER: {
                        "since": "2026-12-10T04:00:00+01:00",
                        "until": "2026-12-10T09:00:00+01:00",
                        "kind": "manual",
                    }
                },
            },
            [],
            id="override_beats_everything",
        ),
    ],
)
async def test_priority(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
    expected: list[tuple[str, str, Any]],
) -> None:
    """Override → absence → away → schedule, end to end."""
    set_climate(hass, WOHNZIMMER, temperature=20.0, preset_mode="none")
    await setup_heizplan(**data)
    assert climate_calls.all() == expected


async def test_exception_and_holiday_plan(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A date exception beats the weekday plan; holidays are passed to the engine."""
    plan = room({"t": "04:00", "temp": 20.5})
    plan["exceptions"] = {"2026-12-10": [{"t": "04:30", "temp": 22.0}]}
    plan["days"][6] = [{"t": "04:00", "temp": 19.0}]  # Sunday
    set_climate(hass, WOHNZIMMER, temperature=18.0)
    entry = await setup_heizplan({WOHNZIMMER: plan, BAD: room({"t": "04:00", "temp": 20.5})})
    assert (WOHNZIMMER, "temp", 22.0) in climate_calls.all()

    coordinator = coordinator_of(entry)
    coordinator.holiday_calendar.holidays = {datetime.fromisoformat("2026-12-10").date(): "Test"}
    coordinator.data.settings.holidays = True
    del coordinator.data.rooms[WOHNZIMMER].exceptions[datetime.fromisoformat("2026-12-10").date()]
    climate_calls.clear()
    await coordinator.async_evaluate([WOHNZIMMER])
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 19.0)]


async def test_absence_start_evaluates_all_rooms(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """The start of a planned absence is a switching point for every room."""
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN},
        absences=[{"id": "a1", "start": "2026-12-10T05:30", "end": "2026-12-11T05:30"}],
    )
    assert climate_calls.all() == []
    await advance(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert sorted(climate_calls.all()) == [
        (BAD, "preset", "none"),
        (BAD, "temp", 16.0),
        (WOHNZIMMER, "preset", "none"),
        (WOHNZIMMER, "temp", 16.0),
    ]


async def test_disabled_plan_and_inactive(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Paused rooms and the master switch off leave the thermostats alone."""
    set_climate(hass, WOHNZIMMER)
    set_climate(hass, BAD)
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: {**DEFAULT_PLAN, "enabled": False}}, active=False
    )
    assert climate_calls.all() == []
    # decided (the card shows the status) but nothing to do
    decisions = coordinator_of(entry).decisions
    assert (decisions[WOHNZIMMER].status, decisions[BAD].status) == (
        RoomStatus.PLAN,
        RoomStatus.PAUSED,
    )
    assert decisions[WOHNZIMMER].actions == ()
    assert not decisions[WOHNZIMMER].executed

    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.heizplan_aktiv"}, blocking=True
    )
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]
    assert coordinator_of(entry).decisions[BAD].reason == "disabled"


async def test_unavailable_room_is_skipped_and_caught_up(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Unavailable thermostats are skipped and set as soon as they are back."""
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    entry = await setup_heizplan()
    assert climate_calls.all() == []
    assert coordinator_of(entry).decisions[WOHNZIMMER].reason == "unavailable"

    set_climate(hass, WOHNZIMMER)
    await hass.async_block_till_done()
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]


async def test_climate_error_is_logged_once_and_others_continue(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A failing thermostat does not stop the others; the warning is not repeated."""
    calls = async_mock_service(
        hass, "climate", "set_preset_mode", raise_exception=HomeAssistantError("offline")
    )
    temps = async_mock_service(hass, "climate", "set_temperature")
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    set_climate(hass, BAD, preset_mode="none", temperature=18.0)
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: room({"t": "04:00", "temp": 22.0})},
        order=[WOHNZIMMER, BAD],
    )
    assert len(calls) == 1
    assert [c.data["temperature"] for c in temps] == [22.0]
    warnings = [
        r for r in caplog.records if r.levelno == logging.WARNING and "offline" in r.message
    ]
    assert len(warnings) == 1

    caplog.clear()
    await coordinator_of(entry).async_evaluate([WOHNZIMMER])
    assert len(calls) == 2
    assert not [
        r for r in caplog.records if r.levelno == logging.WARNING and "offline" in r.message
    ]
    assert coordinator_of(entry).history[-1]["event"] == "error"


async def test_unexpected_climate_error_keeps_others_and_timer(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Any exception of a climate call is logged; other rooms and the timer go on."""
    async_mock_service(hass, "climate", "set_preset_mode", raise_exception=RuntimeError("boom"))
    temps = async_mock_service(hass, "climate", "set_temperature")
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    set_climate(hass, BAD, preset_mode="none", temperature=18.0)
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: room({"t": "04:00", "temp": 22.0})},
        order=[WOHNZIMMER, BAD],
    )
    assert [c.data["temperature"] for c in temps] == [22.0]
    coordinator = coordinator_of(entry)
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.at == local("2026-12-10T06:00:00+01:00")
    assert any(r.exc_info and "boom" in str(r.exc_info[1]) for r in caplog.records)
    assert [h["event"] for h in coordinator.history if h["entity_id"] == WOHNZIMMER][-1] == (
        "error"
    )


async def test_unexpected_evaluation_error_still_replans(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """An error while deciding one room skips that room only; the timer is set anyway."""
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    set_climate(hass, BAD, preset_mode="eco")
    original = HeizplanCoordinator._async_evaluate_room

    async def failing(self: HeizplanCoordinator, entity_id: str, *args: Any, **kwargs: Any) -> None:
        if entity_id == WOHNZIMMER:
            raise RuntimeError("engine broke")
        await original(self, entity_id, *args, **kwargs)

    with patch.object(HeizplanCoordinator, "_async_evaluate_room", failing):
        entry = await setup_heizplan(
            {WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN}, order=[WOHNZIMMER, BAD]
        )
    assert climate_calls.all() == [(BAD, "preset", "sleep")]
    coordinator = coordinator_of(entry)
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.at == local("2026-12-10T06:00:00+01:00")
    assert any("engine broke" in r.getMessage() or r.exc_info for r in caplog.records)


async def test_climate_call_timeout(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A climate call that hangs is given up after 30 s; the next room is set."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="none", temperature=22.0)
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: room({"t": "04:00", "temp": 22.0})},
        order=[WOHNZIMMER, BAD],
    )
    coordinator = coordinator_of(entry)
    assert climate_calls.all() == []
    hang = asyncio.Event()

    async def stuck(call: ServiceCall) -> None:
        await hang.wait()

    hass.services.async_register("climate", "set_preset_mode", stuck)
    set_climate(hass, WOHNZIMMER, preset_mode="eco", context=coordinator.writer.new_context())
    set_climate(hass, BAD, temperature=18.0, context=coordinator.writer.new_context())
    task = hass.async_create_task(coordinator.async_evaluate())
    await asyncio.sleep(0)
    await asyncio.sleep(0)
    assert not task.done()

    frozen.tick(31)
    async_fire_time_changed(hass)
    await task
    hang.set()
    assert climate_calls.all() == [(BAD, "temp", 22.0)]
    errors = [h for h in coordinator.history if h["event"] == "error"]
    assert errors[-1]["entity_id"] == WOHNZIMMER
    assert "30 s" in errors[-1]["error"]
    assert any(r.levelno == logging.WARNING and WOHNZIMMER in r.message for r in caplog.records)


# ---------------------------------------------------------------------------
# observe mode
# ---------------------------------------------------------------------------


async def test_observe_mode_records_without_acting(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Observe mode never calls a climate action but records what it would do."""
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    coordinator = coordinator_of(entry)

    assert climate_calls.all() == []
    decision = coordinator.decisions[WOHNZIMMER]
    assert decision.actions
    assert not decision.executed
    assert decision.actions == ("set_preset_mode:sleep",)
    assert coordinator.history[-1]["event"] == "would_set"

    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert climate_calls.all() == []
    assert coordinator.decisions[WOHNZIMMER].target is not None


async def test_observe_mode_deviations(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A room counts as deviating once its target applied for 3 minutes."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan(mode=Mode.OBSERVE)
    sensor = "sensor.heizplan_abweichungen"
    assert hass.states.get(sensor).state == "0"  # type: ignore[union-attr]

    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    # the package has not switched yet: still within the grace period
    assert hass.states.get(sensor).state == "0"  # type: ignore[union-attr]
    await advance(hass, frozen, "2026-12-10T06:03:00+01:00")
    state = hass.states.get(sensor)
    assert state is not None
    assert state.state == "1"
    assert state.attributes["rooms"][0]["entity_id"] == WOHNZIMMER
    assert state.attributes["rooms"][0]["target"] == 21.0

    # the package catches up
    legacy = Context()
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on", context=legacy)
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=21.0, context=legacy)
    await hass.async_block_till_done()
    assert hass.states.get(sensor).state == "0"  # type: ignore[union-attr]


async def test_irrelevant_thermostat_updates_write_nothing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Current temperature updates (every few seconds) do not touch the entities."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", current_temperature=19.0)
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    coordinator = coordinator_of(entry)
    await advance(hass, frozen, "2026-12-10T05:03:01+01:00")
    notified: list[ChangeKind] = []
    coordinator.async_add_listener(notified.append)

    for value in (19.1, 19.2, 19.3):
        set_climate(hass, WOHNZIMMER, preset_mode="sleep", current_temperature=value)
        await hass.async_block_till_done()
    assert notified == []

    # relevant, but the deviation result stays the same: no update either
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", call_for_heat=False)
    await hass.async_block_till_done()
    assert notified == []

    # the window opens and Better Thermostat leaves the target: a new deviation
    set_climate(hass, WOHNZIMMER, preset_mode="eco", window_open=True)
    await hass.async_block_till_done()
    # the open window (room watch) and the new deviation
    assert sorted(notified, key=lambda k: k.value) == [ChangeKind.STATE, ChangeKind.DECISIONS]
    assert list(coordinator.deviation_tracker.deviations) == [WOHNZIMMER]


async def test_observe_mode_manual_change_is_not_stored(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Observe mode only logs manual changes; the package stores its own override."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_legacy(hass, {WOHNZIMMER: LEGACY_PLAN})
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    coordinator = coordinator_of(entry)

    # the package's own change (context of its control automation) is no manual change
    legacy = Context()
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on", context=legacy)
    set_climate(hass, WOHNZIMMER, preset_mode="eco", context=legacy)
    await hass.async_block_till_done()
    assert coordinator.history[-1]["event"] == "legacy_change"

    set_climate(hass, WOHNZIMMER, preset_mode="eco", temperature=23.0)
    await hass.async_block_till_done()
    manual = [h for h in coordinator.history if h["event"] == "manual_change"]
    assert manual == [
        {
            "time": "2026-12-10T04:00:00+00:00",
            "entity_id": WOHNZIMMER,
            "event": "manual_change",
            "until": "2026-12-10T06:00:00+01:00",
            "stored": False,
        }
    ]
    assert coordinator.data.overrides == {}

    # the package stores its override; the mirror takes it over
    set_legacy(
        hass,
        {WOHNZIMMER: LEGACY_PLAN},
        overrides={
            WOHNZIMMER: {"seit": "2026-12-10T05:00:00+01:00", "bis": "2026-12-10T06:00:00+01:00"}
        },
    )
    await hass.async_block_till_done()
    assert coordinator.decisions[WOHNZIMMER].reason == "override"

    await advance(hass, frozen, "2026-12-10T05:10:00+01:00")
    stored = hass_storage.get("heizplan", {}).get("data", {})
    assert stored.get("overrides", {}) == {}
    assert coordinator.data.overrides == {}
    assert climate_calls.all() == []
    assert coordinator.deviation_tracker.deviations == {}

    # the package's override expires with the next slot
    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert coordinator.decisions[WOHNZIMMER].reason == "schedule"


async def test_observe_mode_decides_from_package_data(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Plans, settings, holidays and switches come from the package, not from storage."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    plan = legacy_plan({"t": "04:00", "temp": 19.0})
    set_legacy(hass, {WOHNZIMMER: plan, BAD: plan})
    entry = await setup_heizplan(mode=Mode.OBSERVE)  # own data: DEFAULT_PLAN, Wohnzimmer only
    coordinator = coordinator_of(entry)
    assert coordinator.decisions[WOHNZIMMER].target == Target(temperature=19.0)
    assert coordinator.decisions[BAD].target == Target(temperature=19.0)
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.at == local("2026-12-11T04:00:00+01:00")

    # holiday Friday: the package's holiday plan applies
    set_legacy(
        hass,
        {WOHNZIMMER: plan, BAD: plan},
        einstellungen={"feiertage": True, "feiertage_wie": 6},
        feiertage={"2026-12-11": "Testfeiertag", "kaputt": "ignoriert"},
    )
    await hass.async_block_till_done()
    assert coordinator.decision_inputs().holidays == {date(2026, 12, 11)}

    # away and master switch follow the package's input_booleans
    hass.states.async_set(LEGACY_AWAY_ENTITY, "on")
    await hass.async_block_till_done()
    assert coordinator.decisions[WOHNZIMMER].reason == "away"
    assert coordinator.decisions[WOHNZIMMER].target == Target(preset="away")
    assert coordinator.data.away is False  # own switch untouched
    hass.states.async_set(LEGACY_ACTIVE_ENTITY, "off")
    await hass.async_block_till_done()
    assert coordinator.snapshot().observe is not None
    assert coordinator.snapshot().observe["active"] is False
    assert coordinator.snapshot().observe["away"] is True
    assert coordinator.decision_inputs().data.active is False
    assert coordinator.data.active is True
    assert coordinator.deviation_tracker.deviations == {}

    assert climate_calls.all() == []
    stored = hass_storage["heizplan"]["data"]
    assert list(stored["rooms"]) == [WOHNZIMMER]  # own data untouched


async def test_observe_mode_without_package_uses_own_data(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Without the package's storage sensor the own data is used, and diagnostics say so."""
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    coordinator = coordinator_of(entry)
    assert coordinator.decisions[WOHNZIMMER].target == Target(preset="sleep")
    assert coordinator.snapshot().observe == {
        "source": "own_data",
        "active": None,
        "away": None,
        "warnings": [],
    }

    # the package appears (or comes back): its data is used from now on
    set_legacy(hass, {WOHNZIMMER: legacy_plan({"t": "04:00", "temp": 19.0}), "light.x": {}})
    await hass.async_block_till_done()
    assert coordinator.decisions[WOHNZIMMER].target == Target(temperature=19.0)
    observe = coordinator.snapshot().observe
    assert observe["source"] == "legacy"
    assert (observe["active"], observe["away"]) == (True, False)
    assert observe["warnings"] == ["light.x: not a climate entity, skipped"]

    hass.states.async_set(LEGACY_STORAGE_ENTITY, "unavailable")
    await hass.async_block_till_done()
    assert coordinator.decisions[WOHNZIMMER].target == Target(preset="sleep")


# ---------------------------------------------------------------------------
# YAML package still active
# ---------------------------------------------------------------------------


async def test_control_mode_waits_while_package_automation_is_on(
    hass: HomeAssistant,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Both controlling in parallel would fight: Heizplan waits and raises a repair."""
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on")
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)

    assert climate_calls.all() == []
    decision = coordinator.decisions[WOHNZIMMER]
    assert decision.actions
    assert not decision.executed
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_ACTIVE)
    assert issue is not None
    assert issue.severity is ir.IssueSeverity.WARNING
    assert issue.translation_placeholders == {"entity_id": LEGACY_CONTROL_AUTOMATION}

    # boost does not touch the thermostat either; the warning is logged once
    await coordinator.async_boost(WOHNZIMMER, 10, 23.0)
    await coordinator.async_evaluate()
    await coordinator.async_reset_override(WOHNZIMMER)
    assert climate_calls.all() == []
    warnings = [r for r in caplog.records if LEGACY_CONTROL_AUTOMATION in r.getMessage()]
    assert len(warnings) == 1

    # the package's automation is switched off: Heizplan takes over
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "off")
    await hass.async_block_till_done()
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_ACTIVE) is None
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]

    # switched on again: the repair is back
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on")
    await hass.async_block_till_done()
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_ACTIVE) is not None
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_ACTIVE) is None


async def test_boost_requested_while_package_blocks_is_applied_later(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A boost asked for while the package's automation is on is set once it is off."""
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    await coordinator.async_boost(WOHNZIMMER, 30, 23.0)
    await coordinator.async_boost(BAD, 5, None)
    assert climate_calls.all() == []

    await advance(hass, frozen, "2026-12-10T05:10:00+01:00")  # the boost of BAD has ended
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "off")
    await hass.async_block_till_done()
    # Bad is already at its plan (sleep): only the running boost is applied
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 23.0)]
    assert coordinator.decisions[WOHNZIMMER].reason == "override"


async def test_unblock_seen_by_an_evaluation_is_not_swallowed(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """If the writer's listener missed the switch-off, the next evaluation reports it."""
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    with patch.object(ClimateWriter, "_async_on_legacy_change", callback(lambda _self, _e: None)):
        entry = await setup_heizplan()
        coordinator = coordinator_of(entry)
        await coordinator.async_boost(WOHNZIMMER, 30, 23.0)
        assert climate_calls.all() == []

        hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "off")  # listener misses it
        await hass.async_block_till_done()
        assert coordinator.writer.blocking

        await coordinator.async_evaluate()
        await hass.async_block_till_done()
    assert not coordinator.writer.blocking
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "none"), (WOHNZIMMER, "temp", 23.0)]


async def test_package_automation_ignored_in_observe_mode(
    hass: HomeAssistant,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Observe mode runs next to the package on purpose: no repair."""
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "on")
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    await setup_heizplan(mode=Mode.OBSERVE)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_LEGACY_ACTIVE) is None


async def test_package_change_is_never_manual_in_control_mode(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A change made by the package's automation is no manual change in control mode too."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    legacy = Context()
    hass.states.async_set(LEGACY_CONTROL_AUTOMATION, "off", context=legacy)
    set_climate(hass, WOHNZIMMER, preset_mode="eco", context=legacy)
    await hass.async_block_till_done()
    coordinator = coordinator_of(entry)
    assert coordinator.data.overrides == {}
    assert any(h["event"] == "legacy_change" for h in coordinator.history)


# ---------------------------------------------------------------------------
# manual changes (control mode)
# ---------------------------------------------------------------------------


async def test_own_changes_are_not_manual(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """State changes carrying our own context are ignored."""
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="none")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]
    own = climate_calls.calls[0].context
    assert coordinator.writer.is_own_context(own)

    # Better Thermostat writes again later with the same context
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", temperature=17.0, context=own)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}


@pytest.mark.parametrize(
    ("settings", "until"),
    [
        pytest.param({}, "2026-12-10T06:00:00+01:00", id="next_slot"),
        pytest.param(
            {"override_mode": "duration", "override_hours": 2.5},
            "2026-12-10T07:30:00+01:00",
            id="duration",
        ),
        pytest.param({"override_mode": "unlimited"}, None, id="unlimited"),
    ],
)
async def test_manual_change_creates_override(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
    settings: dict[str, Any],
    until: str | None,
) -> None:
    """A manual change is kept until the next slot, for a duration or until reset."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(settings=settings)
    coordinator = coordinator_of(entry)

    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=23.0)
    await hass.async_block_till_done()
    override = coordinator.data.overrides[WOHNZIMMER]
    assert override.kind is OverrideKind.MANUAL
    assert override.since == local("2026-12-10T05:00:00+01:00")
    assert override.until == (local(until) if until else None)
    assert coordinator.decisions[WOHNZIMMER].reason == "override"

    await coordinator.async_save()
    assert WOHNZIMMER in hass_storage["heizplan"]["data"]["overrides"]


async def test_manual_override_expires_with_next_slot(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """At the next slot the override ends and the plan is set again."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=23.0)
    await hass.async_block_till_done()

    await advance(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert coordinator_of(entry).data.overrides == {}
    assert climate_calls.all() == [(WOHNZIMMER, "temp", 21.0)]


@pytest.mark.parametrize(
    ("old", "new"),
    [
        pytest.param({"window_open": False}, {"window_open": True}, id="window_opened"),
        pytest.param({"window_open": True}, {"window_open": True}, id="window_open"),
        pytest.param({"call_for_heat": True}, {"call_for_heat": False}, id="call_for_heat"),
        pytest.param({"state": "heat"}, {"state": "off"}, id="hvac_mode"),
        pytest.param({}, {"temperature": 20.0, "current_temperature": 19.5}, id="no_target"),
    ],
)
async def test_better_thermostat_changes_are_not_manual(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    old: dict[str, Any],
    new: dict[str, Any],
) -> None:
    """Window, call_for_heat and hvac changes of Better Thermostat are never manual."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", **old)
    entry = await setup_heizplan()
    changed = {"temperature": 23.0, **new} if "temperature" not in new else new
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", **changed)
    await hass.async_block_till_done()
    assert coordinator_of(entry).data.overrides == {}


async def test_no_manual_change_while_inactive_or_paused(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Changes are not recorded while the master switch is off or the plan paused."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: {**DEFAULT_PLAN, "enabled": False}}
    )
    coordinator = coordinator_of(entry)
    set_climate(hass, BAD, temperature=25.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}

    await coordinator.async_set_active(False)
    set_climate(hass, WOHNZIMMER, temperature=25.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}


@pytest.mark.settle_delay
async def test_no_manual_change_during_startup(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Better Thermostat restoring its values at startup is no manual change.

    Changes count as manual only 90 s after Home Assistant has started; a
    thermostat coming back online is still caught up at once.
    """
    climate_calls.update_state = True
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    hass.states.async_set(BAD, STATE_UNAVAILABLE)
    hass.set_state(CoreState.starting)
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN}, settings={"override_mode": "unlimited"}
    )
    coordinator = coordinator_of(entry)

    # Better Thermostat restores an old target while Home Assistant starts
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=19.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}

    # coming back online is caught up immediately (even before 'started')
    set_climate(hass, BAD, preset_mode="none")
    await hass.async_block_till_done()
    assert (BAD, "preset", "sleep") in climate_calls.all()

    hass.set_state(CoreState.running)
    hass.bus.async_fire("homeassistant_started")
    await hass.async_block_till_done()
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=19.5)
    await hass.async_block_till_done()
    await advance(hass, frozen, "2026-12-10T05:01:29+01:00")
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=19.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}

    await advance(hass, frozen, "2026-12-10T05:01:30+01:00")
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=23.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides[WOHNZIMMER].kind is OverrideKind.MANUAL


@pytest.mark.settle_delay
async def test_no_manual_change_right_after_reload(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Loaded while Home Assistant runs, the settle delay starts at setup."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=19.0)
    await hass.async_block_till_done()
    assert coordinator.data.overrides == {}

    await advance(hass, frozen, "2026-12-10T05:01:30+01:00")
    set_climate(hass, WOHNZIMMER, preset_mode="none", temperature=23.0)
    await hass.async_block_till_done()
    assert WOHNZIMMER in coordinator.data.overrides

    # unloading cancels a pending settle timer
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await advance(hass, frozen, "2026-12-10T05:05:00+01:00")


async def test_unavailable_transitions_are_not_manual(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Going offline is not a manual change."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    hass.states.async_remove(WOHNZIMMER)
    await hass.async_block_till_done()
    assert coordinator_of(entry).data.overrides == {}


# ---------------------------------------------------------------------------
# switches
# ---------------------------------------------------------------------------


async def test_switches_persist_and_away_re_evaluates(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Both switches are stored; switching away re-evaluates every room."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    assert hass.states.get("switch.heizplan_aktiv").state == "on"  # type: ignore[union-attr]
    assert hass.states.get("switch.heizplan_abwesend").state == "off"  # type: ignore[union-attr]

    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.heizplan_abwesend"}, blocking=True
    )
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "away")]
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.heizplan_aktiv"}, blocking=True
    )
    assert hass.states.get("switch.heizplan_aktiv").state == "off"  # type: ignore[union-attr]
    assert hass.states.get("switch.heizplan_abwesend").state == "on"  # type: ignore[union-attr]

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass_storage["heizplan"]["data"]["active"] is False
    assert hass_storage["heizplan"]["data"]["away"] is True
    assert hass.states.get("switch.heizplan_aktiv").state == "off"  # type: ignore[union-attr]
    assert hass.states.get("switch.heizplan_abwesend").state == "on"  # type: ignore[union-attr]

    climate_calls.clear()
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.heizplan_abwesend"}, blocking=True
    )
    assert climate_calls.all() == []  # inactive
    set_climate(hass, WOHNZIMMER, preset_mode="away")
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.heizplan_aktiv"}, blocking=True
    )
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]


async def test_sensors(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Next change and mode sensors."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    await setup_heizplan()
    state = hass.states.get("sensor.heizplan_nachster_wechsel")
    assert state is not None
    assert state.state == "2026-12-10T05:00:00+00:00"
    assert state.attributes["thermostat"] == WOHNZIMMER
    assert state.attributes["target"] == 21.0
    mode = hass.states.get("sensor.heizplan_betriebsart")
    assert mode is not None
    assert mode.state == "control"
    assert mode.attributes["options"] == ["observe", "control"]


async def test_next_change_without_plan_or_with_absence(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Nothing planned: unknown; an absence boundary has no single room."""
    entry = await setup_heizplan({})
    state = hass.states.get("sensor.heizplan_nachster_wechsel")
    assert state is not None
    assert state.state == "unknown"
    assert state.attributes == {
        "thermostat": None,
        "target": None,
        "device_class": "timestamp",
        "friendly_name": "Heizplan Nächster Wechsel",
    }
    coordinator = coordinator_of(entry)
    coordinator.data.absences = [
        Absence.from_dict({"id": "x", "start": "2026-12-10T05:30", "end": "2026-12-10T08:00"})
    ]
    await coordinator.async_evaluate()
    assert coordinator.scheduler.next_change is not None
    assert coordinator.scheduler.next_change.entity_id is None


async def test_diagnostic_sensors(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Mode and deviations are diagnostic entities; the next change is not."""
    await setup_heizplan()
    categories = {
        entity_id: entity_registry.async_get(entity_id).entity_category  # type: ignore[union-attr]
        for entity_id in (
            "sensor.heizplan_betriebsart",
            "sensor.heizplan_abweichungen",
            "sensor.heizplan_nachster_wechsel",
        )
    }
    assert categories == {
        "sensor.heizplan_betriebsart": EntityCategory.DIAGNOSTIC,
        "sensor.heizplan_abweichungen": EntityCategory.DIAGNOSTIC,
        "sensor.heizplan_nachster_wechsel": None,
    }


async def test_listeners_get_the_kind_of_change(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Listeners are only called for the kinds they asked for, with what changed."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    rooms: list[ChangeKind] = []
    everything: list[ChangeKind] = []
    coordinator.async_add_listener(rooms.append, ChangeKind.ROOMS)
    remove = coordinator.async_add_listener(everything.append)

    await coordinator.async_set_away(True)
    assert rooms == []
    assert everything == [ChangeKind.STATE | ChangeKind.DECISIONS]

    await coordinator.async_set_plan(BAD, RoomPlan.from_dict(DEFAULT_PLAN))
    assert rooms == [ChangeKind.ROOMS | ChangeKind.DECISIONS]

    # the new room has no thermostat state: the room watch reports it unreachable
    assert everything[1:] == [ChangeKind.STATE, ChangeKind.ROOMS | ChangeKind.DECISIONS]

    remove()
    await coordinator.async_set_away(False)
    assert len(everything) == 3


def record_notifications(
    coordinator: HeizplanCoordinator,
) -> list[tuple[ChangeKind, frozenset[str] | None]]:
    """All notifications of the coordinator as (kind, rooms)."""
    seen: list[tuple[ChangeKind, frozenset[str] | None]] = []
    coordinator.async_add_room_listener(lambda kind, ids: seen.append((kind, ids)))
    return seen


async def test_notification_names_evaluated_and_expired_rooms(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A change tells which rooms it is about: evaluated rooms plus rooms whose override ended."""
    set_climate(hass, WOHNZIMMER, temperature=21.0)
    set_climate(hass, BAD, temperature=20.0)
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    seen = record_notifications(coordinator)

    await coordinator.async_evaluate([WOHNZIMMER], reason="test")
    assert seen[-1][1] == {WOHNZIMMER}

    # the override of the other room ran out unnoticed: it is part of the change
    coordinator.data.overrides[BAD] = Override.from_dict(
        {"since": "2026-12-10T03:00:00+01:00", "until": "2026-12-10T04:00:00+01:00"}
    )
    await coordinator.async_evaluate([WOHNZIMMER], reason="test")
    assert seen[-1][1] == {WOHNZIMMER, BAD}

    await coordinator.async_evaluate(reason="test")
    assert seen[-1][1] is None


async def test_notification_names_rooms_whose_deviation_changed(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    seen = record_notifications(coordinator)

    # the thermostat of the bath is changed by Better Thermostat (window open: not manual)
    # and does not follow: after the grace period it deviates
    set_climate(hass, BAD, preset_mode="eco", window_open=True)
    await advance(hass, frozen, "2026-12-10T05:04:00+01:00")
    assert coordinator.deviation_tracker.deviations.keys() == {BAD}
    assert seen[-1] == (ChangeKind.DECISIONS, frozenset({BAD}))


async def test_midnight_refresh_notifies_all_rooms(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, temperature=21.0)
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN})
    seen = record_notifications(coordinator_of(entry))
    await advance(hass, frozen, "2026-12-11T00:00:00+01:00")
    assert seen[-1][1] is None


async def test_pausing_and_resuming_a_room(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """``async_set_room_enabled`` tells ROOMS listeners which room; resuming sets the target."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    seen: list[tuple[ChangeKind, frozenset[str] | None]] = []
    coordinator.async_add_room_listener(lambda k, ids: seen.append((k, ids)), ChangeKind.ROOMS)
    climate_calls.clear()

    await coordinator.async_set_room_enabled(WOHNZIMMER, False)
    assert not coordinator.data.rooms[WOHNZIMMER].enabled
    assert coordinator.data.rooms[BAD].enabled
    assert seen == [(ChangeKind.ROOMS | ChangeKind.DECISIONS, frozenset({WOHNZIMMER}))]

    await coordinator.async_set_room_enabled(WOHNZIMMER, False)  # unchanged: nothing happens
    assert len(seen) == 1

    with pytest.raises(ServiceValidationError) as err:
        await coordinator.async_set_room_enabled("climate.unknown", False)
    assert err.value.translation_key == "no_plan"

    set_climate(hass, WOHNZIMMER, preset_mode="eco", window_open=True)  # not manual
    await coordinator.async_set_room_enabled(WOHNZIMMER, True)
    assert climate_calls.all() == [(WOHNZIMMER, "preset", "sleep")]
    assert seen[-1] == (ChangeKind.ROOMS | ChangeKind.DECISIONS, frozenset({WOHNZIMMER}))


async def test_decisions_carry_the_status_and_whether_a_boost_is_possible(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    set_climate(hass, BAD, preset_mode="sleep")
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: {**DEFAULT_PLAN, "enabled": False}}
    )
    coordinator = coordinator_of(entry)

    plan = coordinator.decisions[WOHNZIMMER]
    assert plan.status is RoomStatus.PLAN
    assert plan.can_boost
    assert plan.next_at == local("2026-12-10T06:00:00+01:00")
    assert plan.next_target == Target(temperature=21.0)
    assert coordinator.decisions[BAD].status is RoomStatus.PAUSED
    assert not coordinator.decisions[BAD].can_boost

    until = await coordinator.async_boost(WOHNZIMMER, 30, None)
    boost = coordinator.decisions[WOHNZIMMER]
    assert (boost.status, boost.until, boost.can_boost) == (RoomStatus.BOOST, until, False)

    # the thermostat drops out: the status follows at once, not with the next evaluation
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    offline = coordinator.decisions[WOHNZIMMER]
    assert (offline.reason, offline.status, offline.can_boost) == (
        Reason.UNAVAILABLE,
        RoomStatus.OFFLINE,
        False,
    )
    assert offline.as_dict()["status"] == "offline"


async def test_observe_mode_cannot_boost(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(mode=Mode.OBSERVE)
    assert not coordinator_of(entry).decisions[WOHNZIMMER].can_boost
