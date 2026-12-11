"""Tests for the actions ``set_absence``, ``end_absence`` and ``set_order``."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import probatio
import pytest
from pytest_homeassistant_custom_component.common import MockUser

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.coordinator import HeizplanCoordinator

from .conftest import BAD, WOHNZIMMER, ClimateCalls, SetupHeizplan, advance, set_climate

# START is 2026-12-10T05:00 local (Europe/Berlin)
PLANNED = {
    "id": "a1",
    "name": "Skiurlaub",
    "start": "2027-02-01T08:00",
    "end": "2027-02-08T18:00",
    "temp": 16.0,
    "temps": {},
}
RUNNING = {
    **PLANNED,
    "id": "a0",
    "name": "",
    "start": "2026-12-09T08:00",
    "end": "2026-12-12T18:00",
}
PAST = {**PLANNED, "id": "old", "start": "2026-11-01T08:00", "end": "2026-11-02T08:00"}


async def call(hass: HomeAssistant, service: str, data: dict[str, Any], **kwargs: Any) -> Any:
    return await hass.services.async_call(DOMAIN, service, data, blocking=True, **kwargs)


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


async def test_set_absence_new_and_changed(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """A new absence gets an id; the same id changes it; ended ones are dropped."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan(absences=[PAST, PLANNED])
    response = await call(
        hass,
        "set_absence",
        {
            "name": " Weihnachten ",
            "start": "2026-12-10T05:30:45",
            "end": "2026-12-27T18:00",
            "temperature": 15.5,
            "temperatures": {WOHNZIMMER: 18},
        },
        return_response=True,
    )
    coordinator = coordinator_of(entry)
    new_id = response["id"]
    absences = {a.id: a for a in coordinator.data.absences}
    assert set(absences) == {"a1", new_id}  # the past one is gone
    new = absences[new_id]
    assert new.name == "Weihnachten"
    assert new.start == datetime(2026, 12, 10, 5, 30)  # seconds dropped
    assert new.temperature == 15.5
    assert new.temperatures == {WOHNZIMMER: 18.0}
    # sorted by start
    assert [a.id for a in coordinator.data.absences] == [new_id, "a1"]

    await call(
        hass,
        "set_absence",
        {"id": "a1", "start": "2027-02-02T08:00", "end": "2027-02-09T18:00", "name": None},
    )
    changed = next(a for a in coordinator.data.absences if a.id == "a1")
    assert changed.start == datetime(2027, 2, 2, 8, 0)
    assert changed.name == ""
    assert changed.temperature == 16.0


async def test_running_absence_sets_rooms(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """Planning an absence that runs now re-evaluates all rooms."""
    set_climate(hass, WOHNZIMMER)
    await setup_heizplan()
    climate_calls.clear()
    await call(
        hass,
        "set_absence",
        {"start": "2026-12-10T04:00", "end": "2026-12-11T04:00", "temperature": 15},
    )
    await hass.async_block_till_done()
    assert (WOHNZIMMER, "temp", 15.0) in climate_calls.all()


@pytest.mark.parametrize(
    ("data", "key"),
    [
        ({"start": "2027-01-02T08:00", "end": "2027-01-01T08:00"}, "absence_end_before_start"),
        ({"start": "2026-12-01T08:00", "end": "2026-12-02T08:00"}, "absence_in_past"),
        ({"start": "morgen", "end": "2027-01-01T08:00"}, "invalid_absence"),
        ({"start": "2027-01-01T08:00+01:00", "end": "2027-01-02T08:00"}, "invalid_absence"),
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


async def test_set_absence_schema(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    await setup_heizplan()
    with pytest.raises(probatio.Invalid):
        await call(
            hass,
            "set_absence",
            {"start": "2027-01-01T08:00", "end": "2027-01-02T08:00", "temperature": 40},
        )
    with pytest.raises(probatio.Invalid):
        await call(
            hass,
            "set_absence",
            {
                "start": "2027-01-01T08:00",
                "end": "2027-01-02T08:00",
                "temperatures": {"light.x": 5},
            },
        )


async def test_end_absence(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    frozen: FrozenDateTimeFactory,
) -> None:
    """A running absence ends now, a planned one is deleted."""
    set_climate(hass, WOHNZIMMER)
    entry = await setup_heizplan(absences=[RUNNING, PLANNED])
    coordinator = coordinator_of(entry)
    await advance(hass, frozen, "2026-12-10T05:07:30+01:00")

    response = await call(hass, "end_absence", {}, return_response=True)
    assert response == {"ids": ["a0"]}
    running = next(a for a in coordinator.data.absences if a.id == "a0")
    assert running.end == datetime(2026, 12, 10, 5, 7)

    response = await call(hass, "end_absence", {"id": "a1"}, return_response=True)
    assert response == {"ids": ["a1"]}
    assert [a.id for a in coordinator.data.absences] == ["a0"]

    # nothing running any more: nothing to do
    assert await call(hass, "end_absence", {}, return_response=True) == {"ids": []}


async def test_end_running_absence_by_id(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    entry = await setup_heizplan(absences=[RUNNING])
    await call(hass, "end_absence", {"id": "a0"})
    assert coordinator_of(entry).data.absences[0].end == datetime(2026, 12, 10, 5, 0)


async def test_end_absence_unknown(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    await setup_heizplan()
    with pytest.raises(ServiceValidationError) as err:
        await call(hass, "end_absence", {"id": "nope"})
    assert err.value.translation_key == "no_absence"


async def test_absence_actions_for_users(
    hass: HomeAssistant,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
    hass_read_only_user: MockUser,
) -> None:
    """Planning absences is not restricted to administrators (like the package)."""
    entry = await setup_heizplan()
    context = Context(user_id=hass_read_only_user.id)
    await call(
        hass,
        "set_absence",
        {"start": "2027-01-01T08:00", "end": "2027-01-02T08:00"},
        context=context,
    )
    assert len(coordinator_of(entry).data.absences) == 1
    await call(hass, "set_order", {"entity_id": [BAD, WOHNZIMMER]}, context=context)


async def test_set_order(
    hass: HomeAssistant, setup_heizplan: SetupHeizplan, climate_calls: ClimateCalls
) -> None:
    """The order is stored without duplicates; an empty list is alphabetical."""
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    kinds: list[Any] = []
    coordinator.async_add_listener(kinds.append)
    await call(hass, "set_order", {"entity_id": [BAD, WOHNZIMMER, BAD]})
    assert coordinator.data.order == [BAD, WOHNZIMMER]
    assert kinds
    await call(hass, "set_order", {"entity_id": []})
    assert coordinator.data.order == []
    with pytest.raises(probatio.Invalid):
        await call(hass, "set_order", {"entity_id": ["light.x"]})
