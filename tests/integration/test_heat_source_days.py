"""Daily statistics and warnings of the boiler."""

from __future__ import annotations

from dataclasses import replace
from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_mqtt_message
from pytest_homeassistant_custom_component.typing import MqttMockHAClient

from custom_components.heizplan.const import DAYS_STORAGE_KEY
from custom_components.heizplan.heat_source.command import Command, Status, Why
from custom_components.heizplan.logbook import describe

from .conftest import WOHNZIMMER, set_climate
from .test_heat_source import settled, setup_with_heat_source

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


async def test_steady_heating_counts_for_the_advice(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    hass.states.async_set("sensor.aussen", "5.0", {"unit_of_measurement": "°C"})
    set_climate(hass, WOHNZIMMER, current_temperature=19.0, hvac_action="heating")
    entry = await start(hass, hass_storage, outdoor_sensor="sensor.aussen")
    control = entry.runtime_data.heat_source
    log, now = control.days, dt_util.utcnow()

    def tick(minutes: int, command: Command, *, active: bool = True) -> int:
        log.tick(
            now + timedelta(minutes=minutes),
            active=active,
            proposal=control.proposal,
            command=command,
            params=control.params,
            outdoor=5.0,
        )
        return sum(day.steady for day in log.stats.days.values())

    heating = Command(Status.HEATING, Why.DEMAND, flow=50.0)
    assert control.proposal.kelvin > 0
    assert tick(0, heating) == 0
    assert tick(100, heating) == 0  # the target may be new
    assert tick(121, heating) == 1
    assert tick(123, Command(Status.WAITING, Why.RUN_PAUSE, blocked=True)) == 1
    assert tick(125, heating, active=False) == 1  # the room controller decided the flow
    control.params = replace(control.params, flow_min=60.0)
    control._recompute()
    assert tick(127, heating) == 1  # the minimum decides, not the curve


async def test_fault_is_told_once_and_when_it_is_over(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    sent: list[dict[str, Any]],
) -> None:
    entry = await start(hass, hass_storage)
    await seen(hass, "Currenterror", "-;-;-;-;-")
    assert sent == []
    for _ in range(2):
        await seen(hass, "Currenterror", '{"error": {"value": 28}, "error_1": {"value": null}}')
    (notice,) = sent
    assert notice["title"] == "⚠ Therme: Störung"
    assert "F.28" in notice["message"]
    assert describe(hass, entry.runtime_data.history[-2])["message"].endswith("Fehler F.28.")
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
    assert sent == []
    freezer.tick(601)
    await seen(hass, "WaterPressure", "0.62")
    assert [call["title"] for call in sent] == ["💧 Therme: Wasserdruck zu niedrig"]
    assert "0,6 bar" in sent[0]["message"]
    await seen(hass, "WaterPressure", "0.85")  # not enough to call it fine
    assert len(sent) == 1
    await seen(hass, "WaterPressure", "1.5")
    assert len(sent) == 2
    await seen(hass, "Statenumber", "53")
    freezer.tick(601)
    await seen(hass, "Statenumber", "53")
    assert "S.53" in sent[-1]["message"]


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
    assert "insgesamt 4-mal" in notice["message"]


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
