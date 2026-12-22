import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEBOUNCE_MS,
  HOLD_MS,
  ManualControl,
  nextTarget,
  targetLimits,
  targetStep,
  type ManualHost,
} from "../../src/manual";
import type { HassEntityAttributes } from "../../src/hass";
import type { ResolvedConfig } from "../../src/types";

const config: ResolvedConfig = {
  type: "custom:heizplan-card",
  title: "Heizplan",
  min_temp: 5,
  max_temp: 30,
  step: 0.5,
};
const RANGE = { min: 5, max: 30 };

describe("manual −/+: steps and limits", () => {
  it("uses the thermostat's own range, else the card's", () => {
    expect(targetLimits({ min_temp: 7, max_temp: 28 }, config)).toEqual({ min: 7, max: 28 });
    expect(targetLimits({ min_temp: "x" }, config)).toEqual({ min: 5, max: 30 });
  });

  it("uses the thermostat's target_temp_step, else the card's step", () => {
    expect(targetStep({ target_temp_step: 0.25 }, config)).toBe(0.25);
    expect(targetStep({ target_temp_step: 0 }, config)).toBe(0.5);
    expect(targetStep({}, config)).toBe(0.5);
  });

  it("snaps to the step grid and stays inside the range", () => {
    expect(nextTarget(20, 1, 0.5, RANGE)).toBe(20.5);
    expect(nextTarget(20.1, 1, 0.5, RANGE)).toBe(20.5);
    expect(nextTarget(20.1, -1, 0.5, RANGE)).toBe(19.5);
    expect(nextTarget(20, 1, 0.25, RANGE)).toBe(20.25);
    expect(nextTarget(20.25, 1, 0.25, RANGE)).toBe(20.5);
    expect(nextTarget(0.1 + 0.2, 1, 0.1, RANGE)).toBe(5); // no float noise, then the minimum
    expect(nextTarget(27.8, 1, 0.5, { min: 5, max: 28 })).toBe(28);
    expect(nextTarget(7.2, -1, 0.5, { min: 7, max: 28 })).toBe(7);
  });
});

interface Fake {
  host: ManualHost;
  attrs: HassEntityAttributes;
  sent: number[];
  /** resolves the open call (true = success) */
  settle(ok: boolean, newest?: boolean): Promise<void>;
}

function fakeHost(): Fake {
  const attrs: HassEntityAttributes = { temperature: 20 };
  const sent: number[] = [];
  const open: ((ok: boolean) => void)[] = [];
  const host: ManualHost = {
    hass: { states: { "climate.a": { attributes: attrs } } },
    config,
    api: {
      setPreset: () => Promise.resolve(),
      setTemperature: (_e, t) => {
        sent.push(t);
        return Promise.resolve();
      },
    },
    run: async (action) => {
      await action();
      return new Promise<boolean>((resolve) => open.push(resolve));
    },
    requestUpdate: () => undefined,
  };
  return {
    host,
    attrs,
    sent,
    settle: async (ok, newest = false) => {
      (newest ? open.pop() : open.shift())?.(ok);
      await vi.advanceTimersByTimeAsync(0);
    },
  };
}

describe("ManualControl", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends the final value once after the presses stop", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    m.step("climate.a", 1);
    m.step("climate.a", 1);
    expect(m.shown("climate.a")).toBe(21.5);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS - 1);
    expect(f.sent).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(f.sent).toEqual([21.5]);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS * 3);
    expect(f.sent).toEqual([21.5]);
  });

  it("keeps a sent value until the thermostat reports it", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    await f.settle(true);
    // the call returned, the state is still the old one: no jump back
    expect(m.shown("climate.a")).toBe(20.5);
    m.sync();
    expect(m.shown("climate.a")).toBe(20.5);
    f.attrs.temperature = 20.5;
    m.sync();
    f.attrs.temperature = 19; // later changes of the thermostat show again
    expect(m.shown("climate.a")).toBe(19);
  });

  it("gives up a held value after HOLD_MS", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", -1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    await f.settle(true);
    expect(m.shown("climate.a")).toBe(19.5);
    await vi.advanceTimersByTimeAsync(HOLD_MS);
    expect(m.shown("climate.a")).toBe(20);
  });

  it("a press while a call is in flight continues from the pending value", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS); // 20.5 in flight
    m.step("climate.a", 1);
    expect(m.shown("climate.a")).toBe(21);
    await f.settle(true); // the old call returns: the newer value stays
    expect(m.shown("climate.a")).toBe(21);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    expect(f.sent).toEqual([20.5, 21]);
  });

  it("a failed call shows the thermostat's value again", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    await f.settle(false);
    expect(m.shown("climate.a")).toBe(20);
  });

  it("each card has its own timers; flush sends what is waiting", async () => {
    const f = fakeHost();
    const a = new ManualControl(f.host);
    const b = new ManualControl(f.host);
    a.step("climate.a", 1);
    b.step("climate.a", -1);
    a.flush(); // card a leaves the page: its value goes out now
    expect(f.sent).toEqual([20.5]);
    expect(a.shown("climate.a")).toBe(20);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    expect(f.sent).toEqual([20.5, 19.5]);
  });
});

describe("ManualControl presets", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("shows the chosen preset at once and takes it back when the write fails", async () => {
    const f = fakeHost();
    f.attrs.preset_mode = "none";
    const m = new ManualControl(f.host);
    m.setPreset("climate.a", "eco");
    expect(m.shownPreset("climate.a")).toBe("eco");
    await vi.advanceTimersByTimeAsync(0);
    await f.settle(false);
    expect(m.shownPreset("climate.a")).toBe("none");
    m.setPreset("climate.a", "eco");
    await vi.advanceTimersByTimeAsync(0);
    await f.settle(true);
    expect(m.shownPreset("climate.a")).toBe("eco");
    await vi.advanceTimersByTimeAsync(HOLD_MS);
    expect(m.shownPreset("climate.a")).toBe("none");
  });
});

describe("ManualControl with writes still running", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("keeps the newest target while the older one has not arrived", async () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    m.step("climate.a", -1);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    // the second write returns first, the thermostat still shows the old 20
    await f.settle(true, true);
    m.sync();
    f.attrs.temperature = 20.5;
    expect(m.shown("climate.a")).toBe(20);
  });

  it("sends a debounced press at once and goes on showing it", () => {
    const f = fakeHost();
    const m = new ManualControl(f.host);
    m.step("climate.a", 1);
    m.sendWaiting();
    expect(f.sent).toEqual([20.5]);
    expect(m.shown("climate.a")).toBe(20.5);
  });
});
