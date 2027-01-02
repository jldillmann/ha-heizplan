"""Heat source ("Therme"): subentry flow, reading over ebusd, proposal, mode, entities."""

from __future__ import annotations

import asyncio
from datetime import timedelta
import json
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.const import EntityCategory
from homeassistant.core import Context, HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_fire_mqtt_message,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import MqttMockHAClient, WebSocketGenerator

from custom_components.heizplan.const import (
    DOMAIN,
    ISSUE_HEAT_SOURCE_MQTT,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.heizplan.heat_source.control import OUTDOOR_KEPT
from custom_components.heizplan.heat_source.ebusd import parse
from custom_components.heizplan.heat_source.logic import HeatSourceMode, Reason
from custom_components.heizplan.heat_source.writer import WriteFailure
from custom_components.heizplan.logbook import describe

from .conftest import BAD, DEFAULT_PLAN, WOHNZIMMER, set_climate

SETUP = {
    "adapter": "ebusd",
    "mqtt_prefix": "ebusd",
    "circuit": "bai",
    "flow_min": 30.0,
    "flow_max": 60.0,
    "flow_base": 40.0,
    "curve_reference": "fixed",
    "curve_room": 20.0,
    "curve_slope": 1.0,
    "curve_exponent": 1.0,
    "gain": 10.0,
    "rise_lead": 30.0,
    "demand_min": 0.0,
    "collect_time": 20.0,
    "block_min": 20.0,
    "min_burn": 10.0,
    "soft_start": 15.0,
    "run_pause": 0.0,
    "pause_below": 1.0,
}


@pytest.fixture
def expected_lingering_timers() -> bool:
    """The MQTT mock leaves its periodic timer behind with a frozen clock."""
    return True


def published(mqtt_mock: MqttMockHAClient) -> list[tuple[str, str, bool]]:
    """Topic, payload and retain flag of everything published."""
    return [(c.args[0], c.args[1], c.args[3]) for c in mqtt_mock.async_publish.call_args_list]


def sensor_id(hass: HomeAssistant, domain: str, key: str) -> str:
    registry = er.async_get(hass)
    found = [
        e.entity_id
        for e in registry.entities.values()
        if e.platform == DOMAIN and e.domain == domain and e.unique_id.endswith(f"_{key}")
    ]
    assert len(found) == 1, found
    return found[0]


async def setup_with_heat_source(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mode: str = "observe",
    rooms: tuple[str, ...] = (WOHNZIMMER,),
) -> MockConfigEntry:
    hass_storage[STORAGE_KEY] = {
        "version": STORAGE_VERSION,
        "minor_version": STORAGE_MINOR_VERSION,
        "key": STORAGE_KEY,
        "data": {"rooms": dict.fromkeys(rooms, DEFAULT_PLAN), "order": list(rooms)},
    }
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Heizplan",
        data={},
        minor_version=2,
        subentries_data=[
            ConfigSubentryData(
                data={**SETUP, "mode": mode},
                subentry_type="heat_source",
                title="Therme",
                unique_id=None,
            )
        ],
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    return entry


async def settled(entry: MockConfigEntry) -> None:
    """Let the start task of the reader subscribe (or find MQTT missing)."""
    control = entry.runtime_data.heat_source
    for _ in range(50):
        if control is None or control.mode is HeatSourceMode.OFF:
            return
        if control.reader.reading or control.mqtt_missing:
            break
        await asyncio.sleep(0)
    await entry.runtime_data.hass.async_block_till_done()


def test_parse_json_and_plain_payloads() -> None:
    flow = json.dumps({"temp": {"value": 45.5}, "sensor": {"value": "ok"}})
    assert parse("FlowTemp", flow) == {"flow": 45.5}
    assert parse("FlowTemp", "45.50;ok") == {"flow": 45.5}
    assert parse("Flame", json.dumps({"onoff": {"value": "on"}})) == {"flame": True}
    assert parse("Flame", "off") == {"flame": False}
    assert parse("Statenumber", json.dumps({"0": {"name": "", "value": 31}})) == {
        "state_number": 31.0
    }
    assert parse("WaterPressure", "1.851") == {"pressure": 1.851}
    assert parse("HcPumpMode", "post_run") == {"pump_mode": "post_run"}
    # Status01: flow, return, outdoor, dhw, storage, pumpstate (burner burns)
    assert parse("Status01", "45.5;44.0;-;-;-;on") == {"flow_now": 45.5, "burner": "on"}
    assert parse("Status01", "-;44.0;-;-;-;2") == {"burner": "overrun"}
    named = {str(i): {"name": "temp1", "value": 45.0} for i in range(5)}
    named["5"] = {"name": "pumpstate", "value": "off"}
    assert parse("Status01", json.dumps(named)) == {"flow_now": 45.0, "burner": "off"}
    assert parse("Status01", "45.0;44.0") == {}
    assert parse("FlowTemp", "-;err") == {}
    assert parse("FlowTemp", "nan") == {}
    assert parse("Unknown", "1") == {}
    assert parse("SetMode", "auto;45.0;60.0;-;0;0;1;0;0;0") == {"setmode": (45.0, False)}
    blocked = {
        "hcmode": {"value": "auto"},
        "flowtempdesired": {"value": 0.0},
        "hwctempdesired": {"value": 60.0},
        "hwcflowtempdesired": {"value": None},
        "disablehc": {"value": 1},
    }
    assert parse("SetMode", json.dumps(blocked)) == {"setmode": (0.0, True)}


async def test_subentry_flow(hass: HomeAssistant, mqtt_mock: MqttMockHAClient) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Heizplan", data={}, minor_version=3)
    entry.add_to_hass(hass)

    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "heat_source"), context={"source": "user"}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**SETUP, "flow_min": 50.0, "flow_max": 40.0}
    )
    assert result["errors"] == {"base": "flow_range"}
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**SETUP, "circuit": "bai/#"}
    )
    assert result["errors"] == {"base": "invalid_topic"}
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], SETUP)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    (subentry,) = entry.subentries.values()
    assert subentry.data == {**SETUP, "mode": "observe"}

    # only one heat source
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "heat_source"), context={"source": "user"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"

    # reconfigure keeps the mode
    result = await entry.start_subentry_reconfigure_flow(hass, subentry.subentry_id)
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**SETUP, "gain": 5.0}
    )
    assert result["reason"] == "reconfigure_successful"
    assert entry.subentries[subentry.subentry_id].data["gain"] == 5.0
    assert entry.subentries[subentry.subentry_id].data["mode"] == "observe"

    # the remembered settings belong to one boiler
    hass.config_entries.async_update_subentry(
        entry, subentry, data={**subentry.data, "boiler_originals": {"partload_kw": 24}}
    )
    for circuit, kept in (("bai", True), ("bai2", False)):
        result = await entry.start_subentry_reconfigure_flow(hass, subentry.subentry_id)
        await hass.config_entries.subentries.async_configure(
            result["flow_id"], {**SETUP, "circuit": circuit}
        )
        assert ("boiler_originals" in entry.subentries[subentry.subentry_id].data) is kept


