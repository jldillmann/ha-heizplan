"""Contract between the integration and the card (``frontend/src/types.ts``).

The keys of the storage dataclasses and of the websocket payload are written
to ``frontend/test/fixtures/contract.json``; a Vitest test checks that the
key lists in ``types.ts`` match it. When this test fails after a change of
``models.py``, ``settings.py`` or ``websocket.py``, regenerate the file with
``UPDATE_CONTRACT=1 pytest tests/integration/test_contract.py``, then update
``types.ts`` until ``npm test`` passes.

Besides keys the file holds vectors for reading preset temperatures of a
thermostat (the card reads them itself for rooms without a plan). The ranges of
the numeric settings go to ``frontend/src/generated/settings-bounds.json``, which
the card bundles for its steppers.
"""

from __future__ import annotations

from datetime import UTC, datetime, time, timedelta
import json
import os
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast, get_type_hints

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.heizplan.engine import HeatDemand, Outlook, Reason, Rise, RoomStatus, Target
from custom_components.heizplan.heat import number_preset_temperatures
from custom_components.heizplan.heat_source.alerts import PRESSURE_LOW
from custom_components.heizplan.heat_source.boiler_params import BoilerParams
from custom_components.heizplan.heat_source.command import Command, Status, Why
from custom_components.heizplan.heat_source.control import HeatSourceSnapshot
from custom_components.heizplan.heat_source.days import COMPLETE_HOURS, Day, DayStats, SlopeAdvice
from custom_components.heizplan.heat_source.gas import (
    ENERGY_MAX,
    ENERGY_MIN,
    LOG_KEPT,
    GasState,
    Reading,
)
from custom_components.heizplan.heat_source.logic import (
    PARAMS,
    BoilerValues,
    BurnerStats,
    FlowParams,
    HeatSourceMode,
    Proposal,
    Recommendation,
    Reference,
    RoomNeed,
    RoomTargets,
    SetModeSeen,
    flow_parts,
)
from custom_components.heizplan.heat_source.logic import Reason as HsReason
from custom_components.heizplan.heat_source.logic import proposal as logic_proposal
from custom_components.heizplan.heat_source.reader import BoilerReader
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
    parse_preset_temperatures,
)
from custom_components.heizplan.settings import SETTING_BOUNDS, AwayMode, OverrideMode, Settings
from custom_components.heizplan.websocket import (
    API_VERSION,
    PATCH_KEYS,
    SWITCH_KEYS,
    CardPatchUpdate,
    CardState,
    CardStateUpdate,
    CardStopped,
    kind_names,
)

from .conftest import WOHNZIMMER, ClimateCalls, SetupHeizplan, set_climate

FRONTEND = Path(__file__).parents[2] / "frontend"
CONTRACT = FRONTEND / "test" / "fixtures" / "contract.json"
# bundled into the card (its steppers), so under src/, not test/
BOUNDS = FRONTEND / "src" / "generated" / "settings-bounds.json"
NOW = datetime(2026, 12, 10, 4, 0, tzinfo=UTC)


# bt_preset_temperatures as Better Thermostat may send it, and number entities of the
# device as (text, state); see runtime.parse_preset_temperatures, heat.number_preset_temperatures
PRESET_CASES: list[dict[str, Any]] = [
    {"attribute": {"Eco": 18, "sleep": "17.5", "boost": 24.0}, "numbers": []},
    {"attribute": '{"eco": 18.5, "Comfort": " 21 "}', "numbers": []},
    {"attribute": '{"eco": NaN, "sleep": 17}', "numbers": []},
    {"attribute": "kein JSON", "numbers": []},
    {"attribute": "[18, 19]", "numbers": []},
    {"attribute": [18, 19], "numbers": []},
    {"attribute": None, "numbers": []},
    {
        "attribute": {
            "eco": None,
            "away": True,
            "sleep": "",
            "home": "warm",
            "comfort": "1e999",
            "baby": "19,5",
            "activity": "+2.5e1",
            "boost": ".5",
            "Zuhause": "\u0661\u0668",  # Arabic-Indic digits: no number on either side
        },
        "numbers": [],
    },
    {
        "attribute": None,
        "numbers": [
            ["number.wz_eco_preset", "16.5"],
            ["number.wz_preset_komfort", "21"],
            ["number.wz_voreinstellung_schlaf", "unavailable"],
            ["number.wz_schlaf", "17"],
            ["number.wz_preset_eco_2", "15"],
            ["number.wz_preset_abwesend", ""],
            ["number.wz_preset_zuhause", "nan"],
        ],
    },
    {
        "attribute": {"eco": 18},
        "numbers": [["number.wz_eco_preset", "16"], ["number.wz_boost_preset", "25"]],
    },
]


def _keys(value: dict[str, Any]) -> list[str]:
    return list(value)


