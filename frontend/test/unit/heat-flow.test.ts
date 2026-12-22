import { describe, expect, it } from "vitest";
import { draftParams, flowCurve, flowParts, flowSteps, noDemandText } from "../../src/heat-flow";
import { paramDraft } from "../../src/heat-source-data";
import {
  HEAT_SOURCE_PARAMS_META,
  type HeatSource,
  type HeatSourceControl,
  type HeatSourceParams,
} from "../../src/types";
import contract from "../fixtures/contract.json";

const DEFAULTS = Object.fromEntries(
  Object.entries(HEAT_SOURCE_PARAMS_META).map(([key, meta]) => [key, meta.default]),
) as unknown as HeatSourceParams;

// as Python rounds in `FlowParts.as_dict`
const r2 = (v: number): number => Number(v.toFixed(2));

describe("flowParts", () => {
  it.each(contract.flow_vectors.map((v, i) => [i, v] as const))("vector %i", (_, v) => {
    const parts = flowParts({ ...DEFAULTS, ...v.params }, v.outdoor, v.kelvin, v.flowset_max);
    expect({ ...parts, base: r2(parts.base), bonus: r2(parts.bonus) }).toEqual(v.expected);
  });

  it("rounds ties like Python", () => {
    expect(flowParts({ ...DEFAULTS, flow_base: 45.25 }, null, 0).flow).toBe(45);
    expect(flowParts({ ...DEFAULTS, flow_base: 45.75 }, null, 0).flow).toBe(46);
  });
});

const source = (
  control: Partial<HeatSourceControl> | null,
  outdoor: number | null = 3,
  kelvin = 1.2,
): HeatSource =>
  ({
    mode: control ? "active" : "observe",
    params: DEFAULTS,
    device: { flowset_max: 75 },
    proposal: { kelvin, rooms: ["climate.bad"], parts: flowParts(DEFAULTS, outdoor, kelvin, 75) },
    control: control && {
      status: "heating",
      why: "demand",
      flow: 49,
      blocked: false,
      adjusted: null,
      dry_run: false,
      offline: [],
      basis: null,
      ...control,
    },
  }) as unknown as HeatSource;

const texts = (s: HeatSource): string[] =>
  flowSteps(s, "Bad")?.rows.map((r) => `${r.name} | ${r.formula} | ${r.value}`) ?? [];

describe("flowSteps", () => {
  it("shows curve, bonus, limits and the proposal", () => {
    expect(texts(source(null))).toEqual([
      "Heizkurve | 20 + 1,0 × (20 − 3,0) | 37,0 °C",
      "+ Zuschlag | 10 K/K × 1,2 K · Bad | +12,0 K → 49,0 °C",
      "Grenzen | 30–60 °C · d.71 75 °C | innerhalb – bleibt 49,0 °C",
      "Vorschlag |  | 49,0 °C",
    ]);
  });

  it("starts with the base value without an outdoor temperature", () => {
    expect(texts(source(null, null))[0]).toBe("Grundwert | ohne Außentemperatur | 40,0 °C");
  });

  it("says where a limit holds", () => {
    expect(texts(source(null, -12, 3))[2]).toContain("begrenzt auf 60,0 °C");
    expect(texts(source(null, 25, 0))[2]).toContain("angehoben auf 30,0 °C");
    expect(texts(source(null, -12, 0))[0]).toContain("(20 − (−12,0))");
  });

  it.each([
    [{ adjusted: "ramp", basis: 42, flow: 47 }, "Anstieg begrenzt | zuletzt 42,0 + 5 K"],
    [{ adjusted: "ramp", basis: 42, flow: 42 }, "Anstieg begrenzt | hält 42,0 °C · höchstens"],
    [{ adjusted: "start", basis: 55, flow: 55 }, "Startvorlauf | gemessen + 10 K"],
    [{ adjusted: "lockout", basis: 42, flow: 42 }, "Sperrzeit der Therme | hält 42,0 °C"],
    [{ adjusted: "burn", basis: 40, flow: 50 }, "Junger Brennerlauf | hält 50,0 °C"],
    [{ adjusted: "limit", flow: 48.5 }, "Grenze der Therme |"],
    [{ why: "lowered", flow: 30 }, "Abgesenkt – wenig Bedarf |"],
  ] as const)("shows what the control changed: %o", (control, text) => {
    const rows = texts(source(control));
    expect(rows[3]).toContain(text);
    expect(rows[3]).toContain(`→ ${control.flow.toFixed(1).replace(".", ",")} °C`);
    expect(rows[4]).toMatch(/^Gesendet/);
  });

  it("has no such step when nothing changed or nothing is sent", () => {
    expect(texts(source({}))).toHaveLength(4);
    expect(texts(source({ status: "waiting", flow: null }))[3]).toBe("Gesendet |  | nichts");
  });

  it("is empty without demand", () => {
    expect(flowSteps({ ...source(null), proposal: null }, undefined)).toBeNull();
  });
});

describe("preview", () => {
  it("bends the curve where the limits start to hold", () => {
    // 20 + (20 - x) = 60 at -20 (outside), = 30 at 10
    expect(flowCurve(DEFAULTS, "outdoor", 0, [-10, 20])).toEqual([
      { x: -10, y: 50 },
      { x: 10, y: 30 },
      { x: 20, y: 30 },
    ]);
    expect(flowCurve(DEFAULTS, "outdoor", 2, [-10, 20])).toEqual([
      { x: -10, y: 60 },
      { x: 0, y: 60 },
      { x: 20, y: 40 },
    ]);
    expect(flowCurve(DEFAULTS, "kelvin", 0, [0, 3], 55)).toEqual([
      { x: 0, y: 40 },
      { x: 1.5, y: 55 },
      { x: 3, y: 55 },
    ]);
    expect(flowCurve({ ...DEFAULTS, gain: 0 }, "kelvin", 0, [0, 3])).toEqual([
      { x: 0, y: 40 },
      { x: 3, y: 40 },
    ]);
  });

  it("takes only values that could be saved", () => {
    const draft = { ...paramDraft(DEFAULTS), curve_slope: "1,3", gain: "", flow_max: "999" };
    const result = draftParams(DEFAULTS, DEFAULTS, draft);
    expect(result.changed).toEqual(["curve_slope"]);
    expect(result.params).toEqual({ ...DEFAULTS, curve_slope: 1.3 });
  });
});

describe("noDemandText", () => {
  it.each([
    ["observe", null, "Kein Bedarf"],
    ["active", "blocked", "Kein Bedarf – Therme gesperrt"],
    ["active", "silent", "Kein Bedarf"],
    ["active", "heating", "Kein Bedarf"],
  ] as const)("%s, control %s", (mode, status, text) => {
    const control = status && { status };
    expect(noDemandText({ mode, control } as unknown as HeatSource)).toBe(text);
  });
});
