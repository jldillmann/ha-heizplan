import { describe, expect, it } from "vitest";
import { ICON_PATHS } from "../../src/icon-paths";
import { SCHEMES } from "../../src/colors";
import { NO_HOLIDAYS } from "../../src/plan";
import {
  barWidth,
  describeDay,
  renderBar,
  renderTicks,
  uncovered,
  effectiveAbsences,
  type TimelineContext,
} from "../../src/timeline";
import type { Absence, RoomPlan } from "../../src/types";
import { flatten } from "./render";
import { useHaZone } from "./zone";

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
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, big: false }),
    );
    expect(html).toContain("00:00–06:00");
    expect(html).toContain("06:00–22:00");
    expect(html).toContain("22:00–24:00");
    expect(html).not.toContain("(jetzt)");
    expect(html).not.toContain('class="now"');
  });

  it("marks the active segment and the now line on today's bar", () => {
    const html = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: true, big: false }),
    );
    expect(html).toContain("06:00–22:00 · 21° (jetzt)");
    expect(html).toContain("left:50%");
  });

  it("writes no temperatures into thin bars when labels are off", () => {
    const withLabels = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: true, big: false }),
    );
    const without = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: true, big: false, labels: false }),
    );
    expect(withLabels).toContain('class="sl ');
    expect(without).not.toContain('class="sl ');
    expect(without).toContain("06:00–22:00 · 21° (jetzt)");
  });

  it("marks the taller bar of the week view", () => {
    const big = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, big: true }),
    );
    const small = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, big: false }),
    );
    expect(big).toContain("bar  big");
    expect(small).not.toContain("big");
    // the grid is drawn once over all rows, not per bar
    expect(big).not.toContain('class="gl');
  });

  it("overlays a planned absence and takes over the active mark", () => {
    const ctx = context({ absences: () => [ABSENCE] });
    const html = flatten(renderBar(ctx, ROOM, plan(), THURSDAY_NOON, { live: true, big: false }));
    expect(html).toContain("Urlaub · 16,0 °C");
    expect(html).not.toContain("(jetzt)");
  });

  it("ignores absences of rooms without a stored plan", () => {
    const ctx = context({ absences: () => null });
    const html = flatten(renderBar(ctx, ROOM, plan(), THURSDAY_NOON, { live: true, big: false }));
    expect(html).not.toContain("Urlaub");
  });

  it("works without a card", () => {
    // the context is a plain object: no hass, no element
    expect(() =>
      renderBar(context({ width: 320 }), ROOM, plan(), THURSDAY_NOON, { live: true, big: false }),
    ).not.toThrow();
  });
});

describe("renderTicks", () => {
  it("shows every third hour and hides the odd ones on phones", () => {
    const html = flatten(renderTicks());
    for (const hour of ["0", "3", "6", "12", "21", "24"]) expect(html).toContain(`>${hour}<`);
    expect(html.match(/class="minor"/g)).toHaveLength(4);
  });
});

describe("labels", () => {
  const labels = (html: string): string[] =>
    [...html.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1] ?? "");

  it("writes whole degrees without decimal and presets as symbol plus temperature", () => {
    const html = flatten(
      renderBar(context(), ROOM, plan(), THURSDAY_NOON, { live: false, big: true }),
    );
    expect(labels(html)).toEqual(["18°", "21°", "18°"]);
    expect(html).toContain(ICON_PATHS.leaf); // the symbol of the preset (inline svg fallback)
    expect(html).not.toContain("seg pre");
  });
});

