"""Entity registry: renamed and removed thermostats, repair flow."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.heizplan.const import DOMAIN
from custom_components.heizplan.coordinator import HeizplanCoordinator
from custom_components.heizplan.registry_watch import orphaned_issue_id
from custom_components.heizplan.repairs import OrphanedRoomRepairFlow, async_create_fix_flow

from .conftest import (
    BAD,
    DEFAULT_PLAN,
    WOHNZIMMER,
    ClimateCalls,
    SetupHeizplan,
    set_climate,
)

STUBE = "climate.stube"


def coordinator_of(entry: Any) -> HeizplanCoordinator:
    coordinator: HeizplanCoordinator = entry.runtime_data
    return coordinator


def register(entity_registry: er.EntityRegistry, object_id: str) -> er.RegistryEntry:
    return entity_registry.async_get_or_create(
        "climate", "better_thermostat", f"uid_{object_id}", suggested_object_id=object_id
    )


async def test_rename_moves_plan(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Renaming a thermostat moves plan, override, order and absence temperature."""
    register(entity_registry, "wohnzimmer")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan(
        {WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN},
        order=[WOHNZIMMER, BAD],
        overrides={WOHNZIMMER: {"since": "2026-12-10T04:00:00+01:00", "until": None}},
        absences=[
            {
                "id": "a1",
                "start": "2027-01-01T00:00",
                "end": "2027-01-02T00:00",
                "temps": {WOHNZIMMER: 15.0},
            },
            {"id": "a2", "start": "2027-02-01T00:00", "end": "2027-02-02T00:00"},
        ],
    )
    coordinator = coordinator_of(entry)

    entity_registry.async_update_entity(WOHNZIMMER, new_entity_id=STUBE)
    await hass.async_block_till_done()

    data = coordinator.data
    assert list(data.rooms) == [STUBE, BAD]
    assert list(data.overrides) == [STUBE]
    assert data.order == [STUBE, BAD]
    assert data.absences[0].temperatures == {STUBE: 15.0}
    assert data.absences[1].temperatures == {}
    assert coordinator.history[-1]["event"] == "renamed"
    await coordinator.async_save()
    assert list(hass_storage["heizplan"]["data"]["rooms"]) == [STUBE, BAD]

    # the new id is watched for manual changes, the old one no longer
    coordinator.data.overrides.clear()
    set_climate(hass, WOHNZIMMER, temperature=25.0)
    set_climate(hass, STUBE, preset_mode="sleep")
    set_climate(hass, STUBE, preset_mode="eco")
    await hass.async_block_till_done()
    assert list(coordinator.data.overrides) == [STUBE]


async def test_rename_of_unknown_entity_or_to_planned_entity(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Unrelated renames do nothing; a rename onto a planned room keeps both plans."""
    register(entity_registry, "flur")
    register(entity_registry, "wohnzimmer")
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, STUBE: DEFAULT_PLAN})
    coordinator = coordinator_of(entry)
    before = coordinator.data.to_dict()

    entity_registry.async_update_entity("climate.flur", new_entity_id="climate.diele")
    entity_registry.async_update_entity(WOHNZIMMER, name="Wohnen")  # no id change
    entity_registry.async_update_entity(WOHNZIMMER, new_entity_id=STUBE)
    await hass.async_block_till_done()
    assert coordinator.data.to_dict() == before


async def test_removed_thermostat_raises_repair(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A removed thermostat keeps its plan, is marked orphaned and gets a repair issue."""
    register(entity_registry, "wohnzimmer")
    set_climate(hass, WOHNZIMMER, preset_mode="sleep")
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)

    entity_registry.async_remove(WOHNZIMMER)
    hass.states.async_remove(WOHNZIMMER)
    await hass.async_block_till_done()

    assert WOHNZIMMER in coordinator.data.rooms
    assert coordinator.registry.orphaned == {WOHNZIMMER}
    issue = issue_registry.async_get_issue(DOMAIN, orphaned_issue_id(WOHNZIMMER))
    assert issue is not None
    assert issue.translation_key == "orphaned_room"
    assert issue.translation_placeholders == {"entity_id": WOHNZIMMER}
    assert issue.is_fixable

    # orphaned rooms are skipped
    await coordinator.async_evaluate()
    assert coordinator.decisions[WOHNZIMMER].reason == "unavailable"

    # the thermostat comes back under the same id
    register(entity_registry, "wohnzimmer")
    set_climate(hass, WOHNZIMMER, preset_mode="eco")
    await hass.async_block_till_done()
    assert coordinator.registry.orphaned == set()
    assert issue_registry.async_get_issue(DOMAIN, orphaned_issue_id(WOHNZIMMER)) is None
    assert climate_calls.all()[-1] == (WOHNZIMMER, "preset", "sleep")


