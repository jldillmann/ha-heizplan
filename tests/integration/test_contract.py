"""Contract between the integration and the card (``frontend/src/types.ts``).

The keys of the storage dataclasses and of the websocket payload are written
to ``frontend/test/fixtures/contract.json``; a Vitest test checks that the
key lists in ``types.ts`` match it. When this test fails after a change of
``models.py``, ``settings.py`` or ``websocket.py``, regenerate the file with
``UPDATE_CONTRACT=1 pytest tests/integration/test_contract.py``, then update
``types.ts`` until ``npm test`` passes.
"""

from __future__ import annotations

from datetime import UTC, datetime, time
import json
import os
from pathlib import Path
from typing import Any, get_type_hints

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.heizplan.engine import HeatDemand, Outlook, Reason, Rise, RoomStatus, Target
from custom_components.heizplan.models import (
    Absence,
    AwaySource,
    Override,
    OverrideKind,
    RoomPlan,
    Slot,
)
from custom_components.heizplan.runtime import (
    UNAVAILABLE_STATES,
    ChangeKind,
    Deviation,
    NextChange,
    RoomDecision,
)
from custom_components.heizplan.settings import AwayMode, OverrideMode, Settings
from custom_components.heizplan.websocket import (
    API_VERSION,
    SWITCH_KEYS,
    CardState,
    CardStopped,
    CardUpdate,
    kind_names,
)

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate

CONTRACT = Path(__file__).parents[2] / "frontend" / "test" / "fixtures" / "contract.json"
NOW = datetime(2026, 12, 10, 4, 0, tzinfo=UTC)


def _keys(value: dict[str, Any]) -> list[str]:
    return list(value)


def contract() -> dict[str, Any]:
    """Keys and enum values the card relies on."""
    target = Target(temperature=21.0)
    decision = RoomDecision.follow(
        None,
        Reason.SCHEDULE,
        target,
        (),
        now=NOW,
        outlook=Outlook(RoomStatus.PLAN, next_at=NOW, next_target=target),
    )
    deviation = Deviation(
        entity_id=WOHNZIMMER, target=target, preset_mode=None, temperature=None, since=NOW
    )

    return {
        "api_version": API_VERSION,
        "card_state": list(get_type_hints(CardState)),
        "card_update": list(get_type_hints(CardUpdate)),
        "card_stopped": list(get_type_hints(CardStopped)),
        "entities": list(SWITCH_KEYS),
        "unavailable_states": sorted(UNAVAILABLE_STATES),
        "settings": _keys(Settings().to_dict()),
        "room_plan": _keys(RoomPlan().to_dict()),
        "slot_temperature": _keys(Slot(time(6), temperature=21.0).to_dict()),
        "slot_preset": _keys(Slot(time(6), preset="eco").to_dict()),
        "override": _keys(Override(since=NOW, until=None).to_dict()),
        "absence": _keys(Absence(id="a", start=NOW, end=NOW).to_dict()),
        "decision": _keys(decision.as_dict()),
        "deviation": _keys(deviation.as_dict()),
        "heat": _keys(HeatDemand(20.0, 21.0, 21.0, 1.0, True).as_dict()),
        "next_change": _keys(NextChange(at=NOW, entity_id=None, target=target).as_dict()),
        "next_rise": _keys(Rise(NOW, WOHNZIMMER, 21.0, 4.0).as_dict()),
        "enums": {
            "away_source": [s.value for s in AwaySource],
            "away_mode": [m.value for m in AwayMode],
            "override_mode": [m.value for m in OverrideMode],
            "override_kind": [k.value for k in OverrideKind],
            "reason": [r.value for r in Reason],
            "room_status": [s.value for s in RoomStatus],
            "change_kind": kind_names(ChangeKind.ALL),
        },
    }


async def test_contract_file_is_current(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    hass_ws_client: WebSocketGenerator,  # after the clock is frozen (token times)
    climate_calls: ClimateCalls,
) -> None:
    """contract.json matches the Python side, and the payload matches CardState."""
    set_climate(hass, WOHNZIMMER)
    await setup_heizplan()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "heizplan/state"})
    state = (await client.receive_json())["result"]
    expected = contract()
    assert list(state) == expected["card_state"]

    text = json.dumps(expected, indent=2) + "\n"
    if os.environ.get("UPDATE_CONTRACT"):  # pragma: no cover - developer tool
        CONTRACT.write_text(text, encoding="utf-8")
    assert CONTRACT.read_text(encoding="utf-8") == text, (
        "frontend/test/fixtures/contract.json is outdated: run "
        "UPDATE_CONTRACT=1 pytest tests/integration/test_contract.py and update types.ts"
    )
