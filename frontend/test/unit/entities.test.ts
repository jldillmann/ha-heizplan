/**
 * Preset temperatures: the card reads them like the integration does. The vectors in
 * test/fixtures/contract.json are written by tests/integration/test_contract.py with the
 * integration's results.
 */
import { describe, expect, it } from "vitest";
import contract from "../fixtures/contract.json";
import {
  btPresetTemperatures,
  entitiesOnActionDevice,
  numberPresetTemperatures,
  numberText,
  presetTemperatures,
  roomPresetTemperatures,
  slugify,
  heizplanPlanSwitch,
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

describe("entitiesOnActionDevice (notify entity on the phone of the action)", () => {
  const phones = {
    entities: {
      "notify.pixel_von_jo": { entity_id: "notify.pixel_von_jo", device_id: "d1" },
      "notify.iphone": { entity_id: "notify.iphone", device_id: "d2" },
      "notify.telegram": { entity_id: "notify.telegram" },
    },
    devices: {
      d1: { id: "d1", name: "Pixel von Jö" },
      d2: { id: "d2", name: "iPhone" },
    },
  } as unknown as HomeAssistant;
  const all = ["notify.pixel_von_jo", "notify.iphone", "notify.telegram"];

  it("finds the entity of the device whose name gives the action's slug", () => {
    expect(entitiesOnActionDevice(phones, "notify.mobile_app_pixel_von_jo", all)).toEqual([
      "notify.pixel_von_jo",
    ]);
    expect(entitiesOnActionDevice(phones, "notify.mobile_app_iphone", all)).toEqual([
      "notify.iphone",
    ]);
  });

  it("finds nothing for other actions, unknown devices or entities without a device", () => {
    expect(entitiesOnActionDevice(phones, "notify.mobile_app_other", all)).toEqual([]);
    expect(entitiesOnActionDevice(phones, "", all)).toEqual([]);
    expect(entitiesOnActionDevice(phones, "notify.telegram_bot", all)).toEqual([]);
    expect(entitiesOnActionDevice(phones, "notify.mobile_app_pixel_von_jo", [])).toEqual([]);
  });

  it("slugifies like Home Assistant", () => {
    expect(slugify("Pixel 8 Pro")).toBe("pixel_8_pro");
    expect(slugify("Jo's iPhone (neu)")).toBe("jo_s_iphone_neu");
    expect(slugify("Müller-Straße")).toBe("muller_strasse");
  });
});

describe("heizplanPlanSwitch", () => {
  const plan = (id: string) => ({
    entity_id: id,
    platform: "heizplan",
    translation_key: "plan_enabled",
    device_id: "d1",
  });
  const hass = (switches: string[], state = "on"): HomeAssistant =>
    ({
      entities: {
        "climate.a": { entity_id: "climate.a", device_id: "d1" },
        ...Object.fromEntries(switches.map((id) => [id, plan(id)])),
      },
      states: Object.fromEntries(switches.map((id) => [id, { state }])),
    }) as unknown as HomeAssistant;

  it("finds the switch on the thermostat's device, if it is the only one and usable", () => {
    expect(heizplanPlanSwitch(hass(["switch.x"]), "climate.a")).toBe("switch.x");
    expect(heizplanPlanSwitch(hass([]), "climate.a")).toBeUndefined();
    expect(heizplanPlanSwitch(hass(["switch.x", "switch.y"]), "climate.a")).toBeUndefined();
    expect(heizplanPlanSwitch(hass(["switch.x"], "unavailable"), "climate.a")).toBeUndefined();
    // two thermostats, only the other one has an (enabled) switch
    const two = hass(["switch.x"]);
    two.entities["climate.b"] = { entity_id: "climate.b", device_id: "d1" };
    expect(heizplanPlanSwitch(two, "climate.a")).toBeUndefined();
  });
});
