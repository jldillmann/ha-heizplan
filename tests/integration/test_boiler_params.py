"""Changing settings of the boiler: by hand only, checked, read back."""

from __future__ import annotations

import asyncio
from collections.abc import Iterator
from typing import Any
from unittest.mock import patch

from homeassistant.auth.const import GROUP_ID_ADMIN
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_mqtt_message
from pytest_homeassistant_custom_component.typing import MqttMockHAClient, WebSocketGenerator

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.heat_source import boiler_params
from custom_components.heizplan.logbook import describe

from .test_heat_source import settled, setup_with_heat_source

pytestmark = pytest.mark.usefixtures("frozen", "climate_calls")


@pytest.fixture
def expected_lingering_timers() -> bool:
    return True


class Boiler:
    """Answers like ebusd: a read returns the value, a write changes it."""

    def __init__(self, hass: HomeAssistant, mqtt_mock: MqttMockHAClient) -> None:
        self.hass = hass
        self.values = {
            "WPPostrunTime": "5",
            "BlockTimeHcMax": "20",
            "PartloadHcKW": "10",
            "HcPumpMode": "post_run",
        }
        self.writes: list[tuple[str, str]] = []
        self.readonly = self.silent = False
        self.most = 1000
        self.answers: list[str] = []  # given first, whatever the boiler has
        mqtt_mock.async_publish.side_effect = self.publish

    async def publish(self, topic: str, payload: str, *_args: Any, **_kwargs: Any) -> None:
        *_, name, what = topic.split("/")
        if name not in self.values:
            return
        if what == "set":
            self.writes.append((name, payload))
            if not self.readonly:
                limited = payload.isdigit() and int(payload) > self.most
                self.values[name] = str(self.most) if limited else payload
        elif not self.silent:
            value = self.answers.pop(0) if self.writes and self.answers else self.values[name]
            async_fire_mqtt_message(self.hass, f"ebusd/bai/{name}", value)


@pytest.fixture(autouse=True)
def quick() -> Iterator[None]:
    with patch.object(boiler_params, "SETTLE", 0):
        yield


@pytest.fixture
def boiler(hass: HomeAssistant, mqtt_mock: MqttMockHAClient) -> Boiler:
    return Boiler(hass, mqtt_mock)


class Card:
    """The websocket connection of a card."""

    def __init__(self, hass: HomeAssistant, client: Any) -> None:
        self.hass, self.client = hass, client

    async def set(self, key: str, value: Any, expected: Any) -> str | None:
        """Change a setting; the key of the error, None if it worked."""
        await self.client.send_json_auto_id(
            {
                "type": "heizplan/set_boiler_parameter",
                "parameter": key,
                "value": value,
                "expected": expected,
            }
        )
        answer = await self.client.receive_json()
        await self.hass.async_block_till_done()
        if answer["success"]:
            return None
        error = answer["error"]
        return str(error.get("translation_key") or error["code"])


async def start(
    hass: HomeAssistant, storage: dict[str, Any], ws: WebSocketGenerator
) -> tuple[MockConfigEntry, Card]:
    entry = await setup_with_heat_source(hass, storage)
    await hass.async_block_till_done()
    return entry, Card(hass, await ws(hass))


def shown(entry: MockConfigEntry) -> dict[str, dict[str, Any]]:
    source = entry.runtime_data.snapshot().heat_source.as_dict()
    return {p["key"]: p for p in source["boiler_params"]}


def last_event(hass: HomeAssistant, entry: MockConfigEntry) -> str:
    return str(describe(hass, entry.runtime_data.history[-1])["message"])


