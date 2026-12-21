import { describe, expect, it } from "vitest";

import { HeizplanCard } from "../../src/card";
import type { HomeAssistant } from "../../src/hass";

const card = (): HeizplanCard => {
  // without a DOM the element cannot be constructed: only what the tested methods use
  const fake = Object.create(HeizplanCard.prototype) as HeizplanCard;
  Object.assign(fake, {
    config: { type: "custom:heizplan-card" },
    localOrder: null,
    showSettings: false,
  });
  return fake;
};

const state = { attributes: {} };
const registry = { platform: "better_thermostat" };
const hass = (ids: string[], areas: Record<string, { name: string }> = {}): HomeAssistant =>
  ({
    states: Object.fromEntries(ids.map((id) => [id, state])),
    entities: { "climate.a": { ...registry, area_id: "x" }, "climate.b": registry },
    areas,
    devices: {},
  }) as unknown as HomeAssistant;

describe("HeizplanCard", () => {
  it("rejects a minimum above the maximum", () => {
    expect(() => {
      card().setConfig({ type: "custom:heizplan-card", min_temp: 25, max_temp: 20 });
    }).toThrow("„Minimum“ darf nicht über „Maximum“ liegen");
  });

  it("follows thermostats that get a state and renamed areas", () => {
    const element = card();
    element.hass = hass(["climate.b"], { x: { name: "Zimmer" } });
    expect(element.entities).toEqual(["climate.b"]);
    const entities = element.hass.entities;
    element.hass = { ...element.hass, states: hass(["climate.a", "climate.b"]).states };
    expect(element.hass.entities).toBe(entities);
    expect(element.entities).toEqual(["climate.b", "climate.a"]); // "climate.b" < "Zimmer"
    element.hass = { ...element.hass, areas: hass([], { x: { name: "Bad" } }).areas };
    expect(element.entities).toEqual(["climate.a", "climate.b"]);
  });
});