describe("labels under a planned absence", () => {
  const absence = (start: string, end: string): Absence => ({ ...ABSENCE, start, end });
  const plain = (ctx: TimelineContext): string =>
    flatten(renderBar(ctx, ROOM, plan(), THURSDAY_NOON, { live: false, big: true }));

  it("shows the labels of the plan without an absence", () => {
    expect(plain(context())).toContain("<b>21°</b>");
  });

  it("drops labels of covered segments and keeps one label for the overlay", () => {
    const html = plain(
      context({ absences: () => [absence("2026-12-10T00:00", "2026-12-11T00:00")] }),
    );
    expect(html).not.toContain("<b>21°</b>");
    expect(html).not.toContain("<b>18°</b>");
    expect(html.match(/<b>/g)).toHaveLength(1);
    expect(html).toContain("<b>16°</b>");
  });

  it("labels a partly covered segment only in its visible part", () => {
    // 06:00-14:00 is covered: the label of the 06:00-22:00 segment moves to 14:00-22:00
    const html = plain(
      context({ absences: () => [absence("2026-12-10T06:00", "2026-12-10T14:00")] }),
    );
    expect(html).toContain("sl part");
    expect(html).toContain("left:50%;width:50%");
    expect(html.match(/<b>21°<\/b>/g)).toHaveLength(1);
  });

  it("computes the uncovered spans", () => {
    expect(uncovered(0, 100, [])).toEqual([{ from: 0, to: 100 }]);
    expect(uncovered(0, 100, [{ from: 20, to: 40 }])).toEqual([
      { from: 0, to: 20 },
      { from: 40, to: 100 },
    ]);
    expect(uncovered(0, 100, [{ from: 0, to: 100 }])).toEqual([]);
    expect(
      uncovered(10, 50, [
        { from: 0, to: 20 },
        { from: 30, to: 60 },
      ]),
    ).toEqual([{ from: 20, to: 30 }]);
  });
});

describe("describeDay", () => {
  it("reads the timeline as a sentence", () => {
    const text = describeDay(context(), ROOM, plan(), THURSDAY_NOON, "Heute");
    expect(text).toBe("Heute: bis 06:00 Eco 18 Grad, bis 22:00 21 Grad, ab 22:00 Eco 18 Grad.");
  });

  it("names a planned absence", () => {
    const text = describeDay(
      context({ absences: () => [ABSENCE] }),
      ROOM,
      plan(),
      THURSDAY_NOON,
      "Donnerstag",
    );
    expect(text).toContain("geplante Abwesenheit Urlaub von 08:00 bis 20:00, 16 Grad");
  });
});

describe("absences under a boost or manual change", () => {
  // the end of a boost is an instant (ISO with offset), read in the Home Assistant zone
  useHaZone();
  const LONG: Absence = {
    ...ABSENCE,
    start: "2026-12-10T08:00",
    end: "2026-12-12T18:00",
  };
  const withOverride = (until: string | null): TimelineContext =>
    context({ absences: () => [LONG], override: () => ({ until }) });
  const parts = (ctx: TimelineContext, date: Date) =>
    effectiveAbsences(ctx, ROOM, date).map((a) => a.part);

  it("keeps the whole absence without an override", () => {
    expect(parts(context({ absences: () => [LONG] }), THURSDAY_NOON)).toEqual([
      { from: 480, to: 1440 },
    ]);
  });

  it("cuts out the time from now until the end of a boost", () => {
    // now 12:00, boost until 13:00: 08:00-12:00 stays (past), 13:00 on stays
    expect(parts(withOverride("2026-12-10T13:00:00+01:00"), THURSDAY_NOON)).toEqual([
      { from: 480, to: 720 },
      { from: 780, to: 1440 },
    ]);
  });

  it("cuts out all of the future for a manual change without end", () => {
    expect(parts(withOverride(null), THURSDAY_NOON)).toEqual([{ from: 480, to: 720 }]);
    expect(parts(withOverride(null), new Date(2026, 11, 11, 12, 0))).toEqual([]);
  });

  it("draws no active overlay and keeps the active mark of the plan while overridden", () => {
    const html = flatten(
      renderBar(withOverride(null), ROOM, plan(), THURSDAY_NOON, { live: true, big: false }),
    );
    expect(html).toContain("(jetzt)");
  });
});
