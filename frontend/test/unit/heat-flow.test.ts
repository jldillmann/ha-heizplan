import { describe, expect, it } from "vitest";
import {
  comparisonDemands,
  curveNames,
  draftParams,
  flowCurve,
  flowParts,
  flowSteps,
  flowNow,
  listedDemands,
  noDemandText,
  previewStatus,
  roomReference,
  previewValues,
} from "../../src/heat-flow";
import { draftProblem, inactiveHelp, paramDraft } from "../../src/heat-source-data";
import {
  HEAT_SOURCE_PARAMS_META,
  type CurveReference,
  type HeatSource,
  type HeatSourceControl,
  type HeatSourceParams,
} from "../../src/types";
import contract from "../fixtures/contract.json";

const DEFAULTS = Object.fromEntries(
  Object.entries(HEAT_SOURCE_PARAMS_META).map(([key, meta]) => [key, meta.default]),
) as unknown as HeatSourceParams;
DEFAULTS.curve_reference = "highest";
/** easy to calculate by hand: flow = 20 + (20 - outdoor) */
const STRAIGHT = { ...DEFAULTS, curve_slope: 1, curve_exponent: 1 };

// as Python rounds in `FlowParts.as_dict`
const r2 = (v: number): number => Number(v.toFixed(2));

describe("flowParts", () => {
  it.each(contract.flow_vectors.map((v, i) => [i, v] as const))("vector %i", (_, v) => {
    const [highest, average] = "targets" in v ? (v.targets as (number | null)[]) : [];
    const params = { ...DEFAULTS, ...(v.params as Partial<HeatSourceParams>) };
    const parts = flowParts(params, v.outdoor, v.kelvin, {
      flowsetMax: v.flowset_max,
      targets: { highest: highest ?? null, average: average ?? null },
    });
    expect({ ...parts, base: r2(parts.base), bonus: r2(parts.bonus) }).toEqual(v.expected);
  });

  it.each(contract.deciding_vectors.map((v, i) => [i, v] as const))("deciding room %i", (_, v) => {
    const params = { ...DEFAULTS, ...(v.params as Partial<HeatSourceParams>) };
    const now = flowNow(
      {
        device: {},
        outdoor: v.outdoor,
        proposal: { flow: 1, needs: v.needs, parts: { average: v.average } },
      } as unknown as HeatSource,
      params,
    );
    const { room, flow } = flowParts(params, v.outdoor, now.demand ?? 0, now);
    expect({ kelvin: now.demand, room, flow }).toEqual(v.expected);
  });

  it("takes the room temperature as chosen, within its bounds", () => {
    const room = (curve_reference: CurveReference, highest: number | null): number =>
      roomReference(
        { ...DEFAULTS, curve_reference, curve_room: 21 },
        { targets: { highest, average: 19 } },
      );
    expect(room("highest", 22)).toBe(22);
    expect(room("highest", 30)).toBe(25);
    expect(room("highest", null)).toBe(21);
    expect(room("average", 22)).toBe(19);
    expect(room("fixed", 22)).toBe(21);
    // a backend before 1.3.1
    const old = { ...DEFAULTS, curve_reference: undefined } as unknown as HeatSourceParams;
    expect(roomReference(old, { targets: { highest: 22, average: 22 } })).toBe(20);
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
    params: STRAIGHT,
    device: { flowset_max: 75 },
    proposal: {
      kelvin,
      rooms: ["climate.bad"],
      parts: flowParts(STRAIGHT, outdoor, kelvin, { flowsetMax: 75 }),
    },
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
    [
      { adjusted: "lockout", basis: 42, flow: 42 },
      "Anheben wartet | Brennerpause · bleibt bei 42,0 °C",
    ],
    [
      { adjusted: "fall", basis: 50, flow: 50 },
      "Absenkung begrenzt | hält 50,0 °C · höchstens alle 10 min",
    ],
    [{ adjusted: "fall", basis: 50, flow: 49 }, "Absenkung begrenzt | zuletzt 50,0 − 1 K"],
    [{ adjusted: "fall", basis: 60, flow: 42 }, "Absenkung begrenzt | bis zur Wassertemperatur"],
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
  it("samples the curve and holds it at the limits", () => {
    // 20 + (20 - x): 50 at -10, 30 from 10 on
    const curve = flowCurve(STRAIGHT, "outdoor", 0, [-10, 20]);
    expect(curve).toHaveLength(121);
    expect([curve[0], curve[80], curve[120]]).toEqual([
      { x: -10, y: 50 },
      { x: 10, y: 30 },
      { x: 20, y: 30 },
    ]);
    const demand = flowCurve(STRAIGHT, "kelvin", 0, [0, 3], { flowsetMax: 55 });
    expect([demand[0]?.y, demand[60]?.y, demand[120]?.y]).toEqual([40, 55, 55]);
  });

  it("bends the curve with the radiator exponent", () => {
    const bent = { ...STRAIGHT, curve_exponent: 1.3 };
    const flows = [-10, 0, 10].map((x) => previewValues(bent, "outdoor", x)[0]?.flow);
    expect(flows).toEqual([50, 42, 33]); // straight: 50, 40, 30
    // a backend before 1.3.1 has no exponent and draws a straight line
    const old = { ...STRAIGHT, curve_exponent: undefined } as unknown as HeatSourceParams;
    expect(previewValues(old, "outdoor", 0)[0]?.flow).toBe(40);
  });

  it("gives the values at a point with the formula of the curves", () => {
    expect(previewValues(STRAIGHT, "outdoor", 5)).toEqual([
      { kelvin: 0, y: 35, flow: 35, capped: false },
      { kelvin: 1, y: 45, flow: 45, capped: false },
      { kelvin: 2, y: 55, flow: 55, capped: false },
      { kelvin: 3, y: 60, flow: 60, capped: true },
    ]);
    // below the minimum, above d.71; exactly at a limit is not capped
    expect(previewValues(STRAIGHT, "outdoor", 15)[0]).toMatchObject({ y: 30, capped: true });
    expect(previewValues(STRAIGHT, "outdoor", 5, { flowsetMax: 50 })[2]).toMatchObject({
      y: 50,
      capped: true,
    });
    expect(previewValues(STRAIGHT, "outdoor", 10)[0]).toMatchObject({ y: 30, capped: false });
    expect(previewValues(STRAIGHT, "kelvin", 0.5)).toEqual([
      { kelvin: 0.5, y: 45, flow: 45, capped: false },
    ]);
    // half degrees as the boiler gets them, the point stays on the curve
    expect(previewValues({ ...STRAIGHT, curve_slope: 1.3 }, "outdoor", 3)[0]).toMatchObject({
      y: expect.closeTo(42.1) as number,
      flow: 42,
    });
    for (const x of [-7, 0, 12]) {
      const [value] = previewValues(STRAIGHT, "outdoor", x);
      const point = flowCurve(STRAIGHT, "outdoor", 0, [x, x + 1])[0];
      expect(value?.y).toBe(point?.y);
    }
  });

  it("takes only values that could be saved", () => {
    const draft = { ...paramDraft(STRAIGHT), curve_slope: "1,3", gain: "", flow_max: "999" };
    const result = draftParams(STRAIGHT, STRAIGHT, draft);
    expect(result.changed).toEqual(["curve_slope"]);
    expect(result.params).toEqual({ ...STRAIGHT, curve_slope: 1.3 });
  });
});

describe("preview curves and texts", () => {
  it("leaves out grey curves next to the highlighted one, but lists their values", () => {
    expect(comparisonDemands(1.9)).toEqual([0, 1, 3]);
    expect(comparisonDemands(2.5)).toEqual([0, 1, 2, 3]);
    expect(comparisonDemands(4)).toEqual([0, 1, 2, 3]);
    expect(listedDemands(1.9)).toEqual([0, 1, 1.9, 2, 3]);
    expect(listedDemands(2)).toEqual([0, 1, 2, 3]);
    expect(listedDemands(null)).toEqual([0, 1, 2, 3]);
  });

  it("merges names closer than 13 px at their real height", () => {
    const end = (kelvin: number, y: number, highlighted = false) => ({ kelvin, y, highlighted });
    expect(curveNames([end(0, 100), end(1, 90, true), end(3, 40)])).toEqual([
      { text: "3 K", y: 40, highlighted: false },
      { text: "0–1 K", y: 95, highlighted: true },
    ]);
    // all held at one limit
    expect(curveNames([0, 1, 1.9, 3].map((k) => end(k, 20))).map((n) => n.text)).toEqual(["0–3 K"]);
    expect(curveNames([end(1.9, 50, true)])).toEqual([{ text: "1,9 K", y: 50, highlighted: true }]);
  });

  const status = (edited: Partial<HeatSourceParams>, flowset = 75, kelvin = 1.9): string => {
    const params = { ...STRAIGHT, flow_min: 30, flow_max: 60, gain: 10 };
    return previewStatus(
      {
        params,
        outdoor: 9,
        device: { flowset_max: flowset },
        proposal: { kelvin, flow: 50 },
      } as unknown as HeatSource,
      { ...params, ...edited },
      true,
    );
  };

  it("says what changes now, or why nothing does", () => {
    expect(status({ gain: 15 })).toBe("Jetzt: 50,0 → 59,5 °C");
    expect(status({ curve_exponent: 1 })).toBe("Jetzt unverändert 50,0 °C");
    expect(status({ gain: 25 }, 75, 4)).toBe(
      "Jetzt unverändert 60,0 °C – begrenzt durch „Vorlauf höchstens“",
    );
    expect(status({ gain: 25 }, 50, 4)).toBe(
      "Jetzt unverändert 50,0 °C – begrenzt durch die Therme (d.71)",
    );
    expect(status({ flow_base: 45, gain: 0, flow_min: 55 })).toBe("Jetzt: 50,0 → 55,0 °C");
  });

  it("lets another room decide when the parameters change", () => {
    // 5 °C outside: the bedroom lacks 2 K, the bathroom 0.3 K at a higher target
    const two = {
      outdoor: 5,
      device: {},
      params: { ...DEFAULTS },
      proposal: {
        flow: 55,
        kelvin: 2,
        parts: { highest: 17, average: 19.5 },
        needs: [
          [17, 2],
          [22, 0.3],
        ],
      },
    } as unknown as HeatSource;
    expect(flowNow(two, two.params)).toMatchObject({ demand: 2, targets: { highest: 17 } });
    const flat = { ...DEFAULTS, gain: 0 };
    expect(flowNow(two, flat)).toMatchObject({ demand: 0.3, targets: { highest: 22 } });
    expect(previewStatus(two, flat, true)).toBe("Jetzt: 55,0 → 45,5 °C");
    // a backend before 1.3.3 knows the deciding room only
    const known = { ...two.proposal, needs: undefined };
    const old = { ...two, proposal: known } as unknown as HeatSource;
    expect(flowNow(old, flat)).toMatchObject({ demand: 2, targets: { highest: 17 } });
  });

  it("is silent without a change and names missing demand", () => {
    const quiet = source(null);
    expect(previewStatus(quiet, STRAIGHT, false)).toBe("");
    const idle = { ...quiet, proposal: { kelvin: 0, flow: null } } as unknown as HeatSource;
    expect(previewStatus(idle, STRAIGHT, false)).toBe("Zurzeit kein Bedarf");
  });

  it("names invalid input, but not an empty field", () => {
    const draft = paramDraft(STRAIGHT);
    const problem = (change: Partial<typeof draft>) =>
      draftProblem(STRAIGHT, STRAIGHT, { ...draft, ...change });
    expect(problem({ gain: "" })).toEqual({ invalid: [], message: null, crossed: false });
    expect(problem({ gain: "99" })).toMatchObject({ invalid: ["gain"], crossed: false });
    expect(problem({ flow_min: "60", flow_max: "40" })).toEqual({
      invalid: ["flow_min", "flow_max"],
      message: "„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.",
      crossed: true,
    });
  });

  it("says which formula parameter does nothing at the moment", () => {
    expect(inactiveHelp("flow_base", 9)).toContain("Wirkt nur ohne Außentemperatur");
    expect(inactiveHelp("curve_slope", null)).toContain("Wirkt nur mit Außentemperatur");
    expect(inactiveHelp("curve_exponent", null)).toContain("Wirkt nur mit Außentemperatur");
    expect(inactiveHelp("flow_base", null)).toBeNull();
    expect(inactiveHelp("curve_slope", 9)).toBeNull();
    expect(inactiveHelp("gain", null)).toBeNull();
  });
});

describe("steps with the room temperature", () => {
  const formula = (params: Partial<HeatSourceParams>): string | undefined => {
    const base = source(null, 9);
    const edited = { ...base.params, ...params };
    const parts = flowParts(edited, 9, 1.2, { targets: { highest: 22, average: 20.7 } });
    return flowSteps(
      { ...base, params: edited, proposal: { ...base.proposal, parts } } as HeatSource,
      undefined,
    )?.rows[0]?.formula;
  };

  it("names it in the formula of the heating curve", () => {
    expect(formula({ curve_slope: 1.2 })).toBe("22 + 1,2 × (22 − 9,0)");
    expect(formula({ curve_slope: 1.2, curve_exponent: 1.3, curve_reference: "average" })).toBe(
      "Raum\u00a020,7\u00a0°C · außen\u00a09,0\u00a0°C · Steigung\u00a01,2 · Krümmung\u00a01,3",
    );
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
