import { describe, expect, it } from "vitest";
import {
  bucketLines,
  bucketValue,
  burnerAt,
  missedText,
  controlText,
  MODE_ERRORS,
  pumpModeLabel,
  smoothPath,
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
import type { ControlStatus, ControlWhy, HeatSourceProposal } from "../../src/types";
import de from "../../../custom_components/heizplan/translations/de.json";

const proposal = (
  reason: HeatSourceProposal["reason"],
  flow: number | null,
): HeatSourceProposal => ({
  reason,
  flow,
  request: flow !== null,
  rooms: [],
  kelvin: 0,
  total: 0,
});

describe("texts of the heat source card", () => {
  it("formats values with a German comma, unknown ones as a dash", () => {
    expect(withUnit(50, "°C")).toBe("50,0 °C");
    expect(withUnit(null, "K")).toBe("–");
    expect(withUnit(undefined, "K")).toBe("–");
  });

  it("describes the proposal", () => {
    expect(proposalText(null)).toBe("Noch kein Vorschlag");
    expect(proposalText(proposal("no_demand", null))).toBe(
      "Vorschlag: Therme sperren (kein Bedarf)",
    );
    expect(proposalText(proposal("demand", 50))).toBe("Vorschlag: Vorlauf 50,0 °C");
    expect(proposalText(proposal("rise", 42.5))).toBe(
      "Vorschlag: Vorlauf 42,5 °C (vor geplantem Anstieg)",
    );
  });

  it("says what the active control does", () => {
    const text = (status: ControlStatus, why: ControlWhy, flow: number | null = null): string =>
      controlText({ status, why, flow, blocked: flow === null });
    expect(text("heating", "demand", 45)).toBe("Heizt mit 45,0 °C");
    expect(text("heating", "min_burn", 45)).toBe("Heizt – Mindest-Brenndauer (45,0 °C)");
    expect(text("heating", "lowered", 30)).toBe("Abgesenkt – wenig Bedarf (30,0 °C)");
    expect(text("heating", "dwell", 45)).toBe("Heizt mit 45,0 °C – gerade erst umgeschaltet");
    expect(text("blocked", "no_demand")).toBe("Gesperrt – kein Bedarf");
    expect(text("waiting", "block_min")).toBe("Wartet – Mindest-Sperrzeit");
    expect(text("waiting", "collect")).toBe("Wartet – Bedarf wird gesammelt");
    expect(text("waiting", "dwell")).toBe("Wartet – gerade erst umgeschaltet");
    expect(text("silent", "stale")).toBe(
      "Sendet nichts – Therme folgt dem Drehknopf (Werte veraltet)",
    );
    expect(text("silent", "frost")).toBe("Sendet nichts – Frostschutz der Therme läuft");
    expect(text("fault", "boiler_fault")).toBe("Störung der Therme – keine Freigabe");
    for (const why of ["disconnected", "no_rooms", "room_offline"] as const)
      expect(text("silent", why)).not.toContain(why);
  });

  it("words the errors of the mode like the translations of the integration", () => {
    for (const [key, message] of Object.entries(MODE_ERRORS))
      expect(message).toBe(de.exceptions[key as keyof typeof de.exceptions].message);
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
    expect(recommendationText("pump_postrun", source)).toContain("(d.18 = 1)");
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
    demand_min: 0,
    collect_time: 20,
    block_min: 20,
    min_burn: 10,
    lower_below: 0.3,
    lower_max: 15,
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

describe("buckets of the curve", () => {
  const MIN = 60000;
  const at = (minute: number, v: number) => ({ t: minute * MIN, v });
  const means = (lines: { t: number; v: number }[][]): [number, number][][] =>
    lines.map((line) => line.map((p) => [p.t / MIN, p.v]));

  it("averages the held values by time and draws the edges of the window at its ends", () => {
    // 40 until minute 3, then 46
    const line = [at(0, 40), at(3, 40), at(3, 46), at(6, 46)];
    expect(means(bucketLines([line], 0, 6 * MIN, 2 * MIN))).toEqual([
      [
        [0, 40],
        [3, 43],
        [6, 46],
      ],
    ]);
  });

  it("keeps gaps, but bridges one shorter than half a bucket", () => {
    const lines = [
      [at(0, 40), at(3.5, 40)],
      [at(4, 42), at(6, 42)],
      [at(11, 44), at(12, 44)],
    ];
    expect(means(bucketLines(lines, 0, 12 * MIN, 2 * MIN))).toEqual([
      [
        [0, 40],
        [3, 40],
        [5, 42],
      ],
      [[12, 44]],
    ]);
  });

  it("aligns the buckets to the clock, also when the window starts within one", () => {
    const buckets = bucketLines([[at(1, 40), at(7, 40)]], MIN, 7 * MIN, 2 * MIN);
    expect(buckets[0]?.map((p) => [p.b / MIN, p.t / MIN])).toEqual([
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
    ]);
  });

  it("finds the value of the bucket that contains a time", () => {
    const lines = bucketLines(
      [
        [at(0, 40), at(2, 40)],
        [at(6, 50), at(8, 50)],
      ],
      0,
      8 * MIN,
      2 * MIN,
    );
    expect(bucketValue(lines, 1.9 * MIN, 2 * MIN)).toBe(40);
    expect(bucketValue(lines, 4 * MIN, 2 * MIN)).toBeUndefined();
    expect(bucketValue(lines, 7 * MIN, 2 * MIN)).toBe(50);
  });

  it("tells whether the burner ran, if known", () => {
    const burner = [
      { from: 0, to: 10, on: false },
      { from: 10, to: 20, on: true },
    ];
    expect([5, 10, 20, 30].map((t) => burnerAt(burner, t))).toEqual([false, true, true, null]);
  });
});

describe("smooth line", () => {
  /** every number of the path, as [x, y] pairs */
  const pairs = (d: string): number[][] =>
    [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

  it("goes through the points without overshoot", () => {
    const points = [
      { x: 0, y: 10 },
      { x: 10, y: 10 },
      { x: 20, y: 50 },
      { x: 25, y: 52 },
      { x: 60, y: 20 },
    ];
    const all = pairs(smoothPath(points));
    expect(all).toHaveLength(1 + 3 * (points.length - 1));
    points.slice(1).forEach((p, i) => {
      const q = points[i] as { x: number; y: number };
      expect(all[3 * i + 3]).toEqual([p.x, p.y]);
      for (const [, y] of all.slice(3 * i + 1, 3 * i + 3)) {
        expect(y).toBeGreaterThanOrEqual(Math.min(p.y, q.y));
        expect(y).toBeLessThanOrEqual(Math.max(p.y, q.y));
      }
    });
  });

  it("handles one and two points", () => {
    expect(smoothPath([])).toBe("");
    expect(smoothPath([{ x: 1, y: 2 }])).toBe("M1.0,2.0");
    expect(
      smoothPath([
        { x: 0, y: 0 },
        { x: 3, y: 3 },
      ]),
    ).toBe("M0.0,0.0 C1.0,1.0 2.0,2.0 3.0,3.0");
  });
});

describe("statistics and device texts", () => {
  it("translates the pump modes of ebusd, unknown ones stay", () => {
    expect(
      ["post_run", "permanent", "continuous", "winter", "intermittent", "interval", "eco"].map(
        pumpModeLabel,
      ),
    ).toEqual([
      "Nachlauf",
      "Dauerbetrieb",
      "Dauerbetrieb",
      "Winterbetrieb",
      "Intervall",
      "Intervall",
      "eco",
    ]);
  });

  it("mentions missed burner starts only if there are some", () => {
    expect([null, 0, -1].map(missedText)).toEqual([null, null, null]);
    expect(missedText(1)).toBe(
      "Die Therme hat 1 Brennerstart mehr gezählt, als Heizplan gesehen hat.",
    );
    expect(missedText(3)).toContain("3 Brennerstarts mehr");
  });
});
