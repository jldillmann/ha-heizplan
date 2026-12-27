"""Gas consumption: counters over ebusd, readings by action, sensors, storage."""

from __future__ import annotations

import asyncio
from datetime import timedelta
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_fire_mqtt_message,
)
from pytest_homeassistant_custom_component.typing import MqttMockHAClient

from custom_components.heizplan.const import DOMAIN, GAS_STORAGE_KEY
from custom_components.heizplan.heat_source import gas_meter

from .test_heat_source import published, sensor_id, settled, setup_with_heat_source

pytestmark = pytest.mark.usefixtures("frozen", "climate_calls")

NAMES = [f"PrEnergySum{circuit}{stage}" for circuit in ("Hc", "Hwc") for stage in (1, 2, 3)]


@pytest.fixture
def expected_lingering_timers() -> bool:
    return True


async def counters(hass: HomeAssistant, hc1: float, hc3: float = 0) -> None:
    for name in NAMES:
        value = {"PrEnergySumHc1": hc1, "PrEnergySumHc3": hc3}.get(name, 0)
        async_fire_mqtt_message(hass, f"ebusd/bai/{name}", f'{{"0": {{"value": {value}}}}}')
    await hass.async_block_till_done()


async def enter(
    hass: HomeAssistant, value: float, answer: tuple[float, ...] | None = None, **data: Any
) -> None:
    """Enter a reading; ``answer``: the counters the boiler reports when asked."""
    call = hass.async_create_task(
        hass.services.async_call(DOMAIN, "add_gas_reading", {"value": value, **data}, blocking=True)
    )
    for _ in range(10):
        await asyncio.sleep(0)
    if answer is not None:
        assert not call.done()  # waits for them
        await counters(hass, *answer)
    await call


def state(hass: HomeAssistant, key: str) -> str:
    found = hass.states.get(sensor_id(hass, "sensor", key))
    assert found is not None
    return found.state


def gas(entry: MockConfigEntry) -> dict[str, Any]:
    return entry.runtime_data.snapshot().heat_source.as_dict()["gas"]


