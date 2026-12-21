import { describe, expect, it } from "vitest";
import {
  paramChanges,
  paramDraft,
  type ParamDraft,
  foreignText,
  heatChartData,
  proposalText,
  recommendationText,
  withUnit,
} from "../../src/heat-source-data";
import type { HeatSourceProposal, HeatSourceSample } from "../../src/types";

const proposal = (
  reason: HeatSourceProposal["reason"],
  flow: number | null,
): HeatSourceProposal => ({ reason, flow, request: flow !== null, rooms: [], kelvin: 0 });

describe("texts of the heat source card", () => {
  it("formats values with a German comma, unknown ones as a dash", () => {
    expect(withUnit(50, "°C")).toBe("50,0 °C");
    expect(withUnit(null, "K")).toBe("–");
    expect(withUnit(undefined, "K")).toBe("–");
  });

  it("describes the proposal", () => {
    expect(proposalText(null)).toBe("Noch kein Vorschlag");
    expect(proposalText(proposal("inactive", null))).toBe("Heizplan ist aus");
    expect(proposalText(proposal("no_demand", null))).toBe(
      "Vorschlag: Therme sperren (kein Bedarf)",
    );
    expect(proposalText(proposal("demand", 50))).toBe("Vorschlag: Vorlauf 50,0 °C");
    expect(proposalText(proposal("rise", 42.5))).toBe(
      "Vorschlag: Vorlauf 42,5 °C (vor geplantem Anstieg)",
    );
  });

  it("describes what the room controller asks", () => {
    expect(foreignText(null)).toBe("Kein Raumregler am Bus");
    expect(foreignText({ at: "", flow: 55, blocked: false })).toBe("Raumregler: 55,0 °C");
    expect(foreignText({ at: "", flow: 0, blocked: true })).toBe("Raumregler: gesperrt");
  });

  it("words the recommendations with the values read", () => {
    const source = { device: { partload_kw: 15 }, spread: 6 };
    expect(recommendationText("short_cycling", source)).toContain("(d.00, aktuell 15 kW)");
    expect(recommendationText("short_cycling", { device: {}, spread: null })).toContain("(d.00)");
    expect(recommendationText("low_spread", source)).toContain("(6,0 K)");
  });
});

describe("chart data of the heat source", () => {
  const now = Date.parse("2026-12-10T12:00:00Z");
  const sample = (minutesAgo: number, extra: Partial<HeatSourceSample> = {}): HeatSourceSample => ({
    at: new Date(now - minutesAgo * 60000).toISOString(),
    flow: 40,
    return: 35,
    flame: false,
    proposal: null,
    foreign: null,
    ...extra,
  });

  it("keeps 4 hours, breaks lines at gaps and treats a blocking controller as a gap", () => {
    const data = heatChartData(
      [
        sample(300, { flow: 90 }),
        sample(6, { foreign: 55 }),
        sample(4, { flow: null, foreign: 0 }),
        sample(2, { flow: 45, foreign: 50 }),
      ],
      now,
    );
    expect(data.from).toBe(now - 4 * 3600000);
    expect(data.lines.flow.map((l) => l.map((p) => p.v))).toEqual([[40], [45]]);
    expect(data.lines.foreign.map((l) => l.map((p) => p.v))).toEqual([[55], [50]]);
    expect(data.lines.proposal).toEqual([]);
    expect([data.min, data.max]).toEqual([35, 55]);
  });

  it("joins the samples with a burning flame into bands", () => {
    const on = { flame: true };
    const data = heatChartData([sample(10, on), sample(8, on), sample(6), sample(1, on)], now);
    expect(data.flame).toEqual([
      [now - 10 * 60000, now - 6 * 60000],
      [now - 60000, now],
    ]);
  });

  it("has a default range without data", () => {
    expect(heatChartData([], now)).toMatchObject({ min: 30, max: 50, flame: [] });
  });
});

describe("flow parameter form", () => {
  const params = {
    flow_min: 30,
    flow_max: 60,
    flow_base: 40,
    curve_slope: 1,
    gain: 10,
    rise_lead: 30,
  };
  const change = (draft: Partial<ParamDraft>, current = params): unknown =>
    paramChanges(params, current, { ...paramDraft(params), ...draft });

  it("returns only the changed values, also with a decimal comma", () => {
    expect(change({})).toEqual({ values: {} });
    expect(change({ curve_slope: "1,4", rise_lead: "0", flow_min: "30.0" })).toEqual({
      values: { curve_slope: 1.4, rise_lead: 0 },
    });
  });

  it("refuses empty and out of bounds values", () => {
    expect(change({ gain: "" })).toEqual({
      error: "„Zuschlag je Kelvin Raumbedarf“: Bitte eine Zahl eingeben.",
    });
    expect(change({ curve_slope: "3,5" })).toEqual({
      error: "„Steigung der Heizkurve (mit Außentemperatur)“ muss zwischen 0,2 und 3 liegen.",
    });
  });

  it("keeps the minimum flow at or below the maximum, also against newer values", () => {
    const error = "„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.";
    expect(change({ flow_min: "55", flow_max: "50" })).toEqual({ error });
    expect(change({ flow_min: "55" }, { ...params, flow_max: 50 })).toEqual({ error });
    expect(change({ flow_min: "60" })).toEqual({ values: { flow_min: 60 } });
  });
});
