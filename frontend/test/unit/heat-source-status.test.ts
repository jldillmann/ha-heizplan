import { afterEach, describe, expect, it, vi } from "vitest";
import { boilerAlerts, slopeAdviceText, stateAt, stateSegments } from "../../src/heat-source-data";
import {
  compareRows,
  dayLabel,
  dayValues,
  dayWindow,
  fewDays,
  gasText,
} from "../../src/heat-source-days";
import { boilerNow, untilText } from "../../src/heat-source-status";
import { readSections, SECTION_DEFAULTS, writeSections } from "../../src/sections";
import { setTimeZone } from "../../src/time";
import type { HeatSource, HeatSourceDay } from "../../src/types";

const day = (changes: Partial<HeatSourceDay> = {}): HeatSourceDay => ({
  day: "2026-12-09",
  hours: 24,
  mode: "active",
  starts: 14,
  minutes: 11.5,
  low: 78,
  outdoor: 4,
  gas: 5.6,
  per_degree: 0.35,
  ...changes,
});

const stored = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => stored.set(key, value),
});

afterEach(() => {
  stored.clear();
});

describe("status block", () => {
  it("says until when, in the Home Assistant zone, only with a time", () => {
    setTimeZone("Europe/Berlin");
    expect(untilText("2026-12-10T13:20:00+00:00")).toBe("bis spätestens 14:20");
    for (const value of [null, undefined, "", "nonsense"]) expect(untilText(value)).toBeNull();
  });

  it("names what the boiler really does", () => {
    const source = (connected: boolean, flame: boolean | null, flow: number | null) =>
      ({ connected, values: { flame, flow } }) as HeatSource;
    expect(boilerNow(source(true, true, 48.5))).toBe("Brenner an · Vorlauf 48,5 °C");
    expect(boilerNow(source(true, null, null))).toBe("Brenner unbekannt · Vorlauf –");
    expect(boilerNow(source(false, true, 40))).toBe("Keine Werte von der Therme");
  });
});

describe("sections", () => {
  it("are remembered, unknown content is ignored", () => {
    expect(readSections()).toEqual(SECTION_DEFAULTS);
    writeSections({ ...SECTION_DEFAULTS, flow: true, values: false });
    expect(readSections()).toMatchObject({ flow: true, values: false, gas: true });
    for (const content of ["{", "null", "[1]", '{"values":"yes","x":true}']) {
      localStorage.setItem("heizplan-heat-sections", content);
      expect(readSections()).toEqual(SECTION_DEFAULTS);
    }
  });
});

describe("statistics per day", () => {
  it("lays the recorded days on the calendar, with gaps", () => {
    const window = dayWindow([day()], new Date(2026, 11, 10), 7);
    expect(window.map((d) => d.date)[0]).toBe("2026-12-04");
    expect(window.at(-2)?.day?.starts).toBe(14);
    expect(window.at(-1)).toEqual({ date: "2026-12-10", day: null });
    expect(dayLabel("2026-12-09")).toBe("Mi 09.12.");
  });

  it("gives all values of a day, gas also in kWh", () => {
    const values = Object.fromEntries(dayValues(day(), 10));
    expect(values).toMatchObject({
      "Gesteuert von": "Heizplan",
      "Anteil kleine Leistung": "78 %",
      Gas: "5,6 m³ (56 kWh)",
      "Gas je Grad": "0,35 m³ (3,5 kWh)",
    });
    expect(values).not.toHaveProperty("Unvollständig");
    const partial = Object.fromEntries(dayValues(day({ hours: 10.5, mode: null, gas: null }), 10));
    expect(partial).toMatchObject({ "Gesteuert von": "gemischt", Gas: "–" });
    expect(partial.Unvollständig).toBe("10,5 Std. gelesen");
    expect(gasText(1, null, 2)).toBe("1 m³");
  });

  it("compares the two sides and says when there is little data", () => {
    const side = {
      days: 7,
      starts: 15.6,
      minutes: null,
      low: 78,
      outdoor: 4.8,
      per_degree: 0.361,
    };
    const rows = compareRows({ observe: null, active: side }, 10);
    expect(rows[0]).toEqual({ label: "Tage", observe: "–", active: "7" });
    expect(rows[2]?.active).toBe("–");
    expect(fewDays({ observe: null, active: side })).toBe(true);
    expect(fewDays({ observe: side, active: side })).toBe(false);
    expect(fewDays({ observe: side, active: { ...side, days: 4 } })).toBe(true);
  });
});

describe("advice for the slope", () => {
  const advice = { slope: 1.4, lack: 0.7, duty: 0.82, days: 4 };

  it("words steeper and flatter", () => {
    expect(slopeAdviceText(advice, 1.2)).toEqual({
      title: "Heizkurve etwas steiler: 1,4 statt 1,2",
      reason:
        "Der maßgebende Raum lag an 4 Tagen im Mittel 0,7 K unter dem Soll, obwohl er schon lange geheizt wurde.",
    });
    const flatter = slopeAdviceText({ ...advice, slope: 1.1, lack: null, duty: 0.25 }, 1.2);
    expect(flatter?.title).toContain("flacher: 1,1 statt 1,2");
    expect(flatter?.reason).toContain("25 % der Zeit");
  });

  it("is gone without advice and once it is set", () => {
    expect(slopeAdviceText(null, 1.2)).toBeNull();
    expect(slopeAdviceText(undefined, 1.2)).toBeNull();
    expect(slopeAdviceText(advice, 1.4)).toBeNull();
  });
});

describe("states of the control in the curve", () => {
  const rows = [
    { s: "heating", lu: 0 },
    { s: "unavailable", lu: 20 },
    { s: "waiting", lu: 30 },
    { s: "waiting", lu: 40 },
  ];

  it("holds a state until the next one, unknown ones are gaps", () => {
    expect(stateSegments(rows, 10000, 60000, ["heating", "waiting"])).toEqual([
      { from: 10000, to: 20000, state: "heating" },
      { from: 30000, to: 60000, state: "waiting" },
    ]);
  });

  it("names the state at a time, as sent, as tried or neutrally", () => {
    const states = [{ from: 0, to: 100, state: "waiting" as const }];
    const at = (state: "active" | "observe" | null) =>
      stateAt({ states, modes: state ? [{ from: 0, to: 100, state }] : [] }, 50);
    expect(at("active")).toBe("Steuerung: wartet");
    expect(at("observe")).toBe("Steuerung: würde warten");
    expect(at(null)).toBe("Steuerung: Warten");
    expect(stateAt({ states, modes: [] }, 200)).toBeNull();
  });
});

describe("fault of the boiler", () => {
  const source = (error: number | null | undefined) =>
    ({
      mode: "observe",
      connected: true,
      control: null,
      values: { state_number: null, pressure: 1.4, error },
    }) as Parameters<typeof boilerAlerts>[0];

  it("is an alert; 0, unknown and an older backend are none", () => {
    expect(boilerAlerts(source(5))[0]).toMatchObject({
      level: "error",
      short: "Störung F.05",
    });
    for (const error of [0, null, undefined]) expect(boilerAlerts(source(error))).toEqual([]);
  });
});
