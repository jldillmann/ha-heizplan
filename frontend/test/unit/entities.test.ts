/**
 * Preset temperatures: the card reads them like the integration does. The vectors in
 * test/fixtures/contract.json are written by tests/integration/test_contract.py with the
 * integration's results.
 */
import { describe, expect, it } from "vitest";
import contract from "../fixtures/contract.json";
import {
  btPresetTemperatures,
  numberPresetTemperatures,
  numberText,
  presetTemperatures,
  roomPresetTemperatures,
} from "../../src/entities";
import type { HassEntity, HomeAssistant } from "../../src/hass";
import type { CardState } from "../../src/types";

describe("preset temperatures as the integration reads them", () => {
  it.each(contract.preset_temperatures.map((c, i) => [i, c] as const))("vector %i", (_i, c) => {
    const numbers = c.numbers.map(([text, state]) => [text ?? "", state ?? ""] as const);
    expect({ ...numberPresetTemperatures(numbers), ...btPresetTemperatures(c.attribute) }).toEqual(
      c.expected,
    );
  });
});

const state = (entityId: string, value: string, attributes = {}): HassEntity => ({
  entity_id: entityId,
  state: value,
  attributes,
  last_changed: "",
  last_updated: "",
});

function hass(): HomeAssistant {
  return {
    states: {
      "climate.wz": state("climate.wz", "heat", { bt_preset_temperatures: '{"eco": 18}' }),
      "number.wz_comfort": state("number.wz_comfort", "21", { friendly_name: "WZ Preset Komfort" }),
      "number.other_eco_preset": state("number.other_eco_preset", "15"),
    },
    entities: {
      "climate.wz": { entity_id: "climate.wz", device_id: "dev" },
      "number.wz_comfort": { entity_id: "number.wz_comfort", device_id: "dev" },
      "number.other_eco_preset": { entity_id: "number.other_eco_preset", device_id: "other" },
    },
  } as unknown as HomeAssistant;
}

describe("presetTemperatures (rooms without a plan)", () => {
  it("reads the attribute and the number entities of the same device only", () => {
    expect(presetTemperatures(hass(), "climate.wz")).toEqual({ eco: 18, comfort: 21 });
  });

  it("builds the text of a number entity like the integration", () => {
    expect(numberText("number.a", undefined, "Preset ECO")).toBe("number.a  preset eco");
  });
});

describe("roomPresetTemperatures", () => {
  const data = {
    heat: { "climate.wz": { preset_temperatures: { eco: 17 } } },
  } as unknown as CardState;

  it("takes the integration's value for a room with a plan", () => {
    expect(roomPresetTemperatures(hass(), data, "climate.wz")).toEqual({ eco: 17 });
  });

  it("reads the thermostat itself for a room without a plan", () => {
    expect(roomPresetTemperatures(hass(), undefined, "climate.wz")).toEqual({
      eco: 18,
      comfort: 21,
    });
    expect(roomPresetTemperatures(undefined, undefined, "climate.wz")).toEqual({});
  });
});
