"""Heat source logic: proposal, burner statistics, recommendations."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest

from custom_components.heizplan.heat_source.logic import (
    BurnerRun,
    FlowParams,
    Reason,
    Recommendation,
    RoomNeed,
    UpcomingRise,
    base_flow,
    burner_stats,
    knob_limit,
    mean_spread,
    params_error,
    proposal,
    recommendations,
)

NOW = datetime(2026, 12, 22, 6, 0, tzinfo=UTC)
PARAMS = FlowParams()  # 30..60 °C, base 40, gain 10 K/K, rise lead 30 min


def propose(needs: list[RoomNeed], *rises: UpcomingRise, **kwargs: object):
    options: dict[str, object] = {"active": True, "outdoor": None, "params": PARAMS}
    options.update(kwargs)
    return proposal(needs, rises, NOW, **options)  # type: ignore[arg-type]


def test_master_switch_off_keeps_demand_but_not_rises_and_no_demand() -> None:
    needs = [RoomNeed("climate.bad", 1.0, True), RoomNeed("climate.kueche", 0.5, True)]
    off = propose(needs, active=False)
    assert (off.reason, off.flow, off.total) == (Reason.DEMAND, 50.0, 1.5)
    rise = UpcomingRise(NOW + timedelta(minutes=10), "climate.wohnen", 2.0)
    assert propose([], rise, active=False).reason is Reason.NO_DEMAND
    idle = propose([RoomNeed("climate.bad", 0.2, False)])
    assert idle.reason is Reason.NO_DEMAND
    assert not idle.request


def test_demand_scales_with_the_neediest_room() -> None:
    result = propose(
        [
            RoomNeed("climate.bad", 0.5, True),
            RoomNeed("climate.kueche", 1.2, True),
            RoomNeed("climate.flur", 3.0, False),  # not heated by Better Thermostat
            RoomNeed("climate.buero", 5.0, True, online=False),  # unreachable
        ]
    )
    assert result.reason is Reason.DEMAND
    assert result.rooms == ("climate.kueche", "climate.bad")
    assert result.kelvin == 1.2
    assert result.flow == 52.0  # 40 + 10 * 1.2


@pytest.mark.parametrize(
    ("kelvin", "flowset", "expected"),
    [
        (0.0, None, 40.0),  # call for heat without a difference: base value
        (5.0, None, 60.0),  # capped by flow_max
        (5.0, 55.0, 55.0),  # capped by the boiler's d.71
        (5.0, 20.0, 20.0),  # d.71 below flow_min: never more than the boiler allows
        (0.13, None, 41.5),  # rounded to 0.5
    ],
)
def test_limits(kelvin: float, flowset: float | None, expected: float) -> None:
    assert propose([RoomNeed("climate.bad", kelvin, True)], flowset_max=flowset).flow == expected


def test_outdoor_heating_curve() -> None:
    needs = [RoomNeed("climate.bad", 0.0, True)]
    straight = FlowParams.from_dict({"curve_slope": 1.0, "curve_exponent": 1.0})
    assert propose(needs, outdoor=0.0, params=straight).flow == 40.0  # 20 + 1.0 * 20
    assert propose(needs, outdoor=15.0, params=straight).flow == 30.0  # 25, raised to flow_min
    bent = FlowParams.from_dict({"curve_slope": 1.0})  # exponent 1.3 by default
    flows = [propose(needs, outdoor=t, params=bent).flow for t in (-10.0, 0.0, 10.0)]
    assert flows == [50.0, 42.0, 33.0]  # straight: 50, 40, 30
    assert base_flow(bent, 20.0, 20.0) == base_flow(bent, 25.0, 20.0) == 20.0  # not below the room
    assert base_flow(bent, -20.0, 20.0) < base_flow(straight, -20.0, 20.0)  # flatter in the cold


def test_room_temperature_of_the_heating_curve() -> None:
    needs = [
        RoomNeed("climate.bad", 0.0, True, target=23.0),
        RoomNeed("climate.flur", 0.0, True, target=20.0),
        RoomNeed("climate.warm", 0.0, False, target=24.0),  # needs no heat: does not count
        RoomNeed("climate.weg", 0.0, True, online=False, target=25.0),
    ]

    def result(needs: list[RoomNeed], *rises: UpcomingRise, **values: object):
        params = FlowParams.from_dict({"curve_slope": 1.0, "curve_exponent": 1.0, **values})
        found = propose(needs, *rises, outdoor=0.0, params=params)
        assert found.parts is not None
        return found.parts.room, found.flow

    assert result(needs) == (23.0, 46.0)  # the highest by default: 23 + 1.0 * 23
    assert result(needs, curve_reference="average") == (21.5, 43.0)
    assert result(needs, curve_reference="fixed", curve_room=21.0) == (21.0, 42.0)
    assert result(needs, curve_reference="nonsense") == (23.0, 46.0)
    assert result([RoomNeed("climate.bad", 0.0, True, target=30.0)])[0] == 25.0  # held
    assert result([RoomNeed("climate.bad", 0.0, True)], curve_room=19.0)[0] == 19.0  # unknown
    rise = UpcomingRise(NOW + timedelta(minutes=10), "climate.flur", 0.5, target=24.0)
    assert result(needs[1:2], rise, rise_lead=30)[0] == 24.0  # the coming target


def test_the_room_with_the_highest_flow_decides() -> None:
    """Target and demand of one room, not the highest of each from two rooms."""
    needs = [
        RoomNeed("climate.bad", 0.3, True, target=22.0),
        RoomNeed("climate.schlafen", 2.0, True, target=17.0),
    ]
    found = propose(needs, outdoor=5.0)
    assert found.parts is not None
    assert (found.rooms[0], found.kelvin, found.parts.room) == ("climate.schlafen", 2.0, 17.0)
    alone = propose(needs[1:], outdoor=5.0)
    assert found.flow == alone.flow  # the bathroom needs less: it changes nothing
    # a little more demand in the bathroom and its higher target decides
    needs[0] = RoomNeed("climate.bad", 1.2, True, target=22.0)
    found = propose(needs, outdoor=5.0)
    assert found.parts is not None
    assert (found.rooms[0], found.kelvin, found.parts.room) == ("climate.bad", 1.2, 22.0)
    assert found.total == 3.2
    # with one room temperature for all the neediest room decides
    fixed = propose(needs, outdoor=5.0, params=FlowParams.from_dict({"curve_reference": "fixed"}))
    assert fixed.rooms[0] == "climate.schlafen"


def test_rise_within_lead_counts_as_demand() -> None:
    lead = FlowParams.from_dict({"rise_lead": 30})
    soon = UpcomingRise(NOW + timedelta(minutes=20), "climate.bad", 2.0)
    assert propose([], soon).reason is Reason.NO_DEMAND  # off by default
    warm = UpcomingRise(NOW + timedelta(minutes=20), "climate.bad", -0.2)
    assert propose([], warm, params=lead).reason is Reason.NO_DEMAND  # warm enough already
    result = propose([], soon, params=lead)
    assert result.reason is Reason.RISE
    assert result.rooms == ("climate.bad",)
    assert result.flow == 60.0
    # several rooms rise together: a warm one does not hide the others
    kitchen = UpcomingRise(NOW + timedelta(minutes=20), "climate.kueche", 1.0)
    both = propose([], warm, kitchen, params=lead)
    assert (both.reason, both.rooms) == (Reason.RISE, ("climate.kueche",))
    assert propose([], kitchen, soon, params=lead).rooms == ("climate.bad", "climate.kueche")
    late = UpcomingRise(NOW + timedelta(minutes=40), "climate.bad", 2.0)
    assert propose([], late, params=lead).reason is Reason.NO_DEMAND
    past = UpcomingRise(NOW - timedelta(minutes=1), "climate.bad", 2.0)
    assert propose([], past, params=lead).reason is Reason.NO_DEMAND
    # with other demand the reason stays "demand", the rise still counts
    mixed = propose([RoomNeed("climate.kueche", 0.5, True)], soon, params=lead)
    assert mixed.reason is Reason.DEMAND
    assert mixed.rooms == ("climate.bad", "climate.kueche")
    assert propose([], soon, params=FlowParams.from_dict({"rise_lead": 0})).reason is (
        Reason.NO_DEMAND
    )


def test_params_from_dict_defaults_and_clamps() -> None:
    params = FlowParams.from_dict(
        {"flow_min": "25", "flow_max": 120, "gain": "x", "curve_slope": float("nan")}
    )
    assert params.flow_min == 25.0
    assert params.flow_max == 80.0
    assert params.gain == 10.0
    assert params.curve_slope == 1.2
    assert FlowParams.from_dict({}).as_dict() == PARAMS.as_dict()


def test_knob_limit() -> None:
    assert knob_limit(60.0, 90.0) == 60.0  # the knob caps the eBUS setpoint
    assert knob_limit(45.0, 45.0) is None  # follows the setpoint: knob unknown
    assert knob_limit(None, 90.0) is None


def test_burner_stats_and_cycling() -> None:
    runs = [
        BurnerRun(NOW - timedelta(hours=25), NOW - timedelta(hours=24, minutes=50)),  # too old
        *[
            BurnerRun(NOW - timedelta(hours=h), NOW - timedelta(hours=h) + timedelta(minutes=2))
            for h in range(2, 9)
        ],
        BurnerRun(NOW - timedelta(minutes=30), NOW - timedelta(minutes=13)),  # 17 min
        BurnerRun(NOW - timedelta(minutes=5)),  # running
    ]
    stats = burner_stats(runs, NOW, NOW - timedelta(hours=30))
    assert stats.starts == 9
    assert stats.short == 7
    assert stats.hours_observed == 24.0
    assert stats.average_minutes == pytest.approx((7 * 2 + 17) / 8)
    assert recommendations(stats, None) == (Recommendation.SHORT_CYCLING,)
    # too little observed time: no advice yet
    young = burner_stats(runs, NOW, NOW - timedelta(hours=3))
    assert young.hours_observed == 3.0
    assert recommendations(young, None) == ()


def test_spread() -> None:
    running = [(60.0, 55.0, True)] * 10
    assert mean_spread(running) == 5.0
    assert mean_spread([*running[:9], (60.0, None, True), (70.0, 40.0, False)]) is None
    stats = burner_stats([], NOW, NOW)
    assert recommendations(stats, 5.0) == (Recommendation.LOW_SPREAD,)
    assert recommendations(stats, 12.0) == ()
    assert recommendations(stats, 12.0, "post_run") == (Recommendation.PUMP_POSTRUN,)
    assert recommendations(stats, 12.0, "post_run", 5.0) == (Recommendation.PUMP_POSTRUN,)
    assert recommendations(stats, 12.0, "post_run", 15.0) == ()  # runs on long enough
    assert recommendations(stats, 12.0, "permanent") == ()


def test_rise_of_an_unreachable_room_is_ignored() -> None:
    soon = UpcomingRise(NOW + timedelta(minutes=20), "climate.bad", 2.0)
    assert propose([RoomNeed("climate.bad", 0.0, False, online=False)], soon).reason is (
        Reason.NO_DEMAND
    )


def test_params_error() -> None:
    assert params_error({"flow_min": 50, "flow_max": 40}) == "flow_range"
    assert params_error({"flow_min": 40, "flow_max": 40}) is None
