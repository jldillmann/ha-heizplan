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
import type { HassEntity } from "../../src/hass";
import type { HistoryRow } from "../../src/stats-calc";
import type { HeatSourceProposal } from "../../src/types";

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
  const from = now - 4 * 3600000;
  const ago = (minutes: number): number => now - minutes * 60000;
  const row = (minutes: number, s: string): HistoryRow => ({ s, lu: ago(minutes) / 1000 });
  const live = (minutes: number, state: string): HassEntity => ({
    entity_id: "",
    state,
    attributes: {},
    last_changed: new Date(ago(minutes)).toISOString(),
    last_updated: new Date(ago(minutes)).toISOString(),
  });
  const entities = {
    flow: "sensor.flow",
    proposal: "sensor.proposal",
    foreign: "sensor.foreign",
    flame: "binary_sensor.burner",
  };
  const values = (lines: { t: number; v: number }[][]): [number, number][][] =>
    lines.map((line) => line.map((p) => [(now - p.t) / 60000, p.v]));

  it("holds each value until the next one and merges the live state", () => {
    const data = heatChartData(
      entities,
      { "sensor.flow": [row(240, "40"), row(10, "45")] },
      { "sensor.flow": live(1, "47") },
      from,
      now,
    );
    expect(values(data.lines.flow)).toEqual([
      [
        [240, 40],
        [10, 40],
        [10, 45],
        [1, 45],
        [1, 47],
        [0, 47],
      ],
    ]);
  });

  it("does not add a live state that the recorder already has", () => {
    const data = heatChartData(
      entities,
      { "sensor.flow": [row(10, "45")] },
      { "sensor.flow": live(10, "45") },
      from,
      now,
    );
    expect(values(data.lines.flow)).toEqual([
      [
        [10, 45],
        [0, 45],
      ],
    ]);
  });

  it("breaks lines at unknown values and at the flow 0 of a blocking controller", () => {
    const data = heatChartData(
      entities,
      {
        "sensor.proposal": [row(30, "46"), row(20, "unknown"), row(10, "50")],
        "sensor.foreign": [row(30, "55"), row(20, "0"), row(10, "unavailable")],
      },
      {},
      from,
      now,
    );
    expect(values(data.lines.proposal)).toEqual([
      [
        [30, 46],
        [20, 46],
      ],
      [
        [10, 50],
        [0, 50],
      ],
    ]);
    expect(values(data.lines.foreign)).toEqual([
      [
        [30, 55],
        [20, 55],
      ],
    ]);
    expect([data.min, data.max]).toEqual([46, 55]);
  });

  it("leaves out missing entities and cuts older rows at the start", () => {
    const data = heatChartData(
      { flow: "sensor.flow" },
      { "sensor.flow": [row(300, "40")], "sensor.return": [row(10, "35")] },
      {},
      from,
      now,
    );
    expect(values(data.lines.flow)).toEqual([
      [
        [240, 40],
        [0, 40],
      ],
    ]);
    expect(data.lines.return).toEqual([]);
    expect(data.flame).toEqual([]);
  });

  it("shades the times the burner was on, also from its live state", () => {
    const data = heatChartData(
      entities,
      { "binary_sensor.burner": [row(240, "off"), row(30, "on"), row(20, "unavailable")] },
      { "binary_sensor.burner": live(5, "on") },
      from,
      now,
    );
    expect(data.flame).toEqual([
      [ago(30), ago(20)],
      [ago(5), now],
    ]);
  });

  it("converts °F to °C, also the 0 of a blocking controller, and skips other units", () => {
    const inUnit = (state: string, unit: string): HassEntity => ({
      ...live(1, state),
      attributes: { unit_of_measurement: unit },
    });
    const data = heatChartData(
      { flow: "sensor.flow", foreign: "sensor.foreign", return: "sensor.return" },
      {
        "sensor.flow": [row(10, "122")],
        "sensor.foreign": [row(10, "32")],
        "sensor.return": [row(10, "300")],
      },
      {
        "sensor.flow": inUnit("122", "°F"),
        "sensor.foreign": inUnit("32", "°F"),
        "sensor.return": inUnit("300", "K"),
      },
      from,
      now,
    );
    expect(data.lines.flow[0]?.map((p) => p.v)).toContain(50);
    expect(data.lines.foreign).toEqual([]);
    expect(data.lines.return).toEqual([]);
    expect([data.min, data.max]).toEqual([50, 50]);
  });

  it("has a default range without data", () => {
    expect(heatChartData({}, {}, {}, from, now)).toMatchObject({ min: 30, max: 50, flame: [] });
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
