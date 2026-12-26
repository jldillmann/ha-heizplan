"""Daily statistics and warnings of the boiler."""

from __future__ import annotations

import asyncio
from dataclasses import replace
from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_mqtt_message,
    async_fire_time_changed,
    async_mock_service,
)
from pytest_homeassistant_custom_component.typing import MqttMockHAClient

from custom_components.heizplan.const import DAYS_STORAGE_KEY
from custom_components.heizplan.heat_source.command import Command, Status, Why
from custom_components.heizplan.heat_source.logic import HeatSourceMode, Reason
from custom_components.heizplan.logbook import describe

from .conftest import WOHNZIMMER, set_climate
from .test_heat_source import go_active, settled, setup_with_heat_source

pytestmark = pytest.mark.usefixtures("frozen", "climate_calls")

ON, OFF = "46.0;42.0;-;-;-;on", "46.0;42.0;-;-;-;off"


@pytest.fixture
def expected_lingering_timers() -> bool:
    return True


@pytest.fixture
def sent(hass: HomeAssistant) -> list[dict[str, Any]]:
    """What reaches the phone."""
    calls: list[dict[str, Any]] = []

    @callback
    def record(call: ServiceCall) -> None:
        calls.append(dict(call.data))

    hass.services.async_register("notify", "mobile_app_phone", record)
    return calls


async def seen(hass: HomeAssistant, message: str, payload: str) -> None:
    async_fire_mqtt_message(hass, f"ebusd/bai/{message}", payload)
    await hass.async_block_till_done()


def days(entry: MockConfigEntry) -> dict[str, Any]:
    return entry.runtime_data.snapshot().heat_source.as_dict()["days"]


async def start(hass: HomeAssistant, storage: dict[str, Any], **settings: Any) -> MockConfigEntry:
    entry = await setup_with_heat_source(hass, storage)
    coordinator = entry.runtime_data
    await coordinator.async_set_settings(
        replace(coordinator.data.settings, notify_action="notify.mobile_app_phone", **settings)
    )
    return entry


