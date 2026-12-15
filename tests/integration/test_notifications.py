"""Window-open notices and outage warnings (notifications.py, notifier.py)."""

from __future__ import annotations

from dataclasses import replace
import logging
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import STATE_UNAVAILABLE, EntityCategory
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.heizplan.const import (
    DOMAIN,
    ISSUE_NOTIFY_ACTION_MISSING,
    ISSUE_NOTIFY_ENTITY_MISSING,
)
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.room_watch import WatchKind
from custom_components.heizplan.runtime import ChangeKind, room_name

from .conftest import (
    BAD,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    room,
    set_climate,
)

ACTION = "notify.mobile_app_pixel"
ENTITY = "notify.jo"
OUTDOOR = "sensor.aussen"
WINDOW_SENSOR = "sensor.heizplan_fenster_offen"
OFFLINE_SENSOR = "sensor.heizplan_thermostate_offline"
PLAN = room({"t": "04:00", "temp": 20.5})
SETTINGS: dict[str, Any] = {
    "notify_action": ACTION,
    "notify_entities": [ENTITY],
    "window_notice": True,
    "window_minutes": 10,
    "window_snooze_minutes": 5,
    "outdoor_sensor": OUTDOOR,
    "window_outdoor_max": 12.0,
    "outage_notice": True,
    "outage_minutes": 60,
}


class Notify:
    """Fake Mobile App action and ``notify.send_message``."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.action: list[ServiceCall] = async_mock_service(hass, "notify", "mobile_app_pixel")
        self.entities: list[ServiceCall] = async_mock_service(hass, "notify", "send_message")
        hass.states.async_set(ENTITY, "unknown")

    def clear(self) -> None:
        self.action.clear()
        self.entities.clear()


@pytest.fixture
def notify(hass: HomeAssistant) -> Notify:
    return Notify(hass)


@pytest.fixture(autouse=True)
def thermostat_follows(climate_calls: ClimateCalls) -> None:
    climate_calls.update_state = True


def coordinator_of(entry: MockConfigEntry) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def settle(hass: HomeAssistant) -> None:
    await hass.async_block_till_done(wait_background_tasks=True)


async def at(hass: HomeAssistant, freezer: FrozenDateTimeFactory, when: str) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass)
    await settle(hass)


async def setup(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    *,
    rooms: dict[str, Any] | None = None,
    **settings: Any,
) -> MockConfigEntry:
    set_climate(hass, WOHNZIMMER, temperature=20.5, friendly_name="Wohnzimmer")
    entry = await setup_heizplan(rooms or {WOHNZIMMER: PLAN}, settings={**SETTINGS, **settings})
    await settle(hass)
    return entry


def open_window(hass: HomeAssistant, is_open: bool = True, entity_id: str = WOHNZIMMER) -> None:
    state = hass.states.get(entity_id)
    assert state is not None
    hass.states.async_set(entity_id, state.state, {**state.attributes, "window_open": is_open})


def button(hass: HomeAssistant, action: str) -> None:
    hass.bus.async_fire("mobile_app_notification_action", {"action": action})


# ---------------------------------------------------------------------------
# window open
# ---------------------------------------------------------------------------


async def test_window_notice_after_window_minutes(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Notice after 10 minutes with buttons (action) and plain text (entities)."""
    hass.states.async_set(OUTDOOR, "8.46")
    await setup(hass, setup_heizplan)
    open_window(hass)
    await settle(hass)
    state = hass.states.get(WINDOW_SENSOR)
    assert state is not None
    assert state.state == "1"
    assert state.attributes["rooms"] == [WOHNZIMMER]
    assert state.attributes["since"] == {WOHNZIMMER: "2026-12-10T04:00:00+00:00"}

    await at(hass, frozen, "2026-12-10T05:09:59+01:00")
    assert notify.action == []

    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert notify.action[0].data == {
        "title": "🪟 Fenster offen – Wohnzimmer",  # noqa: RUF001
        "message": "Seit 10 Minuten offen, draußen 8,5 °C.",
        "data": {
            "tag": "heizplan_fenster_wohnzimmer",
            "group": "heizplan",
            "actions": [
                {"action": f"HEIZPLAN_SNOOZE|{WOHNZIMMER}", "title": "In 5 min erinnern"},
                {"action": f"HEIZPLAN_IGNORE|{WOHNZIMMER}", "title": "Ignorieren"},
            ],
        },
    }
    assert len(notify.entities) == 1
    assert notify.entities[0].data == {
        "entity_id": [ENTITY],
        "title": "🪟 Fenster offen – Wohnzimmer",  # noqa: RUF001
        "message": "Seit 10 Minuten offen, draußen 8,5 °C.",
    }

    notify.clear()
    open_window(hass, False)
    await settle(hass)
    assert [c.data for c in notify.action] == [
        {"message": "clear_notification", "data": {"tag": "heizplan_fenster_wohnzimmer"}}
    ]
    assert notify.entities == []
    state = hass.states.get(WINDOW_SENSOR)
    assert state is not None
    assert state.state == "0"


