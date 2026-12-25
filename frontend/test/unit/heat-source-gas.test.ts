import { describe, expect, it } from "vitest";
import {
  doubtText,
  meterText,
  gasNote,
  gasTiles,
  parseEnergy,
  parseReading,
  readingTime,
  timeError,
} from "../../src/heat-source-gas";
import { parseStamp } from "../../src/time";
import type { HeatSourceGas } from "../../src/types";
import { useHaZone } from "./zone";

const gas = (changes: Partial<HeatSourceGas> = {}): HeatSourceGas => ({
  available: true,
  accuracy: 6,
  today: 2,
  yesterday: 5.96,
  week: 38.55,
  week_days: 7,
  meter: 1100,
  expected: 1100,
  energy: 10,
  readings: [{ at: "2026-12-01T07:00:00+00:00", value: 1000 }],
  ...changes,
});

describe("the meter reading as typed", () => {
  it.each([
    ["1234,567", 1234.567],
    ["1234.567", 1234.567],
    ["1.234,567", 1234.567],
    ["1,234.567", 1234.567],
    ["12.345,6", 12345.6],
    [" 01234,567 ", 1234.567],
    ["1,234", 1.234],
    ["0.500", 0.5],
    ["1.23", 1.23],
    ["987", 987],
  ])("%s", (text, value) => {
    expect(parseReading(text)).toEqual({ value });
  });

  it.each(["1.234", "12.345", "012.345"])("refuses the ambiguous %s", (text) => {
    const parsed = parseReading(text);
    expect("error" in parsed && parsed.error).toContain("nicht eindeutig");
  });

  it.each(["", "abc", "-5", "1.234.567", "1,2,3", "12 34", "1.23,4", "1e3", "99999999"])(
    "refuses %j",
    (text) => {
      expect(parseReading(text)).toHaveProperty("error");
    },
  );
});

describe("energy content and time", () => {
  useHaZone();

  it("accepts 7 to 13 with comma or dot", () => {
    expect(parseEnergy("10,35")).toEqual({ value: 10.35 });
    expect(parseEnergy("11.2")).toEqual({ value: 11.2 });
    for (const bad of ["6,9", "13,1", "", "10,0,1"])
      expect(parseEnergy(bad)).toHaveProperty("error");
  });

  it("allows the last 14 days", () => {
    const now = parseStamp("2026-12-15T10:00");
    expect(timeError("2026-12-15T09:00", now)).toBeNull();
    expect(timeError("2026-12-01T10:00", now)).toBeNull();
    expect(timeError("2026-12-01T09:59", now)).toContain("14 Tage");
    expect(timeError("2026-12-15T10:01", now)).toContain("Zukunft");
    expect(timeError("", now)).toContain("vollständig");
  });

  it("shows readings in the Home Assistant zone", () => {
    expect(readingTime("2026-07-01T06:05:00+00:00")).toBe("01.07.2026, 08:05");
  });
});

describe("texts of the section", () => {
  it("shows m³ and kWh per period", () => {
    expect(gasTiles(gas())).toEqual([
      ["Heute", "2,0 m³", "20 kWh"],
      ["Gestern", "6,0 m³", "60 kWh"],
      ["Letzte 7 Tage", "38,6 m³", "386 kWh"],
    ]);
  });

  it("names the recorded days", () => {
    expect(gasTiles(gas({ week_days: 3 }))[2]?.[0]).toBe("3 erfasste Tage");
    expect(gasTiles(gas({ week_days: 1 }))).toHaveLength(2);
    expect(gasTiles(gas({ week_days: 0, week: 0 }))).toHaveLength(2);
    expect(gasTiles(gas({ today: null, yesterday: null, week: null }))).toEqual([]);
  });

  it("explains what is missing", () => {
    expect(gasNote(gas())).toBeNull();
    expect(gasNote(gas({ meter: null, readings: [] }))).toContain("in ein paar Tagen");
    expect(gasNote(gas({ meter: null }))).toContain("mindestens 1 m³ mehr");
    expect(gasNote(gas({ available: false }))).toContain("gerade nicht gelesen");
  });

  it("asks before a reading far from the estimate", () => {
    // 100 m³ since the last reading: more than 20 m³ off is doubted
    expect(doubtText(gas(), 1119)).toBeNull();
    expect(doubtText(gas(), 1121)).toBe(
      "Erwartet waren etwa 1.100,0 m³. Trotzdem 1.121 m³ eintragen?",
    );
    expect(doubtText(gas(), 1079)).toContain("Erwartet");
    // little gas since then: 1 m³ is the least that counts
    expect(doubtText(gas({ meter: 1001, expected: 1001 }), 1001.9)).toBeNull();
    expect(doubtText(gas({ meter: 1001, expected: 1001 }), 1002.5)).toContain("Erwartet");
    // refused by the integration, or nothing to compare with
    expect(doubtText(gas(), 999)).toBeNull();
    expect(doubtText(gas({ meter: null, expected: null }), 5000)).toBeNull();
    // before the calibration the estimate is rough
    const rough = gas({ meter: null, expected: 1004 });
    expect(doubtText(rough, 1010)).toBeNull();
    expect(doubtText(rough, 1040)).toContain("Erwartet waren etwa 1.004 m³");
    expect(doubtText(rough, 1001)).toContain("Erwartet");
  });

  it("shows the meter as precisely as the estimate is", () => {
    expect(meterText(gas({ accuracy: 6 }))).toBe("1.100");
    expect(meterText(gas({ meter: 1002, accuracy: 6 }))).toBe("1.002,0");
    expect(meterText(gas({ meter: 1002, accuracy: 1 }))).toBe("1.002,00");
  });
});