async def test_two_readings_give_the_consumption(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    assert not gas(entry)["available"]
    assert state(hass, "gas_total") == "unavailable"
    with pytest.raises(ServiceValidationError) as err:
        await enter(hass, 100)
    assert err.value.translation_key == "gas_no_counter"

    await counters(hass, 500_000_000, 40_000_000)
    entry.runtime_data.heat_source._notify()
    await hass.async_block_till_done()
    assert state(hass, "gas_total") == "unknown"
    mqtt_mock.async_publish.reset_mock()
    await enter(hass, 1000.5, (500_000_000, 40_000_000))
    # the counters are read at that moment
    assert {f"ebusd/bai/{name}/get" for name in NAMES} <= {p[0] for p in published(mqtt_mock)}
    freezer.tick(timedelta(days=2))
    await counters(hass, 500_500_000, 40_400_000)
    await enter(hass, 1003.5, (500_600_000, 40_400_000))
    assert state(hass, "gas_total") == "0.0"
    freezer.tick(timedelta(hours=1))
    await counters(hass, 500_700_000, 40_500_000)
    assert float(state(hass, "gas_total")) == pytest.approx(0.6)
    assert float(state(hass, "gas_energy")) == pytest.approx(6.3)
    found = gas(entry)
    assert found["meter"] == pytest.approx(1004.1)
    assert float(state(hass, "gas_meter")) == pytest.approx(1004.1)
    assert [r["value"] for r in found["readings"]] == [1000.5, 1003.5]
    assert found["accuracy"] is not None

    # all of it survives a reload at once, also what waited to be saved
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(entry)
    assert gas(entry) == found
    assert hass_storage[GAS_STORAGE_KEY]["data"]["counters"]["energy_hc1"] == 500_700_000


async def test_the_meter_moves_to_every_reading(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    await counters(hass, 500_000_000, 40_000_000)
    entry.runtime_data.heat_source._notify()
    await hass.async_block_till_done()
    assert state(hass, "gas_meter") == "unknown"
    await enter(hass, 1000.5, (500_000_000, 40_000_000))
    assert state(hass, "gas_meter") == "1000.5"
    freezer.tick(timedelta(hours=5))
    await counters(hass, 500_180_000, 40_000_000)
    assert state(hass, "gas_meter") == "unknown"  # the power is not known yet
    async_fire_mqtt_message(hass, "ebusd/bai/PartloadHcKW", '{"power": {"value": 10}}')
    # 5 h at 20 %: 10 kWh, with one reading only roughly 10 / (10.5 * 0.92) m³
    await counters(hass, 500_360_000, 40_000_000)
    assert float(state(hass, "gas_meter")) == pytest.approx(1001.535, abs=0.001)
    await enter(hass, 1001.4, (500_360_000, 40_000_000))  # it moves down
    assert state(hass, "gas_meter") == "1001.4"
    assert state(hass, "gas_total") == "unknown"  # not 1 m³ yet
    freezer.tick(timedelta(hours=5))
    await counters(hass, 500_720_000, 40_000_000)
    await enter(hass, 1002.8, (500_720_000, 40_000_000))  # and up
    assert state(hass, "gas_meter") == "1002.8"
    found = hass.states.get(sensor_id(hass, "sensor", "gas_meter"))
    assert found is not None
    assert "state_class" not in found.attributes


async def test_older_readings(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
) -> None:
    entry = await setup_with_heat_source(hass, hass_storage)
    begin = dt_util.utcnow()
    for _ in range(5):
        await counters(hass, 1_000_000)
        freezer.tick(timedelta(minutes=15))
    for value in range(1_100_000, 2_100_000, 100_000):
        await counters(hass, value)
        freezer.tick(timedelta(minutes=15))

    async def refused(value: float, **data: Any) -> str | None:
        with pytest.raises(ServiceValidationError) as err:
            await enter(hass, value, **data)
        return err.value.translation_key

    hour = timedelta(hours=1)
    assert await refused(99, at=begin - hour) == "gas_reading_too_old"
    assert await refused(99, at=dt_util.utcnow() + hour) == "gas_reading_future"
    await enter(hass, 100, at=begin + hour / 2)
    await enter(hass, 103, (2_000_000,))
    assert await refused(104, at=begin + hour * 0.75) == "gas_reading_order"
    # from before Heizplan counted, with the counter written down then
    await enter(hass, 98.5, at=begin - 5 * hour, counter=500_000)
    meter = entry.runtime_data.heat_source.gas
    assert [r.units for r in meter.state.readings] == [-500_000, 0, 1_000_000]
    assert meter.state.calibration.factor == pytest.approx(3e-6)

    first = gas(entry)["readings"][0]["at"]
    await hass.services.async_call(DOMAIN, "remove_gas_reading", {"at": first}, blocking=True)
    assert len(gas(entry)["readings"]) == 2
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "remove_gas_reading", {"at": first}, blocking=True)
    await hass.services.async_call(DOMAIN, "set_gas_energy", {"energy": 11.2}, blocking=True)
    assert gas(entry)["energy"] == 11.2


async def test_only_administrators_enter_readings(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    hass_read_only_user: MockUser,
) -> None:
    await setup_with_heat_source(hass, hass_storage)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            "add_gas_reading",
            {"value": 1},
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
        )


async def test_damaged_storage_begins_anew(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    caplog: pytest.LogCaptureFixture,
) -> None:
    hass_storage[GAS_STORAGE_KEY] = {"version": 1, "key": GAS_STORAGE_KEY, "data": {"units": "x"}}
    entry = await setup_with_heat_source(hass, hass_storage)
    assert gas(entry)["readings"] == []
    assert "heizplan.gas is unusable" in caplog.text
    assert hass_storage[f"{GAS_STORAGE_KEY}_damaged"]["data"] == {"units": "x"}


async def test_the_file_of_a_newer_version_is_left_alone(
    hass: HomeAssistant, hass_storage: dict[str, Any], mqtt_mock: MqttMockHAClient
) -> None:
    newer = {"version": 9, "key": GAS_STORAGE_KEY, "data": {"new": 1}}
    hass_storage[GAS_STORAGE_KEY] = dict(newer)
    entry = await setup_with_heat_source(hass, hass_storage)  # Heizplan runs
    await counters(hass, 1_000)
    await enter(hass, 100, (2_000,))
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass_storage[GAS_STORAGE_KEY] == newer


async def test_a_reading_needs_fresh_counters(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    mqtt_mock: MqttMockHAClient,
    freezer: FrozenDateTimeFactory,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(gas_meter, "FRESH_WAIT", 0)  # the boiler does not answer
    entry = await setup_with_heat_source(hass, hass_storage)
    await counters(hass, 1_000)
    freezer.tick(timedelta(minutes=5))
    await enter(hass, 100)
    freezer.tick(timedelta(minutes=30))
    with pytest.raises(ServiceValidationError) as err:
        await enter(hass, 101)
    assert err.value.translation_key == "gas_no_counter"
    assert len(gas(entry)["readings"]) == 1
