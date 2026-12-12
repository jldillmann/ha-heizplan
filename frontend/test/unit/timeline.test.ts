import { describe, expect, it } from "vitest";
import { SCHEMES } from "../../src/colors";
import { NO_HOLIDAYS } from "../../src/plan";
import { barWidth, renderBar, renderRuler, type TimelineContext } from "../../src/timeline";
import type { Absence, RoomPlan } from "../../src/types";
import { flatten } from "./render";

const ROOM = "climate.wohnzimmer";
const THURSDAY_NOON = new Date(2026, 11, 10, 12, 0);
const SCHEME = SCHEMES.nord;
if (!SCHEME) throw new Error("scheme missing");

function context(overrides: Partial<TimelineContext> = {}): TimelineContext {
  return {
    now: THURSDAY_NOON,
    scheme: SCHEME as TimelineContext["scheme"],
    width: 800,
    holidays: NO_HOLIDAYS,
    presetTemps: () => ({ eco: 18 }),
    absences: () => [],
    ...overrides,
  };
}

function plan(): RoomPlan {
  const slots = [
    { t: "06:00", temp: 21 },
    { t: "22:00", preset: "eco" },
  ];
  return { enabled: true, days: Array.from({ length: 7 }, () => slots), exceptions: {} };
}

const ABSENCE: Absence = {
  id: "a1",
  name: "Urlaub",
  start: "2026-12-10T08:00",
  end: "2026-12-10T20:00",
  temp: 16,
  temps: {},
};

describe("bar width", () => {
  it("leaves room for the day label and stays above a minimum", () => {
    expect(barWidth(800)).toBe(690);
    expect(barWidth(400)).toBe(324);
    expect(barWidth(100)).toBe(200);
  });
});

describe("renderBar", () => {
  it("draws the carried-over night and the slots of the day", () => {
    const html = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, grid: false }),
    );
    expect(html).toContain("00:00–06:00");
    expect(html).toContain("06:00–22:00");
    expect(html).toContain("22:00–24:00");
    expect(html).not.toContain("(jetzt)");
    expect(html).not.toContain('class="now"');
  });

  it("marks the active segment and the now line on today's bar", () => {
    const html = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: true, grid: false }),
    );
    expect(html).toContain("06:00–22:00 · 21,0° (jetzt)");
    expect(html).toContain("left:50%");
  });

  it("draws the grid only on the big bar", () => {
    const big = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, grid: true }),
    );
    const small = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, grid: false }),
    );
    expect(big.match(/class="gl /g)).toHaveLength(7);
    expect(small).not.toContain('class="gl');
  });

  it("overlays a planned absence and takes over the active mark", () => {
    const ctx = context({ absences: () => [ABSENCE] });
    const html = flatten(renderBar(ctx, ROOM, plan(), THURSDAY_NOON, { live: true, grid: false }));
    expect(html).toContain("🧳 Urlaub · 16,0 °C");
    expect(html).not.toContain("(jetzt)");
  });

  it("ignores absences of rooms without a stored plan", () => {
    const ctx = context({ absences: () => null });
    const html = flatten(renderBar(ctx, ROOM, plan(), THURSDAY_NOON, { live: true, grid: false }));
    expect(html).not.toContain("🧳");
  });

  it("works without a card", () => {
    // the context is a plain object: no hass, no element
    expect(() =>
      renderBar(context({ width: 320 }), ROOM, plan(), THURSDAY_NOON, { live: true, grid: false }),
    ).not.toThrow();
  });
});

describe("renderRuler", () => {
  it("shows every third hour and hides the odd ones on phones", () => {
    const html = flatten(renderRuler(true));
    expect(html).toContain("ruler top");
    for (const hour of ["00", "03", "06", "12", "21", "24"]) expect(html).toContain(`>${hour}<`);
    expect(html.match(/class="minor"/g)).toHaveLength(4);
    expect(flatten(renderRuler(false))).not.toContain("ruler top");
  });
});
