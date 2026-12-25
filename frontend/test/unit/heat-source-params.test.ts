import { describe, expect, it } from "vitest";
import {
  newValue,
  originalValue,
  PARAM_TEXTS,
  paramValue,
  question,
} from "../../src/heat-source-params";
import type { BoilerParamState } from "../../src/types";

const param = (changes: Partial<BoilerParamState> = {}): BoilerParamState => ({
  key: "postrun",
  value: 5,
  original: null,
  unit: "min",
  minimum: 2,
  maximum: 60,
  options: [],
  ...changes,
});
const pump = param({
  key: "pump_mode",
  value: "post_run",
  unit: "",
  options: ["post_run", "permanent", "winter"],
});

describe("a new boiler setting", () => {
  it.each([
    ["15", 15],
    [" 2 ", 2],
    ["60", 60],
  ])("accepts %j", (text, value) => {
    expect(newValue(param(), text)).toBe(value);
  });

  it.each(["", "5", "05", "1", "61", "7,5", "7.5", "-3", "1e1", "abc"])("refuses %j", (text) => {
    expect(newValue(param(), text)).toBeNull();
  });

  it("allows the original outside the bounds", () => {
    expect(newValue(param({ original: 0 }), "0")).toBe(0);
    expect(newValue(param({ original: "90" }), "90")).toBe(90);
  });

  it("takes only other options of the boiler", () => {
    expect(newValue(pump, "winter")).toBe("winter");
    expect(newValue(pump, "post_run")).toBeNull();
    expect(newValue(pump, "other")).toBeNull();
  });
});

describe("texts of the boiler settings", () => {
  it("shows values with unit or by name", () => {
    expect(paramValue(param(), 15)).toBe("15 min");
    expect(paramValue(param({ unit: "kW" }), 10.5)).toBe("10,5 kW");
    expect(paramValue(pump, "permanent")).toBe("Dauerlauf");
    expect(paramValue(pump, "winter")).toBe("Winterbetrieb");
  });

  it("asks with name, number and both values", () => {
    expect(question(param(), 15)).toBe(
      "Pumpennachlauf (d.01) in der Therme von 5 min auf 15 min ändern?",
    );
    expect(question(pump, "permanent")).toBe(
      "Betriebsart der Pumpe (d.18) in der Therme von Nachlauf auf Dauerlauf ändern?",
    );
  });

  it("names the original only when it differs", () => {
    expect(originalValue(param())).toBeNull();
    expect(originalValue(param({ original: 5 }))).toBeNull();
    expect(originalValue(param({ original: "5" }))).toBeNull();
    expect(originalValue(param({ original: 3 }))).toBe(3);
  });

  it("has a d-number for every setting", () => {
    for (const [name] of Object.values(PARAM_TEXTS)) expect(name).toMatch(/\(d\.\d\d\)$/);
  });
});
