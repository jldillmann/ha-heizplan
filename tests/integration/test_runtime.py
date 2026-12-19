"""Building blocks of the runtime: timers and the component base."""

from __future__ import annotations

from datetime import datetime, timedelta
from unittest.mock import MagicMock

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.runtime import (
    ChangeKind,
    ChangeNotifier,
    ComponentBase,
    FailureStreak,
    Timer,
    outdoor_temperature,
    state_number,
)
from custom_components.heizplan.settings import Settings

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate


async def test_timer_fires_once_and_can_be_rearmed(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    fired: list[datetime] = []
    timer = Timer(hass, fired.append)
    assert not timer.armed

    timer.after(timedelta(minutes=5))
    assert timer.armed
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(fired) == 1
    assert not timer.armed

    # re-arming replaces the pending firing; an action given to ``at`` replaces the callback
    other: list[datetime] = []
    timer.after(timedelta(minutes=1))
    timer.at(dt_util.utcnow() + timedelta(minutes=2), other.append)
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(fired) == 1
    assert len(other) == 1

    timer.after(timedelta(minutes=1))
    timer.cancel()
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(other) == 1


async def test_timer_without_action_is_harmless(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    timer = Timer(hass)
    timer.after(timedelta(seconds=1))
    freezer.tick(timedelta(seconds=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert not timer.armed


async def test_component_base_stops_what_it_tracks(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    coordinator = MagicMock()
    coordinator.hass = hass
    events: list[str] = []

    class Probe(ComponentBase):
        def on_start(self) -> None:
            events.append("start")
            self.track(lambda: events.append("unsub"))
            self.pending = self.timer(lambda _now: events.append("fired"))

        def on_started(self) -> None:
            events.append("started")

        def on_stop(self) -> None:
            events.append("stop")

    probe = Probe(coordinator)
    await probe.async_start()
    await hass.async_block_till_done()
    assert events[:2] == ["start", "started"]  # Home Assistant already runs
    probe.pending.after(timedelta(minutes=1))

    probe.async_stop()
    assert events[-2:] == ["unsub", "stop"]
    assert not probe.pending.armed
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert "fired" not in events


async def test_track_rooms_follows_planned_thermostats(hass: HomeAssistant) -> None:
    """``track_rooms`` follows rooms minus orphaned (and extras), re-subscribes, releases."""
    notifier = ChangeNotifier()
    coordinator = MagicMock()
    coordinator.hass = hass
    coordinator.data.rooms = {"climate.a": None, "climate.b": None}
    coordinator.registry.orphaned = {"climate.b"}
    coordinator.async_add_listener = notifier.async_add_listener
    seen: list[str] = []
    extra = {"climate.x"}

    class Probe(ComponentBase):
        def on_start(self) -> None:
            self.track_rooms(
                lambda event: seen.append(event.data["entity_id"]), extra=lambda: extra
            )

    probe = Probe(coordinator)
    await probe.async_start()
    assert probe.tracked_rooms == {"climate.a", "climate.x"}
    for entity_id in ("climate.a", "climate.b", "climate.x"):
        hass.states.async_set(entity_id, "heat")
    await hass.async_block_till_done()
    assert sorted(seen) == ["climate.a", "climate.x"]

    # rooms change: re-subscribed
    coordinator.registry.orphaned = set()
    notifier.notify(ChangeKind.ROOMS)
    assert probe.tracked_rooms == {"climate.a", "climate.b", "climate.x"}
    # an extra that changes for other reasons is picked up on demand
    extra.clear()
    probe.retrack_rooms()
    assert probe.tracked_rooms == {"climate.a", "climate.b"}
    seen.clear()
    for entity_id in ("climate.a", "climate.b", "climate.x"):
        hass.states.async_set(entity_id, "off")
    await hass.async_block_till_done()
    assert sorted(seen) == ["climate.a", "climate.b"]

    # released on stop, rooms changes are no longer followed
    probe.async_stop()
    assert probe.tracked_rooms == frozenset()
    notifier.notify(ChangeKind.ROOMS)
    assert probe.tracked_rooms == frozenset()
    hass.states.async_set("climate.a", "heat")
    await hass.async_block_till_done()
    assert sorted(seen) == ["climate.a", "climate.b"]


async def test_room_watch_refreshes_once_per_rooms_change(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """``track_rooms`` and the room watch share one ROOMS listener (no double refresh)."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan()
    room_watch = entry.runtime_data.room_watch
    refresh = MagicMock(wraps=room_watch._refresh)
    room_watch._refresh = refresh
    entry.runtime_data.notify(ChangeKind.ROOMS)
    assert refresh.call_count == 1
    assert room_watch.tracked_rooms == {WOHNZIMMER}


async def test_failure_streak_raises_the_issue_by_count_or_time(
    hass: HomeAssistant, issue_registry: ir.IssueRegistry, freezer: FrozenDateTimeFactory
) -> None:
    def make() -> FailureStreak:
        return FailureStreak(
            hass,
            "unreachable_x",
            translation_key="climate_unreachable",
            placeholders=lambda error: {"error": error},
            after_failures=3,
        )

    streak = make()
    for _ in range(2):
        streak.failed("boom")
    assert streak.active
    assert issue_registry.async_get_issue(DOMAIN, "unreachable_x") is None
    streak.failed("boom")
    issue = issue_registry.async_get_issue(DOMAIN, "unreachable_x")
    assert issue is not None
    assert issue.translation_placeholders == {"error": "boom"}
    streak.succeeded()
    assert not streak.active
    assert issue_registry.async_get_issue(DOMAIN, "unreachable_x") is None

    # a failure ten minutes after the first one raises it too
    streak.failed("a")
    freezer.tick(timedelta(minutes=10))
    streak.failed("b")
    assert issue_registry.async_get_issue(DOMAIN, "unreachable_x") is not None

    # closed: issue removed, later failures are ignored
    streak.close()
    streak.failed("late")
    streak.failed("late")
    streak.failed("late")
    assert issue_registry.async_get_issue(DOMAIN, "unreachable_x") is None
    assert not streak.active


async def test_spawn_uses_entry_tasks_and_every_stops_with_the_component(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    coordinator = MagicMock()
    coordinator.hass = hass
    entry = coordinator.entry
    entry.async_create_task.side_effect = lambda hass, coro, name: hass.async_create_task(coro)
    entry.async_create_background_task.side_effect = lambda hass, coro, name: (
        hass.async_create_background_task(coro, name)
    )
    calls: list[str] = []

    async def action() -> None:
        calls.append("tick")

    probe = ComponentBase(coordinator)
    probe.spawn(action(), "normal")
    entry.async_create_task.assert_called_once()
    entry.async_create_background_task.assert_not_called()
    probe.spawn(action(), "background", background=True)
    entry.async_create_background_task.assert_called_once()
    await hass.async_block_till_done()
    assert calls == ["tick", "tick"]

    calls.clear()
    probe.every(timedelta(minutes=5), action)
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert calls == ["tick"]
    probe.async_stop()
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert calls == ["tick"]


async def test_state_number_reads_finite_numbers_only(hass: HomeAssistant) -> None:
    hass.states.async_set("sensor.a", " 21.5 ", {"temperature": 7, "bad": "nan"})
    assert state_number(hass, "sensor.a") == 21.5
    assert state_number(hass, "sensor.a", "temperature") == 7.0
    assert state_number(hass, "sensor.a", "bad") is None
    assert state_number(hass, "sensor.a", "missing") is None
    assert state_number(hass, "sensor.missing") is None
    for text in ("nan", "inf", "-Infinity", "unavailable", "unknown", "warm", ""):
        hass.states.async_set("sensor.b", text)
        assert state_number(hass, "sensor.b") is None, text


async def test_outdoor_temperature_ignores_nan_and_infinity(hass: HomeAssistant) -> None:
    settings = Settings(outdoor_sensor="sensor.aussen")
    assert outdoor_temperature(hass, Settings()) is None
    assert outdoor_temperature(hass, settings) is None  # no state yet
    hass.states.async_set("sensor.aussen", "-3.5")
    assert outdoor_temperature(hass, settings) == -3.5
    for text in ("nan", "inf", "-inf"):
        hass.states.async_set("sensor.aussen", text)
        assert outdoor_temperature(hass, settings) is None, text

    weather = Settings(outdoor_sensor="weather.home")
    hass.states.async_set("weather.home", "sunny", {"temperature": 11.0})
    assert outdoor_temperature(hass, weather) == 11.0
    hass.states.async_set("weather.home", "sunny", {"temperature": float("nan")})
    assert outdoor_temperature(hass, weather) is None