async def test_subentry_flow_needs_mqtt(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Heizplan", data={}, minor_version=3)
    entry.add_to_hass(hass)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "heat_source"), context={"source": "user"}
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], SETUP)
    assert result["errors"] == {"base": "mqtt_missing"}


async def test_without_heat_source_nothing_is_set_up(
    hass: HomeAssistant, setup_heizplan: Any
) -> None:
    entry = await setup_heizplan()
    assert entry.runtime_data.heat_source is None
    assert entry.runtime_data.snapshot().heat_source is None
    assert hass.states.async_entity_ids("select") == []


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_observe_reads_and_proposes(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    # asks ebusd for the values right away (never retained, never a write)
    assert ("ebusd/bai/FlowTemp/get", "", False) in published(mqtt_mock)
    assert all(topic.endswith("/get") for topic, _, _ in published(mqtt_mock))

    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", '{"temp": {"value": 45.5}}')
    async_fire_mqtt_message(hass, "ebusd/bai/ReturnTemp", "40.0;ok")
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "off")
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "on")
    async_fire_mqtt_message(hass, "ebusd/bai/FlowsetHcMax", "50")
    async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;55.0;60.0;-;0;0;1;0;0;0")
    async_fire_mqtt_message(hass, "ebusd/bai/HcStarts", "88700")
    async_fire_mqtt_message(hass, "ebusd/bai/HcUnderHundredStarts", "20")
    await hass.async_block_till_done()

    snapshot = control.snapshot()
    assert snapshot.connected
    assert snapshot.values.flow == 45.5
    assert snapshot.values.return_ == 40.0
    assert snapshot.values.flame is True
    assert snapshot.device["starts_total"] == 88720
    assert snapshot.foreign is not None
    assert snapshot.foreign.flow == 55.0
    # 2 K below the setpoint: 40 + 10 * 2 = 60, capped by d.71 (50)
    proposal = control.proposal
    assert proposal is not None
    assert proposal.reason is Reason.DEMAND
    assert proposal.rooms == (WOHNZIMMER,)
    assert proposal.flow == 50.0
    assert hass.states.get(sensor_id(hass, "sensor", "flow_proposal")).state == "50.0"
    state = hass.states.get(sensor_id(hass, "sensor", "proposal_reason"))
    assert state is not None
    assert state.state == str(proposal.reason)
    assert hass.states.get(sensor_id(hass, "binary_sensor", "heat_source_connected")).state == "on"

    # the burner run is counted when the flame goes out
    freezer.tick(timedelta(minutes=3))
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "off")
    await hass.async_block_till_done()
    assert control.reader.stats().starts == 1
    assert control.reader.stats().average_minutes == pytest.approx(3.0)

    # history: one sample per two minutes (for the spread)
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass, fire_all=True)
    await hass.async_block_till_done()
    assert control.reader.history

    # no message for more than 3 minutes: disconnected, values unknown
    freezer.tick(timedelta(minutes=16))
    async_fire_time_changed(hass, fire_all=True)
    await hass.async_block_till_done()
    assert not control.reader.connected()
    assert control.reader.values().flow is None
    assert control.reader.foreign() is None
    assert hass.states.get(sensor_id(hass, "binary_sensor", "heat_source_connected")).state == "off"


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_proposal_follows_the_rooms(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(
        hass,
        WOHNZIMMER,
        current_temperature=20.5,
        hvac_action="idle",
        bt_preset_temperatures={"sleep": 17.0},
    )
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    assert entry.runtime_data.scheduler.next_rise is not None
    assert control.proposal is not None
    assert control.proposal.reason is Reason.NO_DEMAND
    assert not control.proposal.request

    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    await hass.async_block_till_done()
    assert control.proposal.reason is Reason.DEMAND
    assert control.proposal.flow == 50.0  # 40 + 10 * 1

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.heizplan_aktiv"}, blocking=True
    )
    await hass.async_block_till_done()
    # the thermostats still heat with Heizplan off: their demand still counts
    assert control.proposal.reason is Reason.DEMAND


@pytest.mark.usefixtures("frozen")
async def test_mode_off_reads_nothing_and_switches_without_reload(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage, mode="off")
    control = entry.runtime_data.heat_source
    assert control is not None
    assert mqtt_mock.async_publish.call_count == 0
    assert control.proposal is None
    select = sensor_id(hass, "select", "heat_source_mode")
    assert hass.states.get(select).state == "off"
    assert hass.states.get(sensor_id(hass, "binary_sensor", "heat_source_connected")).state == (
        "unavailable"
    )
    coordinator = entry.runtime_data

    await hass.services.async_call(
        "select", "select_option", {"entity_id": select, "option": "observe"}, blocking=True
    )
    await hass.async_block_till_done(wait_background_tasks=True)  # the start runs in one
    assert entry.runtime_data is coordinator  # no reload
    assert control.mode is HeatSourceMode.OBSERVE
    (subentry,) = entry.subentries.values()
    assert subentry.data["mode"] == "observe"
    assert hass.states.get(select).state == "observe"
    assert ("ebusd/bai/FlowTemp/get", "", False) in published(mqtt_mock)
    event = coordinator.history[-1]
    assert event["event"] == "heat_source_mode"
    assert describe(hass, event)["message"] == "Thermensteuerung: beobachten"

    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "50.0")
    await hass.async_block_till_done()
    await hass.services.async_call(
        "select", "select_option", {"entity_id": select, "option": "off"}, blocking=True
    )
    await hass.async_block_till_done()
    assert control.reader.values().flow is None  # forgotten
    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "51.0")
    await hass.async_block_till_done()
    assert control.reader.values().flow is None  # unsubscribed