def _preset_vectors() -> list[dict[str, Any]]:
    """Inputs and what the integration reads from them (thermostat's values win)."""
    return [
        {
            **case,
            "expected": {
                **number_preset_temperatures((text, state) for text, state in case["numbers"]),
                **parse_preset_temperatures(case["attribute"]),
            },
        }
        for case in PRESET_CASES
    ]


FLOW_CASES: list[dict[str, Any]] = [
    {"params": {}, "outdoor": None, "kelvin": 0.0, "flowset_max": None},
    {"params": {}, "outdoor": None, "kelvin": 1.2, "flowset_max": None},
    {"params": {}, "outdoor": 3.0, "kelvin": 1.2, "flowset_max": None},
    {"params": {}, "outdoor": 3.0, "kelvin": 0.0, "flowset_max": None, "targets": (22.0, 20.7)},
    {
        "params": {"curve_reference": "average"},
        "outdoor": 3.0,
        "kelvin": 0.0,
        "flowset_max": None,
        "targets": (22.0, 20.7),
    },
    {
        "params": {"curve_reference": "fixed", "curve_room": 21.5},
        "outdoor": 3.0,
        "kelvin": 0.0,
        "flowset_max": None,
        "targets": (28.0, 24.0),
    },
    {"params": {}, "outdoor": 3.0, "kelvin": 0.0, "flowset_max": None, "targets": (28.0, 24.0)},
    {"params": {"curve_slope": 1.3}, "outdoor": 3.0, "kelvin": 1.2, "flowset_max": None},
    {"params": {"curve_slope": 1.3}, "outdoor": -12.0, "kelvin": 2.0, "flowset_max": None},
    {"params": {"curve_exponent": 1.0}, "outdoor": 3.0, "kelvin": 0.0, "flowset_max": None},
    {"params": {"curve_exponent": 1.1}, "outdoor": 12.5, "kelvin": 0.4, "flowset_max": None},
    {"params": {}, "outdoor": 25.0, "kelvin": 0.0, "flowset_max": None},
    {"params": {"gain": 7.5}, "outdoor": 0.0, "kelvin": 0.73, "flowset_max": 49.8},
    {"params": {"flow_min": 50.0}, "outdoor": 10.0, "kelvin": 0.0, "flowset_max": 45.0},
    # ties after doubling: Python rounds them to even
    {"params": {"flow_base": 45.25}, "outdoor": None, "kelvin": 0.0, "flowset_max": None},
    {"params": {"flow_base": 45.75}, "outdoor": None, "kelvin": 0.0, "flowset_max": None},
    {"params": {}, "outdoor": None, "kelvin": -1.0, "flowset_max": None},
    {"params": {}, "outdoor": None, "kelvin": 5.0, "flowset_max": 62.3},
]


def _flow_vectors() -> list[dict[str, Any]]:
    """Flows the card's preview must compute like the integration (logic.flow_parts)."""
    return [
        {
            **case,
            "expected": flow_parts(
                FlowParams.from_dict(case["params"]),
                case["outdoor"],
                case["kelvin"],
                case["flowset_max"],
                RoomTargets(*case.get("targets", (None, None))),
            ).as_dict(),
        }
        for case in FLOW_CASES
    ]


DECIDING_CASES: list[dict[str, Any]] = [
    {"params": {**params, "gain": gain}, "outdoor": outdoor, "needs": needs}
    for params in ({}, {"curve_reference": "average"}, {"curve_reference": "fixed"})
    for gain in (0.0, 5.0, 10.0)
    for outdoor in (None, 5.0)
    for needs in (
        [[22.0, 0.3], [17.0, 2.0]],
        [[22.0, 1.2], [17.0, 2.0]],
        [[None, 0.5], [28.0, 0.1]],
    )
]


def _deciding_vectors() -> list[dict[str, Any]]:
    """Which room decides, and the flow (``logic.proposal``): the card's preview must agree."""
    vectors = []
    for case in DECIDING_CASES:
        needs = [
            RoomNeed(f"climate.{i}", kelvin, True, target=target)
            for i, (target, kelvin) in enumerate(case["needs"])
        ]
        found = logic_proposal(
            needs,
            (),
            NOW,
            active=True,
            outdoor=case["outdoor"],
            params=FlowParams.from_dict(case["params"]),
        )
        assert found.parts is not None
        expected = {"kelvin": found.kelvin, "room": found.parts.room, "flow": found.flow}
        vectors.append({**case, "average": found.parts.targets.average, "expected": expected})
    return vectors