async def test_window_closed_in_time_sends_nothing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    await setup(hass, setup_heizplan)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:05:00+01:00")
    open_window(hass, False)
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert notify.action == notify.entities == []


@pytest.mark.parametrize(
    ("outdoor", "sent"),
    [("12.0", True), ("12.1", False), ("unavailable", True), (None, True)],
)
async def test_window_notice_outdoor_condition(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    outdoor: str | None,
    sent: bool,
) -> None:
    """Only at most window_outdoor_max outside; unknown outdoor temperature: always."""
    if outdoor is not None:
        hass.states.async_set(OUTDOOR, outdoor)
    await setup(hass, setup_heizplan)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == int(sent)
    if sent and outdoor != "12.0":
        assert notify.action[0].data["message"] == "Seit 10 Minuten offen."


async def test_window_outdoor_from_weather_entity(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    hass.states.async_set("weather.home", "cloudy", {"temperature": 3})
    await setup(hass, setup_heizplan, outdoor_sensor="weather.home")
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert notify.action[0].data["message"] == "Seit 10 Minuten offen, draußen 3,0 °C."


async def test_snooze_reminds_again(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """'In 5 min erinnern': again after 5 minutes if still open; not after closing."""
    await setup(hass, setup_heizplan)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    notify.clear()

    await at(hass, frozen, "2026-12-10T05:12:00+01:00")
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await at(hass, frozen, "2026-12-10T05:16:59+01:00")
    assert notify.action == []
    await at(hass, frozen, "2026-12-10T05:17:00+01:00")
    assert notify.action[0].data["message"] == "Seit 17 Minuten offen."

    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await settle(hass)
    open_window(hass, False)
    await settle(hass)
    notify.clear()
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert notify.action == []

    # buttons of closed windows and of other apps are ignored
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    button(hass, "OTHER_APP")
    await at(hass, frozen, "2026-12-10T05:40:00+01:00")
    assert notify.action == []


async def test_ignore_stops_reminders(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """'Ignorieren' cancels a pending reminder until the window closes."""
    await setup(hass, setup_heizplan)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await settle(hass)
    button(hass, f"HEIZPLAN_IGNORE|{WOHNZIMMER}")
    await settle(hass)
    notify.clear()
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert notify.action == []

    # a settings change does not re-arm an ignored window
    coordinator = coordinator_of(hass.config_entries.async_entries(DOMAIN)[0])
    await coordinator.async_set_settings(replace(coordinator.data.settings, window_minutes=1))
    await at(hass, frozen, "2026-12-10T05:40:00+01:00")
    assert notify.action == []
    events = [h for h in coordinator.history if h["event"] == "notify_button"]
    assert [e["action"] for e in events] == ["HEIZPLAN_SNOOZE", "HEIZPLAN_IGNORE"]


async def test_window_notice_disabled_only_counts(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    await setup(hass, setup_heizplan, window_notice=False)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert notify.action == notify.entities == []
    state = hass.states.get(WINDOW_SENSOR)
    assert state is not None
    assert state.state == "1"


async def test_settings_change_rearms_timers(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A shorter window time applies to windows already open."""
    entry = await setup(hass, setup_heizplan, window_notice=False)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:02:00+01:00")
    coordinator = coordinator_of(entry)
    settings = replace(coordinator.data.settings, window_notice=True, window_minutes=5)
    await coordinator.async_set_settings(settings)
    await at(hass, frozen, "2026-12-10T05:04:59+01:00")
    assert notify.action == []
    await at(hass, frozen, "2026-12-10T05:05:00+01:00")
    assert len(notify.action) == 1


async def test_better_thermostat_without_plan_and_area_name(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    entity_registry: er.EntityRegistry,
    area_registry: ar.AreaRegistry,
) -> None:
    """Windows of all Better Thermostats count; the notice names the area."""
    area = area_registry.async_create("Badezimmer")
    entry = entity_registry.async_get_or_create(
        "climate", "better_thermostat", "bad-1", suggested_object_id="bad"
    )
    entity_registry.async_update_entity(entry.entity_id, area_id=area.id)
    assert entry.entity_id == BAD
    set_climate(hass, BAD)
    await setup(hass, setup_heizplan)
    open_window(hass, entity_id=BAD)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert notify.action[0].data["title"] == "🪟 Fenster offen – Badezimmer"  # noqa: RUF001
    assert notify.action[0].data["data"]["tag"] == "heizplan_fenster_bad"
    state = hass.states.get(OFFLINE_SENSOR)
    assert state is not None
    assert state.state == "0"  # no plan: never reported as offline


async def test_better_thermostat_added_later_is_tracked(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    entity_registry: er.EntityRegistry,
) -> None:
    """A Better Thermostat added after the start is followed; removed again, it is not."""
    await setup(hass, setup_heizplan)
    entity_registry.async_get_or_create(
        "climate", "other", "x", suggested_object_id="fremd"
    )  # not Better Thermostat: ignored
    entry = entity_registry.async_get_or_create(
        "climate", "better_thermostat", "bad-1", suggested_object_id="bad"
    )
    set_climate(hass, BAD)
    await settle(hass)
    open_window(hass, entity_id=BAD)
    await settle(hass)
    state = hass.states.get(WINDOW_SENSOR)
    assert state is not None
    assert state.attributes["rooms"] == [BAD]

    entity_registry.async_remove(entry.entity_id)
    await settle(hass)
    state = hass.states.get(WINDOW_SENSOR)
    assert state is not None
    assert state.attributes["rooms"] == []
    await at(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert notify.action == []


async def test_room_name_from_device_area(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    device_registry: dr.DeviceRegistry,
    area_registry: ar.AreaRegistry,
) -> None:
    config_entry = MockConfigEntry(domain="better_thermostat")
    config_entry.add_to_hass(hass)
    area = area_registry.async_create("Küche")
    device = device_registry.async_get_or_create(
        config_entry_id=config_entry.entry_id, identifiers={("better_thermostat", "k")}
    )
    device_registry.async_update_device(device.id, area_id=area.id)
    entity_registry.async_get_or_create(
        "climate", "better_thermostat", "k", suggested_object_id="kueche", device_id=device.id
    )
    assert room_name(hass, "climate.kueche") == "Küche"
    assert room_name(hass, "climate.fehlt") == "climate.fehlt"


# ---------------------------------------------------------------------------
# targets: action vs. entities, repairs
# ---------------------------------------------------------------------------


async def test_entities_only_get_title_and_message(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Without an action only notify.send_message is used; closing removes nothing."""
    await setup(hass, setup_heizplan, notify_action="")
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert notify.action == []
    assert [c.data["entity_id"] for c in notify.entities] == [[ENTITY]]
    open_window(hass, False)
    await settle(hass)
    assert len(notify.entities) == 1


async def test_action_only(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    await setup(hass, setup_heizplan, notify_entities=[])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert notify.entities == []


async def test_missing_targets_are_repair_issues(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Missing action and entity: repair issues, no calls; issues go when they exist."""
    entities = async_mock_service(hass, "notify", "send_message")
    await setup(hass, setup_heizplan, notify_entities=[ENTITY, "notify.anna"])
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ACTION_MISSING)
    assert issue is not None
    assert issue.translation_placeholders == {"action": ACTION}
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING)
    assert issue is not None
    assert issue.translation_placeholders == {"entity_id": f"{ENTITY}, notify.anna"}

    hass.states.async_set(ENTITY, "unknown")
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert [c.data["entity_id"] for c in entities] == [[ENTITY]]  # only existing ones
    issue = issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING)
    assert issue is not None
    assert issue.translation_placeholders == {"entity_id": "notify.anna"}

    action = async_mock_service(hass, "notify", "mobile_app_pixel")  # app registered again
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ACTION_MISSING) is None
    hass.services.async_remove("notify", "mobile_app_pixel")
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ACTION_MISSING) is not None
    assert action == []

    coordinator = coordinator_of(hass.config_entries.async_entries(DOMAIN)[0])
    settings = replace(coordinator.data.settings, notify_action="", notify_entities=[ENTITY])
    await coordinator.async_set_settings(settings)
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ACTION_MISSING) is None
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING) is None


async def test_disabled_notify_entity_counts_as_missing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    entity_registry: er.EntityRegistry,
    issue_registry: ir.IssueRegistry,
) -> None:
    """Registry changes of notify entities re-check the repair issue at once."""
    hass.states.async_remove(ENTITY)  # registered first, so it keeps its entity id
    entry = entity_registry.async_get_or_create(
        "notify", "mobile_app", "jo", suggested_object_id="jo"
    )
    assert entry.entity_id == ENTITY
    hass.states.async_set(ENTITY, "unknown")
    await setup(hass, setup_heizplan)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING) is None

    entity_registry.async_update_entity(ENTITY, disabled_by=er.RegistryEntryDisabler.USER)
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING) is not None

    entity_registry.async_update_entity(ENTITY, disabled_by=None)
    await settle(hass)
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING) is None

    entity_registry.async_update_entity(ENTITY, new_entity_id="notify.jo_alt")
    hass.states.async_remove(ENTITY)
    await settle(hass)
    # the settings follow the rename (registry_watch), so nothing is missing
    assert issue_registry.async_get_issue(DOMAIN, ISSUE_NOTIFY_ENTITY_MISSING) is None


async def test_failing_notify_call_is_logged(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """A failing notify action never breaks the runtime."""

    async def fail(_call: ServiceCall) -> None:
        raise HomeAssistantError("offline")

    hass.services.async_register("notify", "mobile_app_pixel", fail)
    entities = async_mock_service(hass, "notify", "send_message")
    hass.states.async_set(ENTITY, "unknown")
    await setup(hass, setup_heizplan)
    open_window(hass)
    with caplog.at_level(logging.WARNING):
        await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert "Notification via notify.mobile_app_pixel failed" in caplog.text
    assert len(entities) == 1


async def test_failed_action_still_notifies_entity_on_same_phone(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """The entity is only skipped once the action delivered: a failed push loses nothing."""

    async def fail(_call: ServiceCall) -> None:
        raise HomeAssistantError("offline")

    hass.services.async_register("notify", "mobile_app_pixel", fail)
    entities = async_mock_service(hass, "notify", "send_message")
    mobile_app_phone(hass, device_registry, entity_registry)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert [c.data["entity_id"] for c in entities] == [[PHONE_ENTITY]]


# ---------------------------------------------------------------------------
# outage
# ---------------------------------------------------------------------------


async def test_outage_notice_and_recovery(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Unreachable for 60 minutes: warning; back: notice removed, entities told."""
    await setup(hass, setup_heizplan)
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE, {"friendly_name": "Wohnzimmer"})
    await settle(hass)
    state = hass.states.get(OFFLINE_SENSOR)
    assert state is not None
    assert state.state == "1"
    assert state.attributes["rooms"] == [WOHNZIMMER]

    await at(hass, frozen, "2026-12-10T05:59:59+01:00")
    assert notify.action == []
    await at(hass, frozen, "2026-12-10T06:00:00+01:00")
    title = "⚠ Thermostat offline – Wohnzimmer"  # noqa: RUF001
    message = (
        "Seit 60 Minuten keine Verbindung (Batterie oder Funk prüfen). "
        "Der Heizplan kann dort gerade nicht schalten."
    )
    assert notify.action[0].data == {
        "title": title,
        "message": message,
        "data": {"tag": "heizplan_stoerung_wohnzimmer", "group": "heizplan"},
    }
    assert notify.entities[0].data == {"entity_id": [ENTITY], "title": title, "message": message}

    notify.clear()
    set_climate(hass, WOHNZIMMER, friendly_name="Wohnzimmer")
    await settle(hass)
    assert [c.data for c in notify.action] == [
        {"message": "clear_notification", "data": {"tag": "heizplan_stoerung_wohnzimmer"}}
    ]
    assert notify.entities[0].data == {
        "entity_id": [ENTITY],
        "title": "✅ Thermostat wieder online – Wohnzimmer",  # noqa: RUF001
        "message": "Der Heizplan kann dort wieder schalten.",
    }
    state = hass.states.get(OFFLINE_SENSOR)
    assert state is not None
    assert state.state == "0"


async def test_short_outage_and_disabled_outage_notice(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    entry = await setup(hass, setup_heizplan)
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    set_climate(hass, WOHNZIMMER)
    await at(hass, frozen, "2026-12-10T07:00:00+01:00")
    assert notify.action == notify.entities == []

    coordinator = coordinator_of(entry)
    await coordinator.async_set_settings(replace(coordinator.data.settings, outage_notice=False))
    hass.states.async_remove(WOHNZIMMER)  # a missing thermostat counts as well
    await at(hass, frozen, "2026-12-10T09:00:00+01:00")
    assert notify.action == notify.entities == []
    state = hass.states.get(OFFLINE_SENSOR)
    assert state is not None
    assert state.state == "1"


async def test_rooms_follow_plan_changes(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A deleted plan stops the outage timer; a new plan of a missing thermostat starts one."""
    entry = await setup(hass, setup_heizplan)
    coordinator = coordinator_of(entry)
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await settle(hass)
    await coordinator.async_delete_plan(WOHNZIMMER)
    await at(hass, frozen, "2026-12-10T07:00:00+01:00")
    assert notify.action == []
    state = hass.states.get(OFFLINE_SENSOR)
    assert state is not None
    assert state.state == "0"


async def test_dropped_room_removes_its_notices(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Deleting the plan of a reported room removes its window and outage notices."""
    set_climate(hass, BAD)
    entry = await setup(
        hass, setup_heizplan, rooms={WOHNZIMMER: PLAN, BAD: PLAN}, outage_minutes=15
    )
    open_window(hass)
    hass.states.async_set(BAD, STATE_UNAVAILABLE)
    await at(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert len(notify.action) == 2
    notify.clear()

    coordinator = coordinator_of(entry)
    await coordinator.async_delete_plan(WOHNZIMMER)
    await coordinator.async_delete_plan(BAD)
    await settle(hass)
    assert sorted(c.data["data"]["tag"] for c in notify.action) == [
        "heizplan_fenster_wohnzimmer",
        "heizplan_stoerung_bad",
    ]
    assert all(c.data["message"] == "clear_notification" for c in notify.action)
    assert notify.entities == []


# ---------------------------------------------------------------------------
# sensors, unload
# ---------------------------------------------------------------------------


async def test_sensor_entities(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    entity_registry: er.EntityRegistry,
) -> None:
    await setup(hass, setup_heizplan)
    window = entity_registry.async_get(WINDOW_SENSOR)
    offline = entity_registry.async_get(OFFLINE_SENSOR)
    assert window is not None
    assert offline is not None
    assert window.entity_category is None
    assert offline.entity_category is EntityCategory.DIAGNOSTIC
    assert window.translation_key == "window_open"
    assert offline.translation_key == "thermostats_offline"


async def test_unload_cancels_timers(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    entry = await setup(hass, setup_heizplan)
    open_window(hass)
    await settle(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await settle(hass)
    assert notify.action == []


async def test_room_watch_publishes_changes_with_their_room(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan
) -> None:
    """Windows and outages reach the coordinator's listeners as STATE changes of that room."""
    entry = await setup(hass, setup_heizplan)
    coordinator = coordinator_of(entry)
    seen: list[tuple[ChangeKind, frozenset[str] | None]] = []
    coordinator.async_add_room_listener(lambda k, ids: seen.append((k, ids)), ChangeKind.STATE)

    open_window(hass)
    await settle(hass)
    assert seen == [(ChangeKind.STATE, frozenset({WOHNZIMMER}))]
    assert set(coordinator.snapshot().windows) == {WOHNZIMMER}

    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await settle(hass)
    assert seen[-1] == (ChangeKind.STATE, frozenset({WOHNZIMMER}))
    assert set(coordinator.snapshot().offline) == {WOHNZIMMER}
    assert set(coordinator.snapshot().windows) == set()  # unavailable: no window

    # a listener that was removed hears nothing more
    kinds: list[WatchKind] = []
    remove = coordinator.room_watch.add_listener(lambda kind, *_: kinds.append(kind))
    set_climate(hass, WOHNZIMMER, temperature=20.5)
    await settle(hass)
    assert kinds == [WatchKind.OFFLINE]
    remove()
    remove()  # twice is harmless
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await settle(hass)
    assert kinds == [WatchKind.OFFLINE]


# ---------------------------------------------------------------------------
# door open (same settings as windows)
# ---------------------------------------------------------------------------

DOOR_SENSOR = "sensor.heizplan_turen_offen"


def open_door(hass: HomeAssistant, is_open: bool = True, entity_id: str = WOHNZIMMER) -> None:
    state = hass.states.get(entity_id)
    assert state is not None
    hass.states.async_set(entity_id, state.state, {**state.attributes, "door_open": is_open})


async def test_door_notice_like_window(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Door notice after window_minutes, with the outdoor text, buttons and removal."""
    hass.states.async_set(OUTDOOR, "8.46")
    await setup(hass, setup_heizplan)
    open_door(hass)
    await settle(hass)
    state = hass.states.get(DOOR_SENSOR)
    assert state is not None
    assert state.state == "1"
    assert state.attributes["rooms"] == [WOHNZIMMER]
    window = hass.states.get(WINDOW_SENSOR)
    assert window is not None
    assert window.state == "0"

    await at(hass, frozen, "2026-12-10T05:09:59+01:00")
    assert notify.action == []
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert notify.action[0].data == {
        "title": "🚪 Tür offen – Wohnzimmer",  # noqa: RUF001
        "message": "Seit 10 Minuten offen, draußen 8,5 °C.",
        "data": {
            "tag": "heizplan_tuer_wohnzimmer",
            "group": "heizplan",
            "actions": [
                {"action": f"HEIZPLAN_SNOOZE_DOOR|{WOHNZIMMER}", "title": "In 5 min erinnern"},
                {"action": f"HEIZPLAN_IGNORE_DOOR|{WOHNZIMMER}", "title": "Ignorieren"},
            ],
        },
    }
    assert notify.entities[0].data["title"] == "🚪 Tür offen – Wohnzimmer"  # noqa: RUF001

    notify.clear()
    open_door(hass, False)
    await settle(hass)
    assert [c.data for c in notify.action] == [
        {"message": "clear_notification", "data": {"tag": "heizplan_tuer_wohnzimmer"}}
    ]
    state = hass.states.get(DOOR_SENSOR)
    assert state is not None
    assert state.state == "0"


async def test_door_snooze_ignore_and_outdoor(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Snooze and ignore of a door do not touch a window of the same room."""
    await setup(hass, setup_heizplan)
    open_door(hass)
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert sorted(c.data["data"]["tag"] for c in notify.action) == [
        "heizplan_fenster_wohnzimmer",
        "heizplan_tuer_wohnzimmer",
    ]
    notify.clear()
    button(hass, f"HEIZPLAN_SNOOZE_DOOR|{WOHNZIMMER}")
    await at(hass, frozen, "2026-12-10T05:15:00+01:00")
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_tuer_wohnzimmer"]

    notify.clear()
    button(hass, f"HEIZPLAN_IGNORE_DOOR|{WOHNZIMMER}")
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await at(hass, frozen, "2026-12-10T05:21:00+01:00")
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_fenster_wohnzimmer"]


async def test_door_notice_respects_window_settings(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """window_notice off or too warm outside: no door notice, the sensor still counts."""
    hass.states.async_set(OUTDOOR, "20")
    await setup(hass, setup_heizplan)
    open_door(hass)
    await at(hass, frozen, "2026-12-10T05:20:00+01:00")
    assert notify.action == notify.entities == []
    state = hass.states.get(DOOR_SENSOR)
    assert state is not None
    assert state.state == "1"


# ---------------------------------------------------------------------------
# notify entity on the same phone as the Mobile App action
# ---------------------------------------------------------------------------


PHONE_ENTITY = "notify.pixel"
OTHER_ENTITY = "notify.iphone"


def add_phone(
    hass: HomeAssistant,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
    name: str,
    entity_id: str,
) -> None:
    """A mobile_app entry ``name`` with a device and a notify entity."""
    app = MockConfigEntry(domain="mobile_app", data={"device_name": name})
    app.add_to_hass(hass)
    device = device_registry.async_get_or_create(
        config_entry_id=app.entry_id, identifiers={("mobile_app", name)}
    )
    entity_registry.async_get_or_create(
        "notify",
        "mobile_app",
        name,
        suggested_object_id=entity_id.removeprefix("notify."),
        config_entry=app,
        device_id=device.id,
    )
    hass.states.async_set(entity_id, "unknown")


def mobile_app_phone(
    hass: HomeAssistant, device_registry: dr.DeviceRegistry, entity_registry: er.EntityRegistry
) -> None:
    """The phone "Pixel" of the action ``notify.mobile_app_pixel`` with its notify entity."""
    add_phone(hass, device_registry, entity_registry, "Pixel", PHONE_ENTITY)


async def test_notify_entity_on_same_phone_is_skipped(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """The action reaches the phone; its notify entity would only repeat the notice."""
    mobile_app_phone(hass, device_registry, entity_registry)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY, "notify.anna"])
    hass.states.async_set("notify.anna", "unknown")
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert [c.data["entity_id"] for c in notify.entities] == [["notify.anna"]]


async def test_notify_entity_on_same_phone_only_one_entity_sends_nothing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """Skipping the only entity leaves no send_message call; "back" notices still reach it."""
    mobile_app_phone(hass, device_registry, entity_registry)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert notify.entities == []


async def test_notify_entity_on_other_device_is_sent(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """An entity of another device (or of a phone of someone else) is still notified."""
    mobile_app_phone(hass, device_registry, entity_registry)
    add_phone(hass, device_registry, entity_registry, "iPhone", OTHER_ENTITY)
    await setup(hass, setup_heizplan, notify_entities=[OTHER_ENTITY, PHONE_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert [c.data["entity_id"] for c in notify.entities] == [[OTHER_ENTITY]]


async def test_notify_entity_sent_when_action_device_unknown(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """No mobile_app entry yields the action name: send as configured."""
    add_phone(hass, device_registry, entity_registry, "Other", PHONE_ENTITY)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert [c.data["entity_id"] for c in notify.entities] == [[PHONE_ENTITY]]


async def test_outage_cleared_reaches_entity_on_same_phone(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """The "back online" message is not sent to the action, so the entity must get it."""
    mobile_app_phone(hass, device_registry, entity_registry)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY])
    state = hass.states.get(WOHNZIMMER)
    assert state is not None
    hass.states.async_set(WOHNZIMMER, STATE_UNAVAILABLE)
    await at(hass, frozen, "2026-12-10T06:00:00+01:00")
    assert len(notify.action) == 1  # outage (action only: entity on the same phone skipped)
    assert notify.entities == []
    notify.clear()
    hass.states.async_set(WOHNZIMMER, state.state, state.attributes)
    await settle(hass)
    assert [c.data["message"] for c in notify.action] == ["clear_notification"]
    assert len(notify.entities) == 1


async def test_ambiguous_mobile_app_name_skips_nothing(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """Two entries that slugify alike: the phone is unknown, so every entity is sent."""
    mobile_app_phone(hass, device_registry, entity_registry)
    add_phone(hass, device_registry, entity_registry, "pixel", OTHER_ENTITY)
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY, OTHER_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert [c.data["entity_id"] for c in notify.entities] == [[PHONE_ENTITY, OTHER_ENTITY]]


async def test_notify_entity_is_matched_by_config_entry_not_device(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
    entity_registry: er.EntityRegistry,
) -> None:
    """The phone's notify entity is skipped by its config entry, even without a device."""
    app = MockConfigEntry(domain="mobile_app", data={"device_name": "Pixel"})
    app.add_to_hass(hass)
    entity_registry.async_get_or_create(
        "notify",
        "mobile_app",
        "Pixel",
        suggested_object_id="pixel",
        config_entry=app,
    )
    hass.states.async_set(PHONE_ENTITY, "unknown")
    await setup(hass, setup_heizplan, notify_entities=[PHONE_ENTITY])
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    assert len(notify.action) == 1
    assert notify.entities == []


async def test_window_and_door_in_one_room_are_separate_notices(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    notify: Notify,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Both notices exist side by side; closing one keeps the other; snooze is per kind."""
    await setup(hass, setup_heizplan)
    open_window(hass)
    open_door(hass)
    await at(hass, frozen, "2026-12-10T05:10:00+01:00")
    notices = {c.data["data"]["tag"]: c.data for c in notify.action}
    assert set(notices) == {"heizplan_fenster_wohnzimmer", "heizplan_tuer_wohnzimmer"}
    assert (
        notices["heizplan_tuer_wohnzimmer"]["title"]
        != notices["heizplan_fenster_wohnzimmer"]["title"]
    )

    # closing the window clears only its notice; the door stays open and is reminded
    notify.clear()
    open_window(hass, False)
    await settle(hass)
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_fenster_wohnzimmer"]
    assert hass.states.get(WINDOW_SENSOR).state == "0"  # type: ignore[union-attr]
    assert hass.states.get(DOOR_SENSOR).state == "1"  # type: ignore[union-attr]
    # snooze of the door reminds only the door (the window is closed anyway)
    notify.clear()
    button(hass, f"HEIZPLAN_SNOOZE_DOOR|{WOHNZIMMER}")
    await at(hass, frozen, "2026-12-10T05:15:00+01:00")
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_tuer_wohnzimmer"]

    # window reopened and noticed again; its snooze button leaves the door alone
    notify.clear()
    open_window(hass)
    await at(hass, frozen, "2026-12-10T05:25:00+01:00")
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_fenster_wohnzimmer"]
    notify.clear()
    button(hass, f"HEIZPLAN_SNOOZE|{WOHNZIMMER}")
    await at(hass, frozen, "2026-12-10T05:30:00+01:00")
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_fenster_wohnzimmer"]

    # closing the door clears only the door notice; the window is still open
    notify.clear()
    open_door(hass, False)
    await settle(hass)
    assert [c.data["data"]["tag"] for c in notify.action] == ["heizplan_tuer_wohnzimmer"]
    assert hass.states.get(DOOR_SENSOR).state == "0"  # type: ignore[union-attr]
    assert hass.states.get(WINDOW_SENSOR).state == "1"  # type: ignore[union-attr]
