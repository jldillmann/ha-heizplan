import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dLabel,
  everyMinute,
  dateForWeekday,
  fmtDur,
  fromMin,
  hhmmOf,
  isoDate,
  localStamp,
  parseStamp,
  setTimeZone,
  sinceLabel,
  stampLabel,
  toHA,
  toMin,
  weekday,
} from "../../src/time";

afterEach(() => {
  setTimeZone(null);
});

describe("toHA", () => {
  it("converts an instant into the wall clock of the HA time zone", () => {
    const wall = toHA("2026-12-10T04:30:00Z", "Europe/Berlin");
    expect([wall.getHours(), wall.getMinutes(), wall.getDate()]).toEqual([5, 30, 10]);
  });

  it("follows daylight saving time", () => {
    expect(toHA("2027-03-28T00:59:00Z", "Europe/Berlin").getHours()).toBe(1);
    expect(toHA("2027-03-28T01:00:00Z", "Europe/Berlin").getHours()).toBe(3);
    expect(toHA("2027-10-31T00:30:00Z", "Europe/Berlin").getHours()).toBe(2);
    expect(toHA("2027-10-31T01:30:00Z", "Europe/Berlin").getHours()).toBe(2);
  });

  it("uses the zone set from hass and another zone than the browser", () => {
    setTimeZone("America/New_York");
    expect(toHA("2026-12-10T04:30:00Z").getDate()).toBe(9);
    expect(hhmmOf("2026-12-10T04:30:00Z")).toBe("23:30");
  });

  it("returns the instant unchanged without zone or for invalid dates", () => {
    const d = new Date(2026, 0, 1, 12);
    expect(toHA(d, null).getTime()).toBe(d.getTime());
    expect(Number.isNaN(toHA("kaputt", "Europe/Berlin").getTime())).toBe(true);
  });
});

describe("24 h formatting", () => {
  it("converts minutes", () => {
    expect(toMin("06:30")).toBe(390);
    expect(toMin("xx")).toBe(0);
    expect(fromMin(390)).toBe("06:30");
    expect(fromMin(2000)).toBe("23:59");
    expect(fromMin(-5)).toBe("00:00");
  });

  it("labels dates in German", () => {
    const today = new Date(2026, 11, 10); // Thursday
    expect(weekday(today)).toBe(3);
    expect(dLabel(today, today)).toBe("heute, 10.12.");
    expect(dLabel(new Date(2026, 11, 11), today)).toBe("morgen, 11.12.");
    expect(dLabel(new Date(2026, 11, 14), today)).toBe("Mo, 14.12.");
    expect(isoDate(dateForWeekday(0, today))).toBe("2026-12-14");
    expect(isoDate(dateForWeekday(3, today))).toBe("2026-12-10");
  });

  it("handles local stamps of absences", () => {
    const d = parseStamp("2027-02-01T08:05");
    expect(localStamp(d)).toBe("2027-02-01T08:05");
    expect(stampLabel("2027-02-01T08:05")).toBe("Mo 01.02. 08:05");
  });

  it("labels times since", () => {
    setTimeZone("Europe/Berlin");
    const today = new Date(2026, 11, 10, 12);
    expect(sinceLabel("2026-12-10T07:15:00Z", today)).toBe("08:15");
    expect(sinceLabel("2026-12-09T07:15:00Z", today)).toBe("Mi 09.12. 08:15");
    expect(sinceLabel("kaputt", today)).toBe("");
  });

  it("formats durations", () => {
    expect(fmtDur(0)).toBe("0:00 h");
    expect(fmtDur(95 * 60000)).toBe("1:35 h");
  });
});

describe("everyMinute", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("fires on the full minute, then every minute, until stopped", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T10:30:20Z"));
    const calls: string[] = [];
    const stop = everyMinute(() => calls.push(new Date().toISOString().slice(11, 19)));
    vi.advanceTimersByTime(39_000);
    expect(calls).toEqual([]);
    vi.advanceTimersByTime(1_000);
    expect(calls).toEqual(["10:31:00"]);
    vi.advanceTimersByTime(120_000);
    expect(calls).toEqual(["10:31:00", "10:32:00", "10:33:00"]);
    stop();
    vi.advanceTimersByTime(120_000);
    expect(calls).toHaveLength(3);
  });
});