def _heat_source_contract() -> dict[str, Any]:
    """Keys of the heat source block (``CardState.heat_source``) and its parts."""
    parts = flow_parts(FlowParams(), 3.0, 1.0)
    proposal = Proposal(HsReason.DEMAND, parts.flow, (WOHNZIMMER,), 1.0, 1.0, parts)
    snapshot = HeatSourceSnapshot(
        mode=HeatSourceMode.OBSERVE,
        connected=True,
        values=BoilerValues(),
        device={},
        knob=None,
        proposal=proposal,
        foreign=SetModeSeen(NOW, 50.0, False),
        stats=BurnerStats(),
        recommendations=(),
        spread=None,
        params=FlowParams(),
        command=Command(Status.HEATING, Why.DEMAND, flow=45.0, adjusted="soft"),
    ).as_dict()
    gas = GasState(readings=[Reading(NOW, 100.0, 0.0)]).summary(NOW.date(), available=True)
    reader = cast("BoilerReader", SimpleNamespace(value=lambda key: 5))
    params = BoilerParams(reader, {}, lambda: None, lambda *_: None).as_list()
    day = NOW.date()
    whole = Day(ticks=720)
    days = DayStats({day - timedelta(days=1): whole}).summary(day, lambda _day: None)
    return {
        "heat_source": _keys(snapshot),
        "heat_source_boiler_param": _keys(params[0]),
        "heat_source_days": [*_keys(days), "slope_advice"],
        "heat_source_day": _keys(days["days"][0]),
        "heat_source_compare": _keys(days["compare"]),
        "heat_source_compared": _keys(days["compare"]["observe"]),
        "heat_source_slope_advice": _keys(SlopeAdvice(1.3, 0.7, 0.5, 4).as_dict()),
        "heat_source_gas": _keys(gas),
        "heat_source_gas_reading": _keys(gas["readings"][0]),
        "heat_source_values": _keys(snapshot["values"]),
        "heat_source_proposal": _keys(snapshot["proposal"]),
        "heat_source_parts": _keys(snapshot["proposal"]["parts"]),
        "heat_source_control": _keys(snapshot["control"]),
        "flow_vectors": _flow_vectors(),
        "deciding_vectors": _deciding_vectors(),
        "heat_source_foreign": _keys(snapshot["foreign"]),
        "heat_source_stats": _keys(snapshot["stats"]),
        "heat_source_params": _keys(snapshot["params"]),
        "heat_source_params_meta": {k: v._asdict() for k, v in PARAMS.items()},
        "heat_source_enums": {
            "mode": [m.value for m in HeatSourceMode],
            "curve_reference": [r.value for r in Reference],
            "reason": [r.value for r in HsReason],
            "recommendation": [r.value for r in Recommendation],
        },
    }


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
        "card_update": list(get_type_hints(CardStateUpdate)),
        "card_patch": list(get_type_hints(CardPatchUpdate)),
        "heat_patch_keys": list(PATCH_KEYS[ChangeKind.HEAT]),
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
        "preset_temperatures": _preset_vectors(),
        **_heat_source_contract(),
        "heat_source_limits": {
            "pressure_low": PRESSURE_LOW,
            "complete_hours": COMPLETE_HOURS,
            "gas_days_back": LOG_KEPT.days,
            "gas_energy": [ENERGY_MIN, ENERGY_MAX],
        },
        "enums": {
            "away_source": [s.value for s in AwaySource],
            "away_mode": [m.value for m in AwayMode],
            "override_mode": [m.value for m in OverrideMode],
            "override_kind": [k.value for k in OverrideKind],
            "reason": [r.value for r in Reason],
            "room_status": [s.value for s in RoomStatus],
            "change_kind": kind_names(ChangeKind.ALL | ChangeKind.HEAT_SOURCE),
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


def test_preset_vectors() -> None:
    """The shared vectors say what the integration reads (the card must read the same)."""
    expected = [case["expected"] for case in _preset_vectors()]
    assert expected[0] == {"eco": 18.0, "sleep": 17.5, "boost": 24.0}
    assert expected[1] == {"eco": 18.5, "comfort": 21.0}  # JSON text of older versions
    assert expected[2:7] == [{}] * 5  # no usable mapping
    assert expected[7] == {"activity": 25.0, "boost": 0.5}  # only numbers
    assert expected[8] == {"eco": 16.5, "comfort": 21.0}  # first number entity wins
    assert expected[9] == {"eco": 18.0, "boost": 25.0}  # Better Thermostat's value wins


def test_settings_bounds_file_is_current() -> None:
    """The card's steppers use the ranges the integration checks (SETTING_BOUNDS)."""
    text = json.dumps({n: b.as_dict() for n, b in SETTING_BOUNDS.items()}, indent=2) + "\n"
    if os.environ.get("UPDATE_CONTRACT"):  # pragma: no cover - developer tool
        BOUNDS.parent.mkdir(exist_ok=True)
        BOUNDS.write_text(text, encoding="utf-8")
    assert BOUNDS.read_text(encoding="utf-8") == text, (
        "frontend/src/generated/settings-bounds.json is outdated: run "
        "UPDATE_CONTRACT=1 pytest tests/integration/test_contract.py"
    )
