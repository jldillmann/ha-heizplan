import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  statusContext,
  statusName,
  describeStatus,
  targetSlot,
  untilLabel,
} from "../../src/status";
import { setTimeZone } from "../../src/time";
import type { CardState, Decision } from "../../src/types";
import type { HassEntity } from "../../src/hass";

const NOW = new Date(2026, 11, 10, 12, 0); // Thursday, wall clock in Berlin

function decision(overrides: Partial<Decision>): Decision {
  return {
    reason: "schedule",
    target: 21,
    actions: [],
    timestamp: "2026-12-10T11:00:00+01:00",
    since: "2026-12-10T06:00:00+01:00",
    status: "plan",
    until: null,
    next_at: null,
    next_target: null,
    can_boost: true,
    ...overrides,
  };
}

const ctx = { hasPlan: true, now: NOW, presetTemps: { eco: 18 } };

beforeEach(() => {
  setTimeZone("Europe/Berlin");
});
afterEach(() => {
  setTimeZone(null);
});

describe("a room without a plan", () => {
  it("is the inactive template, or unreachable when the thermostat is unavailable", () => {
    const noPlan = { hasPlan: false, now: NOW, presetTemps: {} };
    expect(describeStatus(undefined, noPlan).badge?.text).toBe("Vorlage – nicht aktiv");
    const down = { ...noPlan, unavailableSince: "2026-12-10T10:00:00+01:00" };
    expect(describeStatus(undefined, down).badge).toMatchObject({ kind: "offline" });
    expect(describeStatus(decision({ status: "no_plan" }), down).badge?.text).toContain(
      "offline seit",
    );
    // a room with a plan is judged by the integration alone
    expect(describeStatus(decision({ status: "plan" }), down).badge).toBeUndefined();
  });
});

describe("targets as slots", () => {
  it("maps temperature, preset and nothing", () => {
    expect(targetSlot(21)).toEqual({ t: "00:00", temp: 21 });
    expect(targetSlot("eco")).toEqual({ t: "00:00", preset: "eco" });
    expect(targetSlot(null)).toBeNull();
  });
});

describe("until label", () => {
  it("names the day only when it is not today", () => {
    expect(untilLabel("2026-12-10T14:30:00+01:00", NOW)).toBe("bis 14:30");
    expect(untilLabel("2026-12-11T08:00:00+01:00", NOW)).toBe("bis Fr 08:00");
  });
});

describe("status of a room", () => {
  it("has no plan without a decision and without a stored plan", () => {
    expect(describeStatus(undefined, { ...ctx, hasPlan: false }).badge).toEqual({
      kind: "muted",
      text: "Vorlage – nicht aktiv",
    });
    expect(describeStatus(undefined, ctx)).toEqual({});
  });

  it("shows paused and unreachable rooms", () => {
    expect(describeStatus(decision({ status: "paused" }), ctx).badge?.text).toBe("pausiert");
    const offline = describeStatus(decision({ status: "offline" }), {
      ...ctx,
      offlineSince: "2026-12-10T08:15:00+01:00",
    });
    expect(offline.badge).toMatchObject({
      kind: "offline",
      icon: "alert",
      text: "offline seit 08:15",
    });
    expect(offline.badge?.hint).toContain("Batterie");
    expect(describeStatus(decision({ status: "offline" }), ctx).badge?.text).toBe(
      "offline seit 11:00",
    );
  });

  it("offers to end a boost or a manual change", () => {
    const boost = describeStatus(
      decision({ status: "boost", until: "2026-12-10T12:30:00+01:00" }),
      ctx,
    );
    expect(boost.badge).toEqual({ kind: "boost", icon: "rocket-launch", text: "Boost bis 12:30" });
    expect(boost.reset).toBe("Boost beenden");
    const manual = describeStatus(decision({ status: "manual", until: null }), ctx);
    expect(manual.badge).toEqual({
      kind: "hand",
      icon: "hand-back-right",
      text: "Manuell, ohne Ende",
    });
    expect(manual.reset).toBe("Manuell beenden");
    const until = describeStatus(
      decision({ status: "manual", until: "2026-12-10T14:00:00+01:00" }),
      ctx,
    );
    expect(until.badge?.text).toBe("Manuell bis 14:00");
  });

  it("shows a planned absence with its temperature", () => {
    const view = describeStatus(
      decision({ status: "absence", target: 16, until: "2026-12-12T18:00:00+01:00" }),
      ctx,
    );
    expect(view.badge).toEqual({
      kind: "away",
      icon: "bag-suitcase",
      text: "bis Sa 18:00",
    });
    expect(view.current).toEqual({ slot: { t: "00:00", temp: 16 }, label: "16°" });
    expect(describeStatus(decision({ status: "away" }), ctx).badge?.text).toBe("Abwesend");
  });

  it("shows the plan with what comes next", () => {
    const today = describeStatus(
      decision({ next_at: "2026-12-10T22:00:00+01:00", next_target: 17 }),
      ctx,
    );
    expect(today.current).toEqual({ slot: { t: "00:00", temp: 21 }, label: "21°" });
    expect(today.next).toBe("ab 22:00 17°");
    const later = describeStatus(
      decision({ target: "eco", next_at: "2026-12-12T06:00:00+01:00", next_target: "eco" }),
      ctx,
    );
    expect(later.current?.label).toBe("Eco 18°");
    expect(later.next).toBe("Sa 06:00 Eco 18°");
    expect(describeStatus(decision({ target: null }), ctx).current?.label).toBe("–");
  });
});