async def test_missing_thermostat_at_start(
    hass: HomeAssistant,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """A plan whose thermostat is neither registered nor has a state is orphaned at start."""
    set_climate(hass, BAD)
    entry = await setup_heizplan({WOHNZIMMER: DEFAULT_PLAN, BAD: DEFAULT_PLAN})
    assert coordinator_of(entry).registry.orphaned == {WOHNZIMMER}
    assert issue_registry.async_get_issue(DOMAIN, orphaned_issue_id(WOHNZIMMER)) is not None
    assert issue_registry.async_get_issue(DOMAIN, orphaned_issue_id(BAD)) is None


async def test_set_plan_clears_orphan(
    hass: HomeAssistant,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Saving the plan again (thermostat back) removes the issue."""
    entry = await setup_heizplan()
    coordinator = coordinator_of(entry)
    assert coordinator.registry.orphaned == {WOHNZIMMER}
    set_climate(hass, WOHNZIMMER)
    await hass.services.async_call(
        DOMAIN, "set_plan", {"entity_id": WOHNZIMMER, "plan": DEFAULT_PLAN}, blocking=True
    )
    assert coordinator.registry.orphaned == set()
    assert issue_registry.async_get_issue(DOMAIN, orphaned_issue_id(WOHNZIMMER)) is None


async def test_repair_flow_deletes_plan(
    hass: HomeAssistant,
    issue_registry: ir.IssueRegistry,
    setup_heizplan: SetupHeizplan,
    climate_calls: ClimateCalls,
) -> None:
    """Confirming the repair deletes the orphaned plan and the issue."""
    entry = await setup_heizplan()
    issue_id = orphaned_issue_id(WOHNZIMMER)
    flow = await async_create_fix_flow(hass, issue_id, {"entity_id": WOHNZIMMER})
    assert isinstance(flow, OrphanedRoomRepairFlow)
    flow.hass = hass
    flow.handler = DOMAIN
    flow.context = {"issue_id": issue_id}

    result = await flow.async_step_init()
    assert result["type"] == "form"
    assert result["step_id"] == "confirm"
    assert result["description_placeholders"] == {"entity_id": WOHNZIMMER}

    result = await flow.async_step_confirm({})
    assert result["type"] == "create_entry"
    assert WOHNZIMMER not in coordinator_of(entry).data.rooms
    assert issue_registry.async_get_issue(DOMAIN, issue_id) is None


async def test_unknown_fix_flow(hass: HomeAssistant) -> None:
    """Issues without entity fall back to a plain confirmation."""
    flow = await async_create_fix_flow(hass, "something", None)
    assert not isinstance(flow, OrphanedRoomRepairFlow)


async def test_rename_updates_entity_settings(
    hass: HomeAssistant,
    entity_registry: er.EntityRegistry,
    setup_heizplan: SetupHeizplan,
    hass_storage: dict[str, Any],
    climate_calls: ClimateCalls,
) -> None:
    """Persons, sensors, calendar and notify entities in the settings follow renames."""
    person = entity_registry.async_get_or_create("person", "person", "jo", suggested_object_id="jo")
    notify = entity_registry.async_get_or_create(
        "notify", "mobile_app", "pixel", suggested_object_id="pixel"
    )
    entry = await setup_heizplan(
        settings={
            "persons": [person.entity_id, "person.anna"],
            "notify_entities": [notify.entity_id],
        }
    )
    coordinator = coordinator_of(entry)

    entity_registry.async_update_entity(person.entity_id, new_entity_id="person.jo_luca")
    entity_registry.async_update_entity(notify.entity_id, new_entity_id="notify.handy")
    await hass.async_block_till_done()

    settings = coordinator.data.settings
    assert settings.persons == ["person.jo_luca", "person.anna"]
    assert settings.notify_entities == ["notify.handy"]
    assert list(coordinator.data.rooms) == [WOHNZIMMER]
    await coordinator.async_save()
    stored = hass_storage["heizplan"]["data"]["settings"]
    assert stored["persons"] == ["person.jo_luca", "person.anna"]
    assert stored["notify_entities"] == ["notify.handy"]