async def test_written_once_read_back_and_remembered(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    assert shown(entry)["postrun"] == {
        "key": "postrun",
        "value": 5,
        "original": None,
        "unit": "min",
        "minimum": 2,
        "maximum": 60,
        "options": [],
    }
    assert await card.set("postrun", 15, 5) is None
    assert boiler.writes == [("WPPostrunTime", "15")]
    assert (shown(entry)["postrun"]["value"], shown(entry)["postrun"]["original"]) == (15, 5)
    assert last_event(hass, entry) == "Therme: Pumpennachlauf (d.01) von 5 min auf 15 min"
    assert await card.set("postrun", 15, 15) is None  # already so
    assert len(boiler.writes) == 1

    # what the boiler had at first is remembered
    assert await hass.config_entries.async_reload(entry.entry_id)
    await settled(entry)
    await hass.async_block_till_done()
    assert await card.set("postrun", 20, 15) is None
    assert shown(entry)["postrun"]["original"] == 5
    assert await card.set("pump_mode", "permanent", "post_run") is None
    assert boiler.values["HcPumpMode"] == "permanent"


async def test_no_way_for_automations_and_none_without_rights(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
) -> None:
    await setup_with_heat_source(hass, hass_storage)
    # no action: nothing an automation, script or voice assistant could call
    assert not [name for name in hass.services.async_services()[DOMAIN] if "boiler" in name]
    reader = Card(hass, await hass_ws_client(hass, hass_read_only_access_token))
    assert await reader.set("postrun", 15, 5) == "unauthorized"
    app = await hass.auth.async_create_system_user("App", group_ids=[GROUP_ID_ADMIN])
    token = await hass.auth.async_create_refresh_token(app)
    access = hass.auth.async_create_access_token(token)
    assert await Card(hass, await hass_ws_client(hass, access)).set("postrun", 15, 5) == (
        "unauthorized"
    )
    assert boiler.writes == []


async def test_values_that_are_not_allowed(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    for key, value, now in (
        ("postrun", 0, 5),
        ("postrun", 61, 5),
        ("postrun", 7.5, 5),
        ("postrun", "x", 5),
        ("postrun", "nan", 5),
        ("postrun", "inf", 5),
        ("block_time", 1, 20),
        ("partload_kw", 11, 10),  # more than it had
        ("partload_kw", 3, 10),
        ("pump_mode", "off", "post_run"),
        ("pump_mode", 1, "post_run"),
    ):
        assert await card.set(key, value, now) == "boiler_param_invalid", value
    assert await card.set("postrun", 15, 6) == "boiler_param_changed"
    assert await card.set("postrun", None, 5) == "invalid_format"
    assert await card.set("flowset_max", 60, 75) == "invalid_format"
    assert boiler.writes == []
    assert await card.set("partload_kw", 6, 10) is None
    assert shown(entry)["partload_kw"]["maximum"] == 10
    assert await card.set("partload_kw", 10, 6) is None
    # a boiler that knows other pump modes
    boiler.values["HcPumpMode"] = "comfort"
    assert await card.set("pump_mode", "permanent", "comfort") == "boiler_param_unknown"
    assert "pump_mode" not in shown(entry)


async def test_a_write_the_boiler_does_not_take(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    boiler.readonly = True
    boiler.answers = ["15"]  # ebusd repeats what it was to write
    assert await card.set("postrun", 15, 5) == "boiler_param_refused"
    assert (shown(entry)["postrun"]["value"], shown(entry)["postrun"]["original"]) == (5, 5)
    # it took another value than wanted
    boiler.readonly, boiler.most = False, 10
    assert await card.set("postrun", 15, 5) == "boiler_param_other"
    assert (shown(entry)["postrun"]["value"], shown(entry)["postrun"]["original"]) == (10, 5)


async def test_an_old_value_still_on_its_way_does_not_mislead(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    boiler.answers = ["10"]
    assert await card.set("partload_kw", 6, 10) is None
    assert (shown(entry)["partload_kw"]["value"], shown(entry)["partload_kw"]["original"]) == (
        6,
        10,
    )


async def test_stale_answers_do_not_block_the_way_back(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    boiler.answers = ["10", "10"]  # although the boiler took it
    assert await card.set("partload_kw", 6, 10) == "boiler_param_refused"
    async_fire_mqtt_message(hass, "ebusd/bai/PartloadHcKW", "6")  # the next poll
    await hass.async_block_till_done()
    assert shown(entry)["partload_kw"]["maximum"] == 10
    assert await card.set("partload_kw", 10, 6) is None


async def test_a_cancelled_write_is_remembered(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, _card = await start(hass, hass_storage, hass_ws_client)
    params = entry.runtime_data.heat_source.boiler_params
    with (
        patch.object(params._reader, "async_write_param", side_effect=asyncio.CancelledError),
        pytest.raises(asyncio.CancelledError),
    ):
        await params.async_set("partload_kw", 6, 10)
    assert params.originals == {"partload_kw": 10}
    assert "nicht bestätigt" in last_event(hass, entry)


async def test_nothing_to_remember_when_nothing_was_sent(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    params = entry.runtime_data.heat_source.boiler_params
    with patch.object(params._reader, "async_write_param", return_value=False):
        assert await card.set("partload_kw", 6, 10) == "boiler_param_not_sent"
    assert params.originals == {}


async def test_the_way_back_is_known_without_a_confirmation(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
) -> None:
    entry, card = await start(hass, hass_storage, hass_ws_client)
    boiler.answers = ["10", "6", "10", "6"]  # never twice the same
    assert await card.set("partload_kw", 6, 10) == "boiler_param_unclear"
    assert shown(entry)["partload_kw"]["original"] == 10
    assert last_event(hass, entry) == (
        "Therme: Teillast (d.00) geändert, nicht bestätigt (vorher 10 kW)"
    )
    assert await card.set("partload_kw", 10, 6) is None


async def test_without_an_answer_nothing_is_written(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    boiler: Boiler,
    hass_ws_client: WebSocketGenerator,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(boiler_params, "ANSWER", 0)
    _entry, card = await start(hass, hass_storage, hass_ws_client)
    boiler.silent = True
    assert await card.set("postrun", 15, 5) == "boiler_param_unknown"
    assert boiler.writes == []