@pytest.mark.usefixtures("frozen")
async def test_reconfigure_and_removal_reload(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    first = entry.runtime_data
    (subentry,) = entry.subentries.values()
    # flow parameters apply while running
    hass.config_entries.async_update_subentry(entry, subentry, data={**subentry.data, "gain": 3.0})
    await hass.async_block_till_done()
    assert entry.runtime_data is first
    assert first.heat_source is not None
    assert first.heat_source.params.gain == 3.0
    # how the boiler is reached needs a reload
    (subentry,) = entry.subentries.values()
    hass.config_entries.async_update_subentry(
        entry, subentry, data={**subentry.data, "circuit": "bai2"}
    )
    await hass.async_block_till_done()
    assert entry.runtime_data is not first
    assert entry.runtime_data.heat_source is not None
    assert entry.runtime_data.heat_source.params.gain == 3.0

    second = entry.runtime_data
    (subentry,) = entry.subentries.values()
    hass.config_entries.async_remove_subentry(entry, subentry.subentry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data is not second
    assert entry.runtime_data.heat_source is None


@pytest.mark.usefixtures("frozen")
async def test_missing_mqtt_raises_an_issue_and_retries(
    hass: HomeAssistant, hass_storage: dict[str, Any], freezer: FrozenDateTimeFactory
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    await hass.async_block_till_done(wait_background_tasks=False)
    assert control.mqtt_missing
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_HEAT_SOURCE_MQTT) is not None
    assert not control.reader.reading

    # MQTT comes up: the next attempt subscribes and the issue goes
    async def subscribed() -> Any:
        return lambda: None

    with patch.object(control.reader._adapter, "async_subscribe", subscribed):
        freezer.tick(timedelta(seconds=11))
        async_fire_time_changed(hass, fire_all=True)
        await hass.async_block_till_done()
    assert control.reader.reading
    assert not control.mqtt_missing
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_HEAT_SOURCE_MQTT) is None

    await control.async_set_mode(HeatSourceMode.OFF)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_HEAT_SOURCE_MQTT) is None


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_card_gets_the_heat_source(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    hass_ws_client: WebSocketGenerator,
) -> None:
    await setup_with_heat_source(hass, hass_storage)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/subscribe", "partial": True})
    assert (await client.receive_json())["success"]
    first = (await client.receive_json())["event"]
    assert first["state"]["heat_source"]["mode"] == "observe"
    assert first["state"]["heat_source"]["params"]["gain"] == 10.0

    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "47.5")
    await hass.async_block_till_done()
    event = (await client.receive_json())["event"]
    assert event["kinds"] == ["heat_source"]
    assert event["patch"]["heat_source"]["values"]["flow"] == 47.5
    assert event["patch"]["heat_source"]["connected"] is True


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_burner_runs_need_both_edges(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None

    async def flame(value: str, minutes: float = 1) -> None:
        async_fire_mqtt_message(hass, "ebusd/bai/Flame", value)
        await hass.async_block_till_done()
        freezer.tick(timedelta(minutes=minutes))

    await flame("on")  # already burning when observation starts: start unknown
    await flame("off")
    assert control.reader.stats().starts == 0
    await flame("on")
    await flame("on", minutes=30)  # then nothing for 30 minutes
    await flame("off")  # after the gap: the run ended at the latest when last seen
    stats = control.reader.stats()
    assert stats.starts == 1
    assert stats.average_minutes == pytest.approx(1.0)
    await flame("on")  # after "off" seen a minute ago: a new run
    await flame("off", minutes=0)
    assert control.reader.stats().starts == 2


async def test_status01_catches_short_runs_and_counts_missed_starts(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    burner = sensor_id(hass, "binary_sensor", "burner")

    async def send(topic: str, value: str, seconds: float = 10) -> None:
        async_fire_mqtt_message(hass, f"ebusd/bai/{topic}", value)
        await hass.async_block_till_done()
        freezer.tick(timedelta(seconds=seconds))

    await send("HcStarts", "88700", 0)
    await send("HcUnderHundredStarts", "30")
    await send("Status01", "45.0;44.0;-;-;-;off")
    await send("Flame", "off", 0)
    await send("Status01", "45.0;44.0;-;-;-;on")
    assert hass.states.get(burner).state == "on"  # within the 30 s throttle: at once
    await send("Flame", "on", 0)  # a slower Flame read changes nothing while Status01 runs
    await send("Status01", "56.0;50.0;-;-;-;on")
    await send("Flame", "off", 0)  # a Flame read between does not end the run early
    await send("Status01", "56.0;52.0;-;-;-;off")
    assert hass.states.get(burner).state == "off"
    stats = control.reader.stats()
    assert stats.starts == 1
    assert stats.average_minutes == pytest.approx(20 / 60)
    assert stats.missed is None  # counter read only once
    await send("Status01", "60.0;50.0;-;-;-;hwc")  # hot water: not a heating start
    await send("Status01", "60.0;50.0;-;-;-;off")
    assert hass.states.get(burner).state == "off"
    assert control.reader.stats().starts == 2
    await send("HcUnderHundredStarts", "33", 0)  # the boiler counted three heating starts
    assert control.reader.stats().missed == 2
    assert control.snapshot().as_dict()["stats"]["missed"] == 2
    await send("HcUnderHundredStarts", "5")  # counter reset: a new comparison
    assert control.reader.stats().missed is None
    await send("HcUnderHundredStarts", "6", 0)
    assert control.reader.stats().missed == 1
    freezer.tick(timedelta(hours=25))  # after a day the comparison begins anew
    await send("HcUnderHundredStarts", "9")
    assert control.reader.stats().missed == 1  # the last day's result until the next read
    await send("HcUnderHundredStarts", "9", 0)
    assert control.reader.stats().missed == 0
    await send("Flame", "off", 60)  # without Status01, Flame counts again
    await send("Flame", "on", 60)
    await send("Flame", "off", 0)
    assert control.reader.stats().starts == 1  # the runs of the day before dropped out


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_rise_enters_the_lead_time_on_its_own(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    # 05:00 (sleep preset); the plan rises to 21 °C at 06:00
    set_climate(
        hass,
        WOHNZIMMER,
        current_temperature=20.5,
        hvac_action="idle",
        bt_preset_temperatures={"sleep": 17.0},
    )
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    assert entry.runtime_data.scheduler.next_rise is not None
    control.set_params({"rise_lead": 30.0})  # off by default
    assert control.proposal is not None
    assert control.proposal.reason is Reason.NO_DEMAND
    freezer.move_to("2026-12-10T05:31:00+01:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert control.proposal.reason is Reason.RISE
    assert control.proposal.rooms == (WOHNZIMMER,)
    # what the room lacks (21 - 20.5 °C), not the size of the step (17 -> 21 °C)
    assert control.proposal.kelvin == pytest.approx(0.5)
    # and when it has come, the control knows (it shortens the block time)
    assert control.writer._rose_at is None
    freezer.move_to("2026-12-10T06:00:01+01:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert control.writer._rose_at == pytest.approx(hass.loop.time() - 1, abs=1)


@pytest.mark.parametrize("why", ["warm enough", "master switch off"])
@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_a_rise_that_brings_no_demand_is_not_noted(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    why: str,
) -> None:
    warm = why == "warm enough"
    set_climate(
        hass,
        WOHNZIMMER,
        current_temperature=22.0 if warm else 18.0,
        hvac_action="idle",
        bt_preset_temperatures={"sleep": 17.0},
    )
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    assert entry.runtime_data.scheduler.next_rise is not None
    if not warm:
        await entry.runtime_data.async_set_active(False)
        await hass.async_block_till_done()
    freezer.move_to("2026-12-10T06:00:01+01:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert control.writer._rose_at is None


@pytest.mark.parametrize("rooms", [(WOHNZIMMER, BAD), (BAD, WOHNZIMMER)])
@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_a_warm_room_does_not_hide_another_that_rises_at_the_same_time(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    rooms: tuple[str, ...],
) -> None:
    set_climate(
        hass,
        WOHNZIMMER,
        current_temperature=22.0,
        hvac_action="idle",
        bt_preset_temperatures={"sleep": 17.0},
    )
    set_climate(
        hass,
        BAD,
        current_temperature=18.0,
        hvac_action="idle",
        bt_preset_temperatures={"sleep": 17.0},
    )
    entry = await setup_with_heat_source(hass, hass_storage, rooms=rooms)
    control = entry.runtime_data.heat_source
    assert control is not None
    freezer.move_to("2026-12-10T06:00:01+01:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert control.writer._rose_at is not None


def gated_subscribe(control: Any) -> tuple[asyncio.Event, Any]:
    """Make the adapter's subscribe wait for the returned event."""
    gate = asyncio.Event()
    adapter = control.reader._adapter
    subscribe = adapter.async_subscribe

    async def slow_subscribe() -> Any:
        await gate.wait()
        return await subscribe()

    return gate, patch.object(adapter, "async_subscribe", slow_subscribe)


@pytest.mark.usefixtures("frozen")
async def test_mode_switches_while_the_start_waits_end_up_reading(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    """Review 5: off -> observe -> off -> observe while MQTT is slow must still read."""
    entry = await setup_with_heat_source(hass, hass_storage, mode="off")
    control = entry.runtime_data.heat_source
    assert control is not None
    gate, patched = gated_subscribe(control)
    with patched:
        await control.async_set_mode(HeatSourceMode.OBSERVE)
        await control.async_set_mode(HeatSourceMode.OFF)
        await control.async_set_mode(HeatSourceMode.OBSERVE)
        gate.set()
        await hass.async_block_till_done(wait_background_tasks=True)
    assert control.reader.reading
    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "50.0")
    await hass.async_block_till_done()
    assert control.reader.values().flow == 50.0


@pytest.mark.usefixtures("frozen")
async def test_stop_while_waiting_for_mqtt_leaves_nothing_running(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage, mode="off")
    control = entry.runtime_data.heat_source
    assert control is not None
    gate, patched = gated_subscribe(control)
    with patched:
        await control.async_set_mode(HeatSourceMode.OBSERVE)
        control.async_stop()  # unload while the start waits
        gate.set()
        await hass.async_block_till_done(wait_background_tasks=True)
    assert not control.reader.reading
    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "50.0")
    await hass.async_block_till_done()
    assert control.reader.values().flow is None


@pytest.mark.usefixtures("frozen")
async def test_retained_messages_are_ignored(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;55.0;60.0;-;0;0;1;0;0;0", retain=True)
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "on", retain=True)
    await hass.async_block_till_done()
    assert not control.reader.connected()
    assert control.reader.foreign() is None
    assert control.reader.values().flame is None


@pytest.mark.usefixtures("frozen")
async def test_removing_the_heat_source_clears_its_issue(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    assert ir.async_get(hass).async_get_issue(DOMAIN, ISSUE_HEAT_SOURCE_MQTT) is not None
    control = entry.runtime_data.heat_source
    for failure in WriteFailure:
        control._on_write_failure(failure)
    issues = (ISSUE_HEAT_SOURCE_MQTT, "heat_source_foreign", "heat_source_no_echo")
    assert all(ir.async_get(hass).async_get_issue(DOMAIN, i) for i in issues)
    (subentry,) = entry.subentries.values()
    hass.config_entries.async_remove_subentry(entry, subentry.subentry_id)
    await hass.async_block_till_done()
    assert not any(ir.async_get(hass).async_get_issue(DOMAIN, i) for i in issues)


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_params_action_applies_at_once(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    coordinator = entry.runtime_data
    control = coordinator.heat_source
    assert control is not None
    assert control.proposal is not None
    assert control.proposal.flow == 50.0  # 40 + 10 * 1
    await hass.services.async_call(
        DOMAIN, "set_heat_source_params", {"gain": 5, "flow_base": 35}, blocking=True
    )
    await hass.async_block_till_done()
    assert entry.runtime_data is coordinator  # no reload
    assert control.proposal.flow == 40.0  # 35 + 5 * 1
    (subentry,) = entry.subentries.values()
    assert (subentry.data["gain"], subentry.data["flow_base"]) == (5.0, 35.0)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "set_heat_source_params", {"flow_min": 55, "flow_max": 50}, blocking=True
        )
    for wrong in ({"gain": 99}, {"curve_reference": "lowest"}):
        with pytest.raises(vol_invalid()):
            await hass.services.async_call(DOMAIN, "set_heat_source_params", wrong, blocking=True)
    await hass.services.async_call(
        DOMAIN, "set_heat_source_params", {"curve_reference": "average"}, blocking=True
    )
    assert control.params.as_dict()["curve_reference"] == "average"
    # a parameter of 1.3 is accepted without an effect
    await hass.services.async_call(
        DOMAIN, "set_heat_source_params", {"ramp_step": 5, "gain": 6}, blocking=True
    )
    assert control.params.gain == 6.0
    (subentry,) = entry.subentries.values()
    assert "ramp_step" not in subentry.data


async def test_params_action_without_heat_source(hass: HomeAssistant, setup_heizplan: Any) -> None:
    await setup_heizplan()
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "set_heat_source_params", {"gain": 5}, blocking=True)


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_burner_and_pump_sensors(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    await setup_with_heat_source(hass, hass_storage)
    burner = sensor_id(hass, "binary_sensor", "burner")
    pump = sensor_id(hass, "binary_sensor", "heat_source_pump")
    assert hass.states.get(burner).state == "unavailable"
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "on")
    async_fire_mqtt_message(hass, "ebusd/bai/WP", '{"onoff": {"value": "on"}}')
    await hass.async_block_till_done()
    assert hass.states.get(burner).state == "on"  # the first value after a gap: at once
    freezer.tick(timedelta(seconds=31))  # later ones at most every 30 s
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(pump).state == "on"


def vol_invalid() -> type[Exception]:
    """The schema error of actions (probatio replaces voluptuous)."""
    import probatio  # noqa: PLC0415

    return probatio.Invalid


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_outdoor_temperature_moves_the_heating_curve(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    hass.states.async_set("sensor.aussen", "0.0", {"unit_of_measurement": "°C"})
    set_climate(hass, WOHNZIMMER, current_temperature=20.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    control.set_params({"curve_exponent": 1.0, "curve_slope": 1.0})
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"outdoor_sensor": "sensor.aussen"}}, blocking=True
    )
    await hass.async_block_till_done()
    assert control.proposal is not None
    assert control.proposal.flow == 40.0  # 20 + 1.0 * (20 - 0), no demand in K
    hass.states.async_set("sensor.aussen", "-10.0", {"unit_of_measurement": "°C"})
    await hass.async_block_till_done()
    assert control.proposal.flow == 50.0  # follows the sensor without other changes


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_the_outdoor_sensor_of_the_boiler_shows_what_the_curve_uses(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    hass.states.async_set("sensor.aussen", "5.0", {"unit_of_measurement": "°C"})
    await setup_with_heat_source(hass, hass_storage)
    entity_id = sensor_id(hass, "sensor", "outdoor_temperature")
    assert hass.states.get(entity_id).state == "unknown"  # no sensor chosen

    for sensor, value, shown in (
        ("sensor.aussen", "5.0", "5.0"),
        # too small a change to move the rounded flow: the sensor follows a little later
        ("sensor.aussen", "5.1", "5.0"),
        ("sensor.aussen", "5.1", "5.1"),
        ("", "5.1", "unknown"),
    ):
        hass.states.async_set("sensor.aussen", value, {"unit_of_measurement": "°C"})
        await hass.services.async_call(
            DOMAIN, "set_settings", {"values": {"outdoor_sensor": sensor}}, blocking=True
        )
        await hass.async_block_till_done()
        assert hass.states.get(entity_id).state == shown
        freezer.tick(31)
        async_fire_time_changed(hass)
        await hass.async_block_till_done()


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_a_failing_outdoor_sensor_keeps_the_last_value_for_hours(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    hass.states.async_set("sensor.aussen", "-10.0", {"unit_of_measurement": "°C"})
    set_climate(hass, WOHNZIMMER, current_temperature=20.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"outdoor_sensor": "sensor.aussen"}}, blocking=True
    )
    await hass.async_block_till_done()

    def outdoor() -> float | None:
        assert control.proposal is not None
        assert control.proposal.parts is not None
        assert control.snapshot().outdoor == control.proposal.parts.outdoor
        return control.proposal.parts.outdoor

    assert outdoor() == -10.0
    hass.states.async_set("sensor.aussen", "unavailable")
    await hass.async_block_till_done()
    assert outdoor() == -10.0
    freezer.tick(OUTDOOR_KEPT)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert outdoor() is None  # too old: the base value, without waiting for another change
    hass.states.async_set("sensor.aussen", "-8.0", {"unit_of_measurement": "°C"})
    await hass.async_block_till_done()
    assert outdoor() == -8.0
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"outdoor_sensor": ""}}, blocking=True
    )
    await hass.async_block_till_done()
    assert outdoor() is None  # not wanted any more: at once


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_the_curve_starts_from_the_target_of_the_heated_room(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    def climate(**attributes: Any) -> None:
        set_climate(
            hass, WOHNZIMMER, **{"current_temperature": 16.0, "hvac_action": "heating"} | attributes
        )

    hass.states.async_set("sensor.aussen", "0.0", {"unit_of_measurement": "°C"})
    known = {"sleep": 17.0}
    climate(preset_mode="sleep", temperature=17.0, bt_preset_temperatures=known)
    entry = await setup_with_heat_source(hass, hass_storage)
    coordinator = entry.runtime_data
    control = coordinator.heat_source
    assert control is not None
    control.set_params({"curve_reference": "highest"})
    await hass.services.async_call(
        DOMAIN, "set_settings", {"values": {"outdoor_sensor": "sensor.aussen"}}, blocking=True
    )

    async def room() -> float | None:
        await hass.async_block_till_done()
        return control.proposal.parts.room if control.proposal.parts else None

    assert await room() == 17.0  # 05:00: the planned preset
    climate(preset_mode="sleep", temperature=18.0)  # its temperature is unknown: the setpoint
    assert await room() == 18.0
    climate(preset_mode="sleep", temperature=18.0, current_temperature=18.0)
    assert await room() == 18.0  # warm enough, still heating
    control.set_params({"rise_lead": 30.0})
    climate(hvac_action="idle", preset_mode="sleep", bt_preset_temperatures=known)
    freezer.move_to("2026-12-10T05:31:00+01:00")
    async_fire_time_changed(hass)
    assert await room() == 21.0  # the target of the rise at 06:00
    await coordinator.async_set_room_enabled(WOHNZIMMER, False)
    climate(temperature=19.5)
    assert await room() == 19.5  # paused: the setpoint


async def test_subentry_flow_stores_clean_topic_parts(
    hass: HomeAssistant, mqtt_mock: MqttMockHAClient
) -> None:
    entry = MockConfigEntry(domain=DOMAIN, title="Heizplan", data={}, minor_version=3)
    entry.add_to_hass(hass)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "heat_source"), context={"source": "user"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {**SETUP, "mqtt_prefix": " ebusd/ ", "circuit": "bai "}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    (subentry,) = entry.subentries.values()
    assert (subentry.data["mqtt_prefix"], subentry.data["circuit"]) == ("ebusd", "bai")
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "heat_source"), context={"source": "user"}
    )
    assert result["type"] is FlowResultType.ABORT


@pytest.mark.usefixtures("frozen")
async def test_mode_select_is_a_configuration_entity(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    await setup_with_heat_source(hass, hass_storage)
    entity = er.async_get(hass).async_get(sensor_id(hass, "select", "heat_source_mode"))
    assert entity is not None
    assert entity.entity_category == EntityCategory.CONFIG


@pytest.mark.usefixtures("frozen")
async def test_stopping_does_not_cancel_the_shared_mqtt_wait(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Review of 1.2.2: the MQTT wait is one future shared with other integrations."""
    shared: asyncio.Future[bool] = hass.loop.create_future()

    async def wait(_hass: HomeAssistant) -> bool:
        return await shared

    hass.config.components.add("mqtt")
    with patch("homeassistant.components.mqtt.async_wait_for_mqtt_client", wait):
        entry = await setup_with_heat_source(hass, hass_storage)
        control = entry.runtime_data.heat_source
        assert control is not None
        await asyncio.sleep(0)
        await control.async_set_mode(HeatSourceMode.OFF)
        await asyncio.sleep(0)
        assert not shared.cancelled()
        shared.set_result(False)
        await hass.async_block_till_done()


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_boiler_values_as_sensors_and_link_to_ebusd(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    # ebusd's own device and one of its discovered entities
    ebusd_entry = MockConfigEntry(domain="mqtt")
    ebusd_entry.add_to_hass(hass)
    ebusd_device = dr.async_get(hass).async_get_or_create(
        config_entry_id=ebusd_entry.entry_id, identifiers={("mqtt", "ebusd_bai")}, name="bai"
    )
    er.async_get(hass).async_get_or_create(
        "sensor",
        "mqtt",
        "ebusd_bai_FlowTemp_temp",
        suggested_object_id="heating_ebusd_bai_flowtemp_temp",
        device_id=ebusd_device.id,
        config_entry=ebusd_entry,
    )
    entry = await setup_with_heat_source(hass, hass_storage)
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "on")
    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "52.5")
    async_fire_mqtt_message(hass, "ebusd/bai/ReturnTemp", "45.0")
    async_fire_mqtt_message(hass, "ebusd/bai/ModulationDesired", '{"0": {"value": 62.0}}')
    await hass.async_block_till_done()
    freezer.tick(10)
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "on")  # still burning
    async_fire_mqtt_message(hass, "ebusd/bai/HcHours", "2928")
    await hass.async_block_till_done()
    control = entry.runtime_data.heat_source
    assert control is not None
    control._notify()
    await hass.async_block_till_done()

    def state(key: str) -> str:
        found = hass.states.get(sensor_id(hass, "sensor", key))
        assert found is not None
        return found.state

    assert state("boiler_flow") == "52.5"
    assert state("boiler_return") == "45.0"
    assert state("boiler_spread") == "7.5"
    assert state("boiler_modulation") == "62.0"
    assert state("boiler_burner_hours") == "2928.0"
    assert state("boiler_pressure") == "unknown"
    # the modulation means nothing with the flame off
    async_fire_mqtt_message(hass, "ebusd/bai/Flame", "off")
    await hass.async_block_till_done()
    control._notify()
    await hass.async_block_till_done()
    assert state("boiler_modulation") == "unknown"

    (ours,) = dr.async_get(hass).async_get_devices(
        identifiers={(DOMAIN, f"{entry.entry_id}_{control.subentry_id}")},
        config_entry_id=entry.entry_id,
    )
    assert ours.via_device_id == ebusd_device.id


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_modulation_counts_only_between_two_burning_messages(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    """With the burner off the boiler reports 100 %."""
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    # what is asked for at the start only (the minute poll asks for a whole group)
    asked: list[tuple[str, ...]] = []
    request = control.reader._request
    control.reader._request = lambda messages: asked.append(messages) or request(messages)

    def at_start() -> int:
        return asked.count(("ModulationDesired",))

    async def seen(message: str, payload: str, seconds: int = 10) -> float | None:
        freezer.tick(seconds)
        async_fire_mqtt_message(hass, f"ebusd/bai/{message}", payload)
        await hass.async_block_till_done()
        value = control.reader.values().modulation
        found = hass.states.get(sensor_id(hass, "sensor", "boiler_modulation"))
        assert found is not None
        # the entity (its history) never shows anything else
        assert found.state == ("unknown" if value is None else str(value))
        return value

    burning, off = "46.0;42.0;-;-;-;on", "46.0;42.0;-;-;-;off"
    await seen("Status01", off)
    assert await seen("ModulationDesired", "100.0") is None
    assert at_start() == 0
    assert await seen("Status01", burning) is None  # not the 100 % from before
    assert at_start() == 1  # asked for at once
    assert await seen("Status01", burning) is None
    assert await seen("ModulationDesired", "50.0") is None  # is it still burning?
    assert await seen("Status01", burning) == 50.0
    assert at_start() == 1
    # the register jumps to 100 % shortly before the end: a message right after proves nothing
    assert await seen("ModulationDesired", "100.0") == 50.0
    assert await seen("Status01", burning, 4) == 50.0
    assert await seen("Status01", off) is None
    assert await seen("Status01", burning) is None
    assert await seen("ModulationDesired", "50.0") is None
    assert await seen("Status01", burning, 4) is None
    assert await seen("Status01", burning) == 50.0  # the message after that does
    # the burner has gone off, Heizplan does not know yet
    assert await seen("ModulationDesired", "100.0") == 50.0
    assert await seen("Status01", off) is None
    assert await seen("Status01", burning) is None  # the next run starts empty
    assert await seen("Status01", burning) is None
    assert at_start() == 3


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_boiler_sensors_without_ebusd_device(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    flow = sensor_id(hass, "sensor", "boiler_flow")
    assert hass.states.get(flow).state == "unavailable"  # nothing read yet: no connection
    async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "50.0")
    await hass.async_block_till_done()
    assert hass.states.get(flow).state == "50.0"
    # no ebusd device in the registry: no link, and the search gives up after a while
    (ours,) = dr.async_get(hass).async_get_devices(
        identifiers={(DOMAIN, f"{entry.entry_id}_{control.subentry_id}")},
        config_entry_id=entry.entry_id,
    )
    assert ours.via_device_id is None
    for _ in range(12):
        freezer.tick(timedelta(minutes=2))
        async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "50.0")
        async_fire_time_changed(hass, fire_all=True)
        await hass.async_block_till_done()
    assert control._link_attempts == 10
    # connection lost: unavailable
    freezer.tick(timedelta(minutes=4))
    async_fire_time_changed(hass, fire_all=True)
    await hass.async_block_till_done()
    assert hass.states.get(flow).state == "unavailable"
    await control.async_set_mode(HeatSourceMode.OFF)
    await hass.async_block_till_done()
    assert hass.states.get(flow).state == "unavailable"


BASIC_VALUES = (
    ("FlowTemp", "40.0"),
    ("ReturnTemp", "38.0"),
    ("Flame", "off"),
    ("Statenumber", "0"),
)


async def go_active(hass: HomeAssistant, entry: MockConfigEntry) -> list[float]:
    """Read some values, give the writer a clock of its own and switch to active."""
    control = entry.runtime_data.heat_source
    assert control is not None
    for topic, value in BASIC_VALUES:
        async_fire_mqtt_message(hass, f"ebusd/bai/{topic}", value)
    await hass.async_block_till_done()
    clock = [1000.0]
    control.writer._now = lambda: clock[0]  # type: ignore[method-assign]
    control.writer.heard()
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": sensor_id(hass, "select", "heat_source_mode"), "option": "active"},
        blocking=True,
    )
    await hass.async_block_till_done()
    return clock


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_active_sends_knows_its_echo_and_yields_to_another_controller(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    select = sensor_id(hass, "select", "heat_source_mode")
    with pytest.raises(ServiceValidationError):  # nothing read yet
        await hass.services.async_call(
            "select", "select_option", {"entity_id": select, "option": "active"}, blocking=True
        )
    mqtt_mock.async_publish.reset_mock()
    clock = await go_active(hass, entry)
    assert control.mode is HeatSourceMode.ACTIVE
    # 2 K demand: 40 + 10 * 2 = 60 °C; a run starts 15 K above the water (40); never retained
    assert ("ebusd/bai/SetMode/set", "auto;55.0;60;-;0;0;1;0;0;0", False) in published(mqtt_mock)
    assert hass.states.get(sensor_id(hass, "sensor", "heat_source_control")).state == "heating"

    for _ in range(3):  # ebusd may publish our echo more than once
        async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;55.0;60.0;-;0;0;1;0;0;0")
        await hass.async_block_till_done()
        assert control.mode is HeatSourceMode.ACTIVE
        assert control.reader.foreign() is None
        clock[0] += 3

    for mode in (HeatSourceMode.ACTIVE, HeatSourceMode.OBSERVE):
        async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;0.0;60.0;-;1;0;1;0;0;0")
        await hass.async_block_till_done()
        assert control.mode is mode  # the second time it is surely someone else: hands off
        clock[0] += 10
    assert not control.writer.sending
    assert ir.async_get(hass).async_get_issue(DOMAIN, "heat_source_foreign") is not None
    with pytest.raises(ServiceValidationError):  # the other controller is still there
        await hass.services.async_call(
            "select", "select_option", {"entity_id": select, "option": "active"}, blocking=True
        )


BLOCK_KEY = "heizplan.boiler_block"


async def report(hass: HomeAssistant, **changed: str) -> None:
    """The boiler's values arrive; then the writer decides."""
    for topic, value in {**dict(BASIC_VALUES), **changed}.items():
        async_fire_mqtt_message(hass, f"ebusd/bai/{topic}", value)
    await hass.async_block_till_done()
    (entry,) = hass.config_entries.async_entries(DOMAIN)
    entry.runtime_data.heat_source.writer.update()
    await hass.async_block_till_done()


async def run_until_pause(
    hass: HomeAssistant, entry: MockConfigEntry, mqtt_mock: MqttMockHAClient, freezer: Any
) -> None:
    """Switch to active; the burner burns for 15 minutes, ebusd echoes every send."""
    clock = await go_active(hass, entry)
    for minute in range(17):
        await report(hass, Flame="on" if 0 < minute < 16 else "off", FlowTemp="45.0")
        for topic, payload, _ in published(mqtt_mock):
            if topic.endswith("SetMode/set"):
                async_fire_mqtt_message(hass, "ebusd/bai/SetMode", payload)
        mqtt_mock.async_publish.reset_mock()
        await hass.async_block_till_done()
        clock[0] += 60
        freezer.tick(60)


@pytest.mark.usefixtures("frozen", "climate_calls")
@pytest.mark.parametrize("burns", ["no", "heating", "hot water"])
async def test_a_pause_goes_on_after_a_restart(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    burns: str,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=19.5, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    entry.runtime_data.heat_source.set_params({"run_pause": 45})
    await run_until_pause(hass, entry, mqtt_mock, freezer)
    writer = entry.runtime_data.heat_source.writer
    assert writer.command.why == "run_pause"
    began = hass_storage[BLOCK_KEY]["data"]["since"]
    assert began == pytest.approx(dt_util.utcnow().timestamp() - 60, abs=2)
    until = writer.until

    freezer.tick(240)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)  # subscribed again
    control = entry.runtime_data.heat_source
    assert control.writer.command.status == "silent"  # nothing read yet: still kept
    assert hass_storage[BLOCK_KEY]["data"]["since"] == began
    if burns == "hot water":  # says nothing about the radiators
        async_fire_mqtt_message(hass, "ebusd/bai/Status01", "45.0;40.0;-;-;-;hwc")
    await report(hass, Flame="off" if burns == "no" else "on")
    if burns == "heating":  # the boiler has followed its knob: the pause is over
        assert control.writer.command.status == "heating"
        assert hass_storage[BLOCK_KEY]["data"] == {}
        return
    assert control.writer.command.why == "run_pause"
    assert abs(control.writer.until - until) <= timedelta(minutes=1)
    # another controller: back to observe, which keeps nothing
    await control._async_change_mode(HeatSourceMode.OBSERVE)
    await hass.async_block_till_done()
    assert hass_storage[BLOCK_KEY]["data"] == {}


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_a_dry_run_keeps_no_pause(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=19.5, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    control.set_params({"run_pause": 45})
    clock = [1000.0]
    control.writer._now = lambda: clock[0]
    for minute in range(17):
        await report(hass, Flame="on" if 0 < minute < 16 else "off")
        clock[0] += 60
        freezer.tick(60)
    assert control.writer.command.why == "run_pause"
    assert BLOCK_KEY not in hass_storage


@pytest.mark.usefixtures("frozen", "climate_calls")
@pytest.mark.parametrize(
    ("now", "late", "why"),
    [
        ("05:42", False, "block_min"),
        ("06:02", False, "demand"),
        ("06:02", True, "demand"),
        ("06:20", False, "block_min"),
    ],
)
async def test_a_planned_rise_during_the_restart_shortens_the_block(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    now: str,
    late: bool,
    why: str,
) -> None:
    """The plan rises at 06:00; the block began 12 minutes ago. The thermostat may come
    back later than the boiler's values."""
    freezer.move_to(f"2026-12-10T{now}:00+01:00")

    def thermostat_is_back() -> None:
        set_climate(
            hass,
            WOHNZIMMER,
            current_temperature=18.0,
            hvac_action="heating",
            bt_preset_temperatures={"sleep": 17.0},
        )

    if late:
        hass.states.async_set(WOHNZIMMER, "unavailable")
    else:
        thermostat_is_back()
    began = dt_util.utcnow().timestamp() - 720
    hass_storage[BLOCK_KEY] = {
        "version": 1,
        "key": BLOCK_KEY,
        "data": {"since": began, "paused": False, "run": None, "ended": began - 60},
    }
    entry = await setup_with_heat_source(hass, hass_storage, mode="active")
    control = entry.runtime_data.heat_source
    control.set_params({"rise_lead": 0.0})
    await hass.async_block_till_done(wait_background_tasks=True)
    await report(hass)
    if late:
        assert control.writer.command.blocked
        thermostat_is_back()
        await report(hass)
    assert control.writer.command.why == why


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_the_setpoint_follows_the_water_with_every_status_message(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    clock = await go_active(hass, entry)
    writer = control.writer
    assert writer.command is not None
    assert (writer.command.flow, writer.command.adjusted) == (55.0, "soft")
    decisions = len(writer.diagnostics()["log"])
    sent = []
    for water in (50.0, 57.0, 58.0, 62.0):  # no other message, no tick
        clock[0] += 10
        mqtt_mock.async_publish.reset_mock()
        async_fire_mqtt_message(hass, "ebusd/bai/Status01", f"{water};50.0;-;-;-;on")
        await hass.async_block_till_done()
        sent += [payload for topic, payload, _ in published(mqtt_mock) if "SetMode" in topic]
    assert [text.split(";")[1] for text in sent] == ["56.0", "57.0", "60.0"]
    # the log keeps its room for other events: only the end of the soft start is noted
    events = [e["event"] for e in writer.diagnostics()["log"][decisions:]]
    assert events == ["decide", "send"]


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_active_without_echo_falls_back_to_observe(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    clock = await go_active(hass, entry)
    for _ in range(3):  # ebusd is away (no values either): that is no failure of writing
        clock[0] += 120
        control.writer.update()
        await hass.async_block_till_done()
    assert control.mode is HeatSourceMode.ACTIVE
    for _ in range(3):  # it is back but drops the writes (no --accesslevel=*)
        clock[0] += 20
        async_fire_mqtt_message(hass, "ebusd/bai/FlowTemp", "40.0")
        await hass.async_block_till_done()
        clock[0] += 100
        control.writer.update()
        await hass.async_block_till_done()
    assert control.mode is HeatSourceMode.OBSERVE
    assert ir.async_get(hass).async_get_issue(DOMAIN, "heat_source_no_echo") is not None

    # with the writes working again the user switches back; the notice goes away
    clock = await go_active(hass, entry)
    assert control.mode is HeatSourceMode.ACTIVE
    assert ir.async_get(hass).async_get_issue(DOMAIN, "heat_source_no_echo") is None


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_only_admins_switch_to_active_and_late_echoes_stay_ours(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    hass_read_only_user: MockUser,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    select = sensor_id(hass, "select", "heat_source_mode")
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            "select",
            "select_option",
            {"entity_id": select, "option": "active"},
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
        )
    assert control.mode is HeatSourceMode.OBSERVE

    await go_active(hass, entry)
    assert (
        hass.states.get(sensor_id(hass, "sensor", "heat_source_control")).attributes["why"]
        == "demand"
    )
    await hass.services.async_call(
        "select", "select_option", {"entity_id": select, "option": "observe"}, blocking=True
    )
    await hass.async_block_till_done()
    # the echo of the last send arrives after the switch: still ours, not a controller
    async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;55.0;60.0;-;0;0;1;0;0;0")
    await hass.async_block_till_done()
    assert control.reader.foreign() is None
    assert ir.async_get(hass).async_get_issue(DOMAIN, "heat_source_foreign") is None


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_observe_runs_dry(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    for topic, value in BASIC_VALUES:
        async_fire_mqtt_message(hass, f"ebusd/bai/{topic}", value)
    await hass.async_block_till_done()
    status_id = sensor_id(hass, "sensor", "heat_source_control")
    status = hass.states.get(status_id)
    assert status.state == "heating"
    assert status.attributes["dry_run"] is True
    assert float(hass.states.get(sensor_id(hass, "sensor", "control_flow")).state) == 50.0
    shown = control.snapshot().as_dict()["control"]
    assert (shown["dry_run"], shown["flow"]) == (True, 50.0)
    assert not [call for call in published(mqtt_mock) if call[0].endswith("SetMode/set")]
    # a decision made by the time alone reaches the sensor at once
    start = control.writer._now()
    control.writer._now = lambda: start + 700  # the start floor is over
    control.writer.update()
    assert float(hass.states.get(sensor_id(hass, "sensor", "control_flow")).state) == 50.0
    # the room controller may send what it likes meanwhile
    for _ in range(3):
        async_fire_mqtt_message(hass, "ebusd/bai/SetMode", "auto;50.0;60.0;-;0;0;1;0;0;0")
        await hass.async_block_till_done()
    assert control.reader.foreign() is not None
    assert control.mode is HeatSourceMode.OBSERVE
    assert [e["event"] for e in control.writer.diagnostics()["log"]][-1] == "decide"


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_unreachable_and_vanished_rooms(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    entry = await setup_with_heat_source(hass, hass_storage)
    control = entry.runtime_data.heat_source
    assert control is not None
    clock = await go_active(hass, entry)
    writer = control.writer

    def why() -> str:
        writer.update()
        return str(writer.command.why) if writer.command else ""

    hass.states.async_set(WOHNZIMMER, "unavailable")
    await hass.async_block_till_done()
    assert why() == "wait_rooms"  # a moment only: keep heating
    clock[0] += 601
    assert why() == "room_offline"  # too long: silent
    assert control.snapshot().as_dict()["control"]["offline"] == [WOHNZIMMER]
    with patch.object(entry.runtime_data.heat_watch, "demands", return_value={}):
        why()
        assert writer.offline == []  # removed: no reason any more


@pytest.mark.usefixtures("frozen", "climate_calls")
async def test_old_defaults_are_replaced_once(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    (subentry,) = entry.subentries.values()
    assert await hass.config_entries.async_unload(entry.entry_id)
    old = {**subentry.data, "rise_lead": 30.0, "gain": 8.0, "curve_slope": 1.0}
    del old["curve_exponent"]
    hass.config_entries.async_update_subentry(entry, subentry, data=old)
    hass.config_entries.async_update_entry(entry, minor_version=2)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    (subentry,) = entry.subentries.values()
    assert entry.minor_version == 3
    assert subentry.data["rise_lead"] == 0.0  # the old default
    assert subentry.data["gain"] == 8.0  # chosen by the user
    assert subentry.data["curve_slope"] == 1.2
    assert entry.runtime_data.heat_source.params.curve_exponent == 1.3  # new
