import { describe, expect, it } from "vitest";
import { heizplanEntity } from "../../src/entities";
import { buildDashboard, type RoomInfo } from "../../src/strategy";
import type { EntityRegistryDisplayEntry } from "../../src/hass";
import type { CardState, RoomPlan } from "../../src/types";

const plan: RoomPlan = { enabled: true, days: [[], [], [], [], [], [], []], exceptions: {} };

const state = (extra: Partial<CardState> = {}): CardState =>
  ({
    entities: { active: "switch.hp_main", away: "switch.hp_gone" },
    rooms: { "climate.bad": plan, "climate.kueche": plan, "climate.weg": plan },
    order: ["climate.kueche"],
    orphaned: ["climate.weg"],
    ...extra,
  }) as unknown as CardState;

const registry: EntityRegistryDisplayEntry[] = [
  { entity_id: "sensor.irgendwas_fenster", platform: "heizplan", translation_key: "window_open" },
  { entity_id: "sensor.tueren", platform: "heizplan", translation_key: "doors_open" },
  { entity_id: "sensor.xyz", platform: "heizplan", translation_key: "thermostats_offline" },
  { entity_id: "sensor.fremd", platform: "other", translation_key: "window_open" },
  { entity_id: "binary_sensor.y", platform: "heizplan", translation_key: "thermostats_offline" },
];

const rooms: RoomInfo = {
  exists: (e) => e !== "climate.weg",
  name: (e) => ({ "climate.bad": "Bad", "climate.kueche": "Küche" })[e] ?? e,
  hasPresets: (e) => e === "climate.bad",
};

type Json = Record<string, unknown>;
const view = (d: Json): Json => (d.views as Json[])[1] as Json;
const sections = (d: Json): Json[] => view(d).sections as Json[];
const cards = (s: Json | undefined): Json[] => (s?.cards ?? []) as Json[];

describe("dashboard strategy", () => {
  it("finds sensors by platform and translation key, never by id", () => {
    expect(heizplanEntity(registry, "sensor", "window_open")).toBe("sensor.irgendwas_fenster");
    expect(heizplanEntity(registry, "sensor", "doors_open")).toBe("sensor.tueren");
    expect(heizplanEntity(registry, "sensor", "thermostats_offline")).toBe("sensor.xyz");
    expect(heizplanEntity(registry, "sensor", "unknown")).toBeUndefined();
  });

  it("adds the view Therme only when a heat source is set up", () => {
    const paths = (extra: Partial<CardState>): unknown[] =>
      (buildDashboard(state(extra), registry, rooms).views as Json[]).map((v) => v.path);
    expect(paths({ heat_source: null })).toEqual(["uebersicht", "heizplan"]);
    expect(paths({})).toEqual(["uebersicht", "heizplan"]);
    expect(paths({ heat_source: {} as CardState["heat_source"] })).toEqual([
      "uebersicht",
      "heizplan",
      "therme",
    ]);
  });

  it("shows the overview first, over the whole width", () => {
    const [first] = buildDashboard(state(), registry, rooms).views as Json[];
    expect(first).toEqual({
      title: "Übersicht",
      path: "uebersicht",
      icon: "mdi:home-thermometer",
      type: "panel",
      cards: [{ type: "custom:heizplan-overview-card" }],
    });
  });

  it("builds a sections view: heading with badges, the card, one tile per room in order", () => {
    const d = buildDashboard(state(), registry, rooms);
    expect(d.title).toBe("Heizung");
    expect(view(d)).toMatchObject({ type: "sections", path: "heizplan", max_columns: 2 });
    const [top, roomSection] = sections(d);
    const [heading, card] = cards(top);
    expect(heading).toMatchObject({ type: "heading", heading: "Heizung" });
    const badges = (heading?.badges ?? []) as Json[];
    expect(badges.map((b) => b.entity)).toEqual([
      "switch.hp_main",
      "switch.hp_gone",
      "sensor.irgendwas_fenster",
      "sensor.tueren",
      "sensor.xyz",
    ]);
    // the sensor badges only show while something counts
    expect(badges[2]?.visibility).toEqual([
      { condition: "numeric_state", entity: "sensor.irgendwas_fenster", above: 0 },
    ]);
    expect(badges[3]).toMatchObject({
      name: "Türen offen",
      visibility: [{ condition: "numeric_state", entity: "sensor.tueren", above: 0 }],
    });
    expect(badges[0]?.tap_action).toEqual({ action: "toggle" });
    expect(card).toMatchObject({ type: "custom:heizplan-card", grid_options: { columns: "full" } });

    const tiles = cards(roomSection).filter((c) => c.type === "tile");
    // stored order first, then by name; a missing or orphaned thermostat gets no tile
    expect(tiles.map((t) => t.entity)).toEqual(["climate.kueche", "climate.bad"]);
    expect(tiles[1]?.features).toEqual([
      { type: "target-temperature" },
      { type: "custom:heizplan-timeline" },
      { type: "climate-preset-modes", style: "dropdown" },
    ]);
    expect((tiles[0]?.features as Json[]).map((f) => f.type)).not.toContain("climate-preset-modes");
  });

  it("resolves sensors whatever their entity category is", () => {
    // diagnostic and config entities are found like the others: nothing is filtered by category
    const categorized = registry.map((e) => ({ ...e, entity_category: "diagnostic" as const }));
    const badges = (cards(sections(buildDashboard(state(), categorized, rooms))[0])[0]?.badges ??
      []) as Json[];
    expect(badges.map((b) => b.entity)).toContain("sensor.tueren");
    expect(badges.map((b) => b.entity)).toContain("sensor.xyz");
    expect(heizplanEntity(categorized, "sensor", "window_open")).toBe("sensor.irgendwas_fenster");
  });

  it("leaves out what cannot be resolved and the rooms when asked to", () => {
    const d = buildDashboard(state({ entities: { active: null, away: null } }), [], rooms, {
      show_rooms: false,
    });
    expect(sections(d)).toHaveLength(1);
    expect(cards(sections(d)[0])[0]?.badges).toEqual([]);
  });

  it("says that Heizplan is not set up or not loaded", () => {
    const d = buildDashboard(null, registry, rooms);
    const markdown = cards(((d.views as Json[])[0]?.sections as Json[])[0])[0];
    expect(markdown?.type).toBe("markdown");
    expect(String(markdown?.content)).toContain(
      "Heizplan ist nicht eingerichtet oder nicht geladen",
    );
  });
});