async def test_counts_runs_and_time_over_a_reload(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    hass.states.async_set("sensor.aussen", "5.0", {"unit_of_measurement": "°C"})
    entry = await start(hass, hass_storage, outdoor_sensor="sensor.aussen")
    await seen(hass, "Status01", OFF)
    for modulation in ("50", "50", "100"):
        freezer.tick(10)
        await seen(hass, "Status01", ON)
        await seen(hass, "ModulationDesired", modulation)
    freezer.tick(10)
    await seen(hass, "Status01", ON)
    freezer.tick(10)
    await seen(hass, "Status01", OFF)
    control = entry.runtime_data.heat_source
    for _ in range(30):
        control.reader._take_sample(dt_util.utcnow())
    (today,) = days(entry)["days"]
    assert (today["starts"], today["minutes"], today["low"]) == (1, 0.7, 67)
    assert (today["hours"], today["outdoor"], today["mode"]) == (1.0, 5.0, "observe")

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    assert days(entry)["days"] == [today]
    assert hass_storage[DAYS_STORAGE_KEY]["data"]["limiter"] is None
    # nothing is counted while the boiler is not read
    control = entry.runtime_data.heat_source
    freezer.tick(600)
    control.reader._take_sample(dt_util.utcnow())
    assert days(entry)["days"] == [today]


async def test_what_counts_for_the_advice(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
) -> None:
    hass.states.async_set("sensor.aussen", "5.0", {"unit_of_measurement": "°C"})
    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    entry = await start(hass, hass_storage, outdoor_sensor="sensor.aussen")
    control = entry.runtime_data.heat_source
    log, begin = control.days, dt_util.utcnow()
    heating = Command(Status.HEATING, Why.DEMAND, flow=50.0)
    clock = [0]

    def ticks(minutes: int, command: Command = heating, **changed: Any) -> tuple[int, int]:
        """How many of these ticks count: in all, and with a room that stays too cool."""
        before = counted()
        for _ in range(minutes // 2):
            clock[0] += 2
            log.tick(
                begin + timedelta(minutes=clock[0]),
                **{
                    "active": True,
                    "proposal": control.proposal,
                    "command": command,
                    "params": control.params,
                    "outdoor": 5.0,
                    **changed,
                },
            )
        after = counted()
        return after[0] - before[0], after[1] - before[1]

    def counted() -> tuple[int, int]:
        found = log.stats.days.values()
        return sum(day.decided for day in found), sum(day.steady for day in found)

    assert ticks(120) == (60, 0)  # the target may be new
    assert ticks(20) == (10, 10)
    # the rooms get another flow than the curve says
    assert ticks(20, Command(Status.WAITING, Why.RUN_PAUSE, blocked=True)) == (0, 0)
    assert ticks(20, replace(heating, adjusted="soft")) == (0, 0)
    assert ticks(20, replace(heating, adjusted="hold")) == (10, 10)
    # nor while the room controller or the knob decides or nothing is read, and then it has
    # to be heated for a while again
    for changed in ({"active": False}, {"knob": 45.0}):
        assert ticks(20, **changed) == (0, 0)
        assert ticks(120) == (60, 0)
        assert ticks(10) == (5, 5)
    clock[0] += 60
    assert ticks(120) == (60, 0)
    assert ticks(10) == (5, 5)
    # it is getting warmer: what it lacks now says nothing yet
    warming = control.proposal
    for _ in range(40):
        warming = replace(warming, kelvin=warming.kelvin - 0.02)
        ticks(2, proposal=warming)
    assert ticks(10, proposal=warming) == (5, 0)
    assert ticks(70, proposal=warming)[1] > 0  # it stays there
    # a planned rise is no demand yet, and the clock begins anew
    assert ticks(20, proposal=replace(warming, reason=Reason.RISE)) == (0, 0)
    assert ticks(20) == (10, 0)
    control.params = replace(control.params, flow_min=60.0)
    control._recompute()
    assert ticks(20) == (0, 0)  # the minimum decides, not the curve


async def test_fault_is_told_once_and_when_it_is_over(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    entry = await start(hass, hass_storage)
    await seen(hass, "Currenterror", "-;-;-;-;-")
    assert sent == []
    for _ in range(2):
        await seen(hass, "Currenterror", '{"error": {"value": 28}, "error_1": {"value": null}}')
    (notice,) = sent
    assert notice["title"] == "⚠ Therme: Fehler F.28"
    texts = [describe(hass, event)["message"] for event in entry.runtime_data.history]
    assert "Therme: Fehler F.28" in texts
    # it is known over a restart, and only the error itself says it is over
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    await seen(hass, "Statenumber", "0")
    await seen(hass, "Currenterror", "28;-;-;-;-")
    assert len(sent) == 1
    await seen(hass, "Currenterror", "22;-;-;-;-")  # another one
    assert sent[-1]["title"] == "⚠ Therme: Fehler F.22"
    sent.clear()
    await seen(hass, "Currenterror", '{"error": {"value": null}}')
    assert [call["message"] for call in sent] == ["clear_notification"]


async def test_states_and_pressure_must_last(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    await start(hass, hass_storage)
    await seen(hass, "Statenumber", "53")
    await seen(hass, "WaterPressure", "0.62")
    freezer.tick(60)
    await seen(hass, "Statenumber", "0")  # only passing through
    freezer.tick(601)
    await seen(hass, "WaterPressure", "0.000;cutoff")  # a broken sensor says nothing
    assert sent == []
    await seen(hass, "WaterPressure", "0.62")
    assert [call["title"] for call in sent] == ["💧 Therme: Wasserdruck nur noch 0,6 bar"]
    # it rises with the water temperature and falls again
    for pressure in ("1.1", "0.7", "0.95", "1.1"):
        freezer.tick(3600)
        await seen(hass, "WaterPressure", pressure)
    assert len(sent) == 1
    freezer.tick(6 * 3600)
    await seen(hass, "WaterPressure", "1.5")
    assert [call["message"] for call in sent[1:]] == ["clear_notification"]
    await seen(hass, "Statenumber", "53")
    freezer.tick(601)
    await seen(hass, "Statenumber", "53")
    assert sent[-1]["title"] == "⚠ Therme: Status S.53"
    freezer.tick(601)
    await seen(hass, "Currenterror", "-;-;-;-;-")  # the state is not known: not over
    assert sent[-1]["title"] == "⚠ Therme: Status S.53"


async def test_overheating_is_noticed_over_a_restart(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    sent: list[dict[str, Any]],
) -> None:
    entry = await start(hass, hass_storage)
    await seen(hass, "DeactivationsTemplimiter", "3")  # from before Heizplan
    assert sent == []
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    await seen(hass, "DeactivationsTemplimiter", "4")
    await seen(hass, "DeactivationsTemplimiter", "4")
    (notice,) = sent
    assert "insgesamt 4-mal" in notice["title"]


async def test_a_notice_that_reached_nobody_is_tried_again(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await start(hass, hass_storage)  # the phone is not there yet
    for _ in range(3):
        await seen(hass, "Currenterror", "28;-;-;-;-")
        freezer.tick(601)
    noted = [event["event"] for event in entry.runtime_data.history]
    assert (noted.count("notify"), noted.count("boiler_alert")) == (1, 1)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    for _ in range(3):
        await seen(hass, "Currenterror", "28;-;-;-;-")
        assert len(calls) == 1
        freezer.tick(601)


async def test_a_fault_over_before_its_notice_arrives(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    await start(hass, hass_storage)
    arrived: list[str] = []
    gate = asyncio.Event()

    async def slow(call: ServiceCall) -> None:
        await gate.wait()
        arrived.append(call.data["message"])

    hass.services.async_register("notify", "mobile_app_phone", slow)
    for error in ("28;-;-;-;-", "-;-;-;-;-"):
        async_fire_mqtt_message(hass, "ebusd/bai/Currenterror", error)
        for _ in range(10):
            await asyncio.sleep(0)
    gate.set()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert arrived[1:] == ["clear_notification"]


async def test_switched_off_while_a_notice_waits(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await start(hass, hass_storage)
    await seen(hass, "Currenterror", "28;-;-;-;-")
    coordinator = entry.runtime_data
    await coordinator.async_set_settings(replace(coordinator.data.settings, boiler_notice=False))
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    freezer.tick(601)
    await seen(hass, "Currenterror", "28;-;-;-;-")
    assert calls == []


async def test_the_notices_can_be_switched_off(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    sent: list[dict[str, Any]],
) -> None:
    entry = await start(hass, hass_storage, boiler_notice=False)
    await seen(hass, "Currenterror", "28;-;-;-;-")
    await seen(hass, "Currenterror", "-;-;-;-;-")
    assert sent == []
    assert describe(hass, entry.runtime_data.history[-1])["message"] == "Therme: Störung behoben"


async def silence(hass: HomeAssistant, entry: MockConfigEntry, freezer: Any, minutes: int) -> None:
    """No value from the boiler; the samples go on every two minutes."""
    control = entry.runtime_data.heat_source
    for _ in range(minutes // 2):
        freezer.tick(120)
        control.reader._take_sample(dt_util.utcnow())
        await hass.async_block_till_done(wait_background_tasks=True)


async def test_active_control_that_sends_nothing_is_told(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage)
    await silence(hass, entry, freezer, 60)
    assert sent == []  # only observing
    await go_active(hass, entry)
    await silence(hass, entry, freezer, 30)
    assert sent == []
    await silence(hass, entry, freezer, 60)
    (notice,) = sent
    assert notice["title"] == "🔥 Therme: Heizplan kann nicht steuern"
    assert "Läuft ebusd?" in notice["message"]
    for minute in range(17):  # values again: over when it lasts
        for name, value in (("Status01", ON), ("Statenumber", "4"), ("FlowTemp", "46.0")):
            await seen(hass, name, value)
        assert len(sent) == (1 if minute < 15 else 2)
        freezer.tick(60)
    assert sent[1]["message"] == "clear_notification"
    # silent again, and the user gives up: the notice goes, but nobody "steers again"
    await silence(hass, entry, freezer, 60)
    assert len(sent) == 3
    await entry.runtime_data.heat_source.async_set_mode(HeatSourceMode.OBSERVE)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert [call["message"] for call in sent[3:]] == ["clear_notification"]
    texts = [describe(hass, event)["message"] for event in entry.runtime_data.history]
    assert texts.count("Therme: Heizplan steuert wieder") == 1


async def test_an_unreachable_room_is_named(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage)
    alerts = entry.runtime_data.heat_source.alerts
    offline = Command(Status.SILENT, "room_offline")
    for _ in range(2):
        alerts.check_control(dt_util.utcnow(), offline, [WOHNZIMMER])
        freezer.tick(1801)
    alerts.check(dt_util.utcnow())
    await hass.async_block_till_done(wait_background_tasks=True)
    assert sent[0]["message"].startswith("Nicht erreichbar: ")


async def test_the_fall_back_is_told_until_it_arrives(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage, boiler_notice=False)  # the phone is not there yet
    await go_active(hass, entry)
    for _ in range(2):
        await seen(hass, "SetMode", "auto;0.0;60.0;-;1;0;1;0;0;0")
    assert entry.runtime_data.heat_source.mode is HeatSourceMode.OBSERVE
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    calls = async_mock_service(hass, "notify", "mobile_app_phone")
    for _ in range(3):
        freezer.tick(601)
        await seen(hass, "Status01", OFF)
    (call,) = calls
    assert call.data["title"] == "🔥 Therme: anderer Regler erkannt"


async def test_silent_time_is_not_heizplans(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage)
    await go_active(hass, entry)
    control = entry.runtime_data.heat_source
    for status, why, active in (
        (Status.HEATING, Why.DEMAND, 1),
        (Status.SILENT, "room_offline", 1),
        (Status.SILENT, Why.FROST, 2),
    ):
        control.writer.command = Command(status, why)
        control._on_tick(dt_util.utcnow())
        (day,) = control.days.stats.days.values()
        assert day.active == active


async def test_echoes_from_before_a_reload_are_no_other_controller(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage)
    await go_active(hass, entry)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    control = entry.runtime_data.heat_source
    clock = control.writer._now()
    control.writer._now = lambda: clock
    for later, mode in ((0, "active"), (10, "active"), (80, "active"), (90, "observe")):
        control.writer._now = lambda later=later: clock + later
        await seen(hass, "SetMode", "auto;33.0;60.0;-;0;0;1;0;0;0")
        assert control.mode == mode


async def test_a_connection_that_comes_and_goes_is_one_trouble(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    entry = await start(hass, hass_storage)
    alerts = entry.runtime_data.heat_source.alerts
    silent, fine = Command(Status.SILENT, "stale"), Command(Status.HEATING, Why.DEMAND)
    frost = Command(Status.SILENT, Why.FROST)

    async def minutes(command: Command, count: int) -> int:
        for _ in range(count):
            freezer.tick(60)
            alerts.check_control(dt_util.utcnow(), command, [])
            alerts.check(dt_util.utcnow())
            await hass.async_block_till_done(wait_background_tasks=True)
        return len(sent)

    for _ in range(4):  # short silences between long control are nothing
        assert await minutes(silent, 10) == 0
        assert await minutes(fine, 10) == 0
    await minutes(silent, 20)
    await minutes(fine, 2)
    assert await minutes(silent, 20) == 1
    for _ in range(4):
        await minutes(fine, 7)
        assert await minutes(silent, 36) == 1
    assert await minutes(frost, 30) == 1  # not "steuert wieder"
    assert await minutes(fine, 17) == 2


async def test_active_without_mqtt_is_told(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    sent: list[dict[str, Any]],
) -> None:
    set_climate(hass, WOHNZIMMER, current_temperature=18.0, hvac_action="heating")
    entry = await start(hass, hass_storage)
    await go_active(hass, entry)
    entry.runtime_data.heat_source.reader.stop()  # it tells nothing any more
    for _ in range(20):
        freezer.tick(121)
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)
    assert [call["title"] for call in sent] == ["🔥 Therme: Heizplan kann nicht steuern"]