describe("statusName", () => {
  it("names the status for the tile feature", () => {
    expect(statusName("plan")).toBe("Plan");
    expect(statusName("manual")).toBe("Manuell");
    expect(statusName("something_new")).toBe("something_new");
  });
});

describe("statusContext", () => {
  const data = {
    rooms: { "climate.bad": {} },
    absences: [],
    thermostats_offline: { "climate.bad": "2026-12-10T08:15:00+01:00" },
  } as unknown as CardState;
  const thermostat = (state: string): HassEntity => ({
    entity_id: "climate.bad",
    state,
    attributes: {},
    last_changed: "2026-12-10T09:00:00+01:00",
    last_updated: "2026-12-10T09:00:00+01:00",
  });

  it("takes plan, offline and unavailable state for card and tile alike", () => {
    const ok = statusContext(data, thermostat("heat"), "climate.bad", NOW, { eco: 18 });
    expect(ok).toEqual({
      hasPlan: true,
      offlineSince: "2026-12-10T08:15:00+01:00",
      unavailableSince: undefined,
      now: NOW,
      presetTemps: { eco: 18 },
    });
    const gone = statusContext(data, thermostat("unavailable"), "climate.bad", NOW, {});
    expect(gone.unavailableSince).toBe("2026-12-10T09:00:00+01:00");
    expect(statusContext(data, thermostat("heat"), "climate.keller", NOW, {}).hasPlan).toBe(false);
  });
});

describe("a running absence behind a boost or manual change", () => {
  const absenceCtx = { hasPlan: true, now: NOW, presetTemps: {}, absenceEnd: "2026-12-14T18:00" };

  it("says when the absence applies again", () => {
    const boost = describeStatus(
      decision({ status: "boost", until: "2026-12-10T12:30:00+01:00" }),
      absenceCtx,
    );
    expect(boost.note).toBe("danach geplante Abwesenheit bis Mo 18:00");
    const manual = describeStatus(
      decision({ status: "manual", until: "2026-12-10T14:00:00+01:00" }),
      absenceCtx,
    );
    expect(manual.note).toBe("danach geplante Abwesenheit bis Mo 18:00");
  });

  it("warns that an unlimited manual change keeps the absence waiting", () => {
    const manual = describeStatus(decision({ status: "manual", until: null }), absenceCtx);
    expect(manual.note).toBe("Geplante Abwesenheit gilt erst nach „Manuell beenden“");
  });

  it("has no note without a running absence", () => {
    expect(describeStatus(decision({ status: "manual", until: null }), ctx).note).toBeUndefined();
  });
});
