"""Tests for the websocket API of the card."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.runtime import ChangeKind
from custom_components.heizplan.websocket import (
    API_VERSION,
    PATCH_KEYS,
    card_state,
    kind_names,
)

from .conftest import BAD, DEFAULT_PLAN, WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate


async def test_state(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """The one-shot state carries data, decisions and the switches."""
    set_climate(hass, WOHNZIMMER)
    await setup_heizplan(
        overrides={
            WOHNZIMMER: {
                "since": "2026-12-10T03:00:00+00:00",
                "until": None,
                "kind": "manual",
                "temperature": None,
            }
        }
    )
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/state"})
    msg = await client.receive_json()
    assert msg["success"]
    state = msg["result"]
    assert state["api_version"] == API_VERSION
    assert state["version"] == "1.2.2"
    assert state["active"] is True
    assert state["away"] is False
    assert state["entities"] == {
        "active": "switch.heizplan_aktiv",
        "away": "switch.heizplan_abwesend",
    }
    assert state["rooms"] == {WOHNZIMMER: DEFAULT_PLAN}
    assert state["overrides"][WOHNZIMMER]["kind"] == "manual"
    assert state["settings"]["boost_minutes"] == 30
    assert state["decisions"][WOHNZIMMER]["reason"] == "override"
    assert state["holidays"] == {}
    assert state["away_source"] is None
    assert state["windows_open"] == {}
    assert state["doors_open"] == {}
    assert state["thermostats_offline"] == {}
    assert state["orphaned"] == []
    assert state["deviations"] == {}
    assert state["next_change"] is None or "at" in state["next_change"]
    assert state["preheat_direction_sensor"] == ""  # no preheat sensor chosen


async def test_state_carries_the_effective_direction_sensor(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """The card shows the direction sensor that is used: configured, or the fallback name."""
    set_climate(hass, WOHNZIMMER)
    await setup_heizplan(settings={"preheat_sensor": "sensor.jo_distance"})
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/state"})
    state = (await client.receive_json())["result"]
    assert state["settings"]["preheat_direction_sensor"] == ""
    assert state["preheat_direction_sensor"] == "sensor.jo_direction_of_travel"


async def test_not_loaded(hass: HomeAssistant, hass_ws_client: WebSocketGenerator) -> None:
    """Both commands answer with an error while Heizplan is not loaded."""
    assert await async_setup_component(hass, DOMAIN, {})
    client = await hass_ws_client(hass)
    for command in ("heizplan/state", "heizplan/subscribe"):
        await client.send_json_auto_id({"type": command})
        msg = await client.receive_json()
        assert not msg["success"]
        assert msg["error"]["code"] == "not_loaded"


async def _subscribe(hass: HomeAssistant, hass_ws_client: WebSocketGenerator, **extra: Any) -> Any:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/subscribe", **extra})
    msg = await client.receive_json()
    assert msg["success"]
    first = await client.receive_json()
    assert first["type"] == "event"
    assert first["event"]["kinds"] == ["rooms", "settings", "state", "decisions", "heat"]
    assert first["event"]["entity_ids"] is None
    assert first["event"]["state"]["api_version"] == API_VERSION
    return client


async def test_subscribe_updates(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """Changes are sent with their kinds and rooms."""
    set_climate(hass, WOHNZIMMER)
    set_climate(hass, BAD)
    await setup_heizplan()
    client = await _subscribe(hass, hass_ws_client)

    await hass.services.async_call(
        DOMAIN, "set_plan", {"entity_id": BAD, "plan": DEFAULT_PLAN}, blocking=True
    )
    msg = await client.receive_json()
    event = msg["event"]
    # the notifications component (window/offline watches) reports in the same tick
    assert {"rooms", "decisions"} <= set(event["kinds"])
    assert event["entity_ids"] in ([BAD], None)
    assert set(event["state"]["rooms"]) == {WOHNZIMMER, BAD}

    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"boost_minutes": 45}}, blocking=True
    )
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["settings", "decisions"]
    assert event["entity_ids"] is None
    assert event["state"]["settings"]["boost_minutes"] == 45


async def test_subscribe_coalesces(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """Notifications within one loop iteration are sent as one update."""
    entry = await setup_heizplan()
    client = await _subscribe(hass, hass_ws_client)
    coordinator: HeizplanCoordinator = entry.runtime_data
    coordinator.notify(ChangeKind.STATE, [WOHNZIMMER])
    coordinator.notify(ChangeKind.DECISIONS, [BAD])
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["state", "decisions"]
    assert event["entity_ids"] == [BAD, WOHNZIMMER]

    coordinator.notify(ChangeKind.STATE, [WOHNZIMMER])
    coordinator.notify(ChangeKind.SETTINGS)
    coordinator.notify(ChangeKind.ROOMS, [BAD])
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["rooms", "settings", "state"]
    assert event["entity_ids"] is None


async def test_partial_subscription_gets_heat_patches(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """partial: the first event and mixed kinds are full; only HEAT alone is a patch."""
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    client = await _subscribe(hass, hass_ws_client, partial=True)  # first event: full state

    coordinator.notify(ChangeKind.HEAT, [WOHNZIMMER])
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["heat"]
    assert event["entity_ids"] == [WOHNZIMMER]
    assert "state" not in event
    assert list(event["patch"]) == list(PATCH_KEYS[ChangeKind.HEAT])
    full = card_state(hass, coordinator)
    assert event["patch"] == {key: full[key] for key in PATCH_KEYS[ChangeKind.HEAT]}  # type: ignore[literal-required]

    # HEAT together with another kind is the full state
    coordinator.notify(ChangeKind.HEAT, [WOHNZIMMER])
    coordinator.notify(ChangeKind.DECISIONS, [WOHNZIMMER])
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["decisions", "heat"]
    assert "patch" not in event
    assert event["state"]["api_version"] == API_VERSION


async def test_partial_patch_is_the_union_of_the_mapped_kinds(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """Everything flushed is mapped: a patch with the keys of all kinds; else the full state."""
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    client = await _subscribe(hass, hass_ws_client, partial=True)

    mapping = {ChangeKind.HEAT: ("heat",), ChangeKind.STATE: ("heat",)}
    with patch.dict(PATCH_KEYS, mapping, clear=True):
        coordinator.notify(ChangeKind.HEAT)
        coordinator.notify(ChangeKind.STATE)
        event = (await client.receive_json())["event"]
        assert event["kinds"] == ["state", "heat"]
        assert list(event["patch"]) == ["heat"]

        coordinator.notify(ChangeKind.STATE)
        coordinator.notify(ChangeKind.SETTINGS)  # not mapped
        event = (await client.receive_json())["event"]
        assert "patch" not in event
        assert event["state"]["api_version"] == API_VERSION


async def test_unsubscribe(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """After unsubscribing the listener is gone and nothing is sent."""
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    client = await _subscribe(hass, hass_ws_client)
    listeners = len(coordinator._listeners)
    await client.send_json_auto_id({"type": "unsubscribe_events", "subscription": 1})
    assert (await client.receive_json())["success"]
    assert len(coordinator._listeners) == listeners - 1
    coordinator.notify(ChangeKind.STATE)
    await client.send_json_auto_id({"type": "ping"})
    assert (await client.receive_json())["type"] == "pong"


async def test_stop_drops_pending_update(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """A change still pending when the runtime stops is not sent any more."""
    entry = await setup_heizplan()
    coordinator: HeizplanCoordinator = entry.runtime_data
    client = await _subscribe(hass, hass_ws_client)
    coordinator.notify(ChangeKind.STATE)
    coordinator.notify(ChangeKind.STOPPED)
    assert (await client.receive_json())["event"] == {"stopped": True}
    await client.send_json_auto_id({"type": "ping"})
    assert (await client.receive_json())["type"] == "pong"


async def test_unload_ends_subscription(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """Unloading sends a last ``stopped`` event; the card subscribes again."""
    entry = await setup_heizplan()
    client = await _subscribe(hass, hass_ws_client)
    assert await hass.config_entries.async_unload(entry.entry_id)
    msg = await client.receive_json()
    assert msg["event"] == {"stopped": True}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await client.send_json_auto_id({"type": "heizplan/subscribe"})
    assert (await client.receive_json())["success"]


def test_kind_names() -> None:
    assert kind_names(ChangeKind.ALL | ChangeKind.STOPPED) == [
        "rooms",
        "settings",
        "state",
        "decisions",
        "heat",
    ]
    assert kind_names(ChangeKind.STOPPED) == []


async def test_subscribe_as_non_admin(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
    hass_read_only_access_token: str,
) -> None:
    """Every logged-in user may read the card state (like entity states)."""
    await setup_heizplan()
    client = await hass_ws_client(hass, hass_read_only_access_token)
    for command in ("heizplan/state", "heizplan/subscribe"):
        await client.send_json_auto_id({"type": command})
        assert (await client.receive_json())["success"]
    event = (await client.receive_json())["event"]
    assert event["state"]["rooms"]


async def test_state_carries_the_heat_demand(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,
    climate_calls: ClimateCalls,
) -> None:
    """Per room: current and target temperature, demand, heating and why it may not heat."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep", current_temperature=16.5)
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=21.0)
    await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    hass.states.async_set(
        WOHNZIMMER,
        "heat",
        {
            "temperature": 20.0,
            "preset_mode": "sleep",
            "preset_modes": ["none", "sleep"],
            "current_temperature": 16.5,
            "bt_preset_temperatures": {"sleep": 18.0},
            "call_for_heat": True,
            "hvac_action": "heating",
        },
    )
    set_climate(hass, BAD, preset_mode="sleep", current_temperature=21.0, call_for_heat=False)
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/state"})
    heat = (await client.receive_json())["result"]["heat"]
    assert heat[WOHNZIMMER] == {
        "current_temperature": 16.5,
        "target_temperature": 18.0,
        "demand": 1.5,
        "heating": True,
        "blocked_by": None,
        "preset_temperatures": {"sleep": 18.0},
    }
    assert heat[BAD]["current_temperature"] == 21.0
    assert heat[BAD]["demand"] == 0.0
    # Better Thermostat in summer mode (outdoor temperature above the cut-off)
    assert (heat[BAD]["heating"], heat[BAD]["blocked_by"]) == (False, "no_call_for_heat")
