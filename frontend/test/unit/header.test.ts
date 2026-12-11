import { afterEach, describe, expect, it } from "vitest";
import { awayText } from "../../src/header";
import { setTimeZone } from "../../src/time";
import type { CardState } from "../../src/types";

afterEach(() => {
  setTimeZone(null);
});

describe("away text", () => {
  it("names who set away and since when", () => {
    setTimeZone("Europe/Berlin");
    const now = new Date(2026, 11, 10, 12);
    const state = { away_source: "presence", away_since: "2026-12-10T07:15:00Z" } as CardState;
    expect(awayText(state, now)).toBe("Niemand zu Hause (automatisch erkannt, seit 08:15)");
    expect(awayText({ ...state, away_source: null, away_since: null }, now)).toBe(
      "Niemand zu Hause",
    );
  });
});
