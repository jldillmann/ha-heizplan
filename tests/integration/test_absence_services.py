"""Actions ``set_absence`` and ``end_absence``."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import probatio
import pytest

from custom_components.heizplan.const import DOMAIN, Mode
from custom_components.heizplan.coordinator import HeizplanCoordinator

from .conftest import BAD, WOHNZIMMER, ClimateCalls, SetupHeizplan, advance, set_climate

RUNNING = {
    "id": "a1",
    "name": "Urlaub",
    "start": "2026-12-09T08:00",
    "end": "2026-12-20T18:00",
    "temp": 16.0,
    "temps": {},
}
LATER = {**RUNNING, "id": "a2", "start": "2027-02-01T08:00", "end": "2027-02-08T18:00"}


async def call(hass: HomeAssistant, service: str, data: dict[str, Any] | None = None) -> Any:
    return await hass.services.async_call(
        DOMAIN, service, data or {}, blocking=True, return_response=True
    )


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def test_set_absence_creates_and_updates(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A new absence gets an id and applies at once; an update keeps omitted fields."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    response = await call(
        hass,
        "set_absence",
        {
            "name": "Ski",
            "start": "2026-12-10T04:00:59",
            "end": "2026-12-12T18:00",
            "temperature": 15,
            "temperatures": {BAD: 12},
        },
    )
    absence = coordinator.data.absences[0]
    assert response == {"id": absence.id}
    assert (absence.start, absence.end) == (
        datetime(2026, 12, 10, 4, 0),
        datetime(2026, 12, 12, 18, 0),
    )
    assert (absence.name, absence.temperature, absence.temperatures) == ("Ski", 15.0, {BAD: 12.0})
    assert climate_calls.all()[-1] == (WOHNZIMMER, "temp", 15.0)

    # aware times are converted to local wall time
    await call(
        hass,
        "set_absence",
        {"id": absence.id, "start": "2026-12-11T07:00:00+00:00", "end": "2026-12-12T18:00"},
    )
    updated = coordinator.data.absences[0]
    assert len(coordinator.data.absences) == 1
    assert updated.start == datetime(2026, 12, 11, 8, 0)
    assert (updated.name, updated.temperature) == ("Ski", 15.0)


@pytest.mark.parametrize(
    ("data", "key"),
    [
        (
            {"id": "nope", "start": "2026-12-11T08:00", "end": "2026-12-12T08:00"},
            "absence_not_found",
        ),
        ({"start": "2026-12-12T08:00", "end": "2026-12-12T08:00"}, "invalid_absence_period"),
        ({"start": "2026-12-01T08:00", "end": "2026-12-10T05:00"}, "absence_in_past"),
    ],
)
async def test_set_absence_invalid(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    data: dict[str, Any],
    key: str,
) -> None:
    await setup_heizplan()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "set_absence", data)
    assert err.value.translation_key == key


@pytest.mark.parametrize(
    "data",
    [
        {"start": "2026-12-11T08:00", "end": "2026-12-12T08:00", "temperature": 40},
        {"start": "2026-12-11T08:00", "end": "2026-12-12T08:00", "temperatures": {"light.x": 15}},
        {"start": "gestern", "end": "2026-12-12T08:00"},
    ],
)
async def test_set_absence_schema(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls, data: Any
) -> None:
    await setup_heizplan()
    with pytest.raises(probatio.Invalid):
        await call(hass, "set_absence", data)


async def test_end_absence(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """Ends the running absence now; the plan applies again."""
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(absences=[RUNNING, LATER])
    coordinator = coordinator_of(entry)
    assert coordinator.decisions[WOHNZIMMER].reason == "absence"
    await advance(hass, frozen, "2026-12-10T05:12:30+01:00")

    assert await call(hass, "end_absence") == {"ended": ["a1"], "deleted": []}
    assert coordinator.data.absences[0].end == datetime(2026, 12, 10, 5, 12)
    assert coordinator.data.absences[1].end == datetime(2027, 2, 8, 18, 0)
    assert coordinator.decisions[WOHNZIMMER].reason == "schedule"
    # nothing running any more: no error, nothing ended
    assert await call(hass, "end_absence") == {"ended": [], "deleted": []}


async def test_end_absence_by_id(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan(absences=[RUNNING, LATER])
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "end_absence", {"id": "nope"})
    assert err.value.translation_key == "absence_not_found"
    assert await call(hass, "end_absence", {"id": "a2"}) == {"ended": [], "deleted": ["a2"]}
    assert [a.id for a in coordinator_of(entry).data.absences] == ["a1"]
    assert await call(hass, "end_absence", {"id": "a1"}) == {"ended": ["a1"], "deleted": []}
    assert coordinator_of(entry).history[-1]["source"] == "manual"


async def test_end_absence_manually_in_observe_mode(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The action changes the own data in observe mode too (like set_plan)."""
    entry = await setup_heizplan(mode=Mode.OBSERVE, absences=[RUNNING])
    assert await call(hass, "end_absence") == {"ended": ["a1"], "deleted": []}
    assert coordinator_of(entry).data.absences[0].end.date().isoformat() == "2026-12-10"


async def test_set_absence_drops_absences_that_are_over(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Planning an absence removes those that are over (like the card of the package)."""
    over = {**RUNNING, "id": "old", "start": "2026-11-01T08:00", "end": "2026-11-08T18:00"}
    entry = await setup_heizplan(absences=[over, RUNNING])
    await call(hass, "set_absence", {"start": "2027-03-01T08:00", "end": "2027-03-02T08:00"})
    assert [a.id for a in coordinator_of(entry).data.absences][:1] == ["a1"]
    assert len(coordinator_of(entry).data.absences) == 2
