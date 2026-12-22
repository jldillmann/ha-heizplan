import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEBOUNCE_MS, HOLD_MS } from "../../src/manual";
import { PendingSettings, type PendingHost } from "../../src/pending-settings";
import type { Settings } from "../../src/types";

const settings = { boost_minutes: 30, persons: [], holidays: true } as unknown as Settings;

function setup(ok = true) {
  const sent: Partial<Settings>[] = [];
  const host: PendingHost = {
    data: { settings },
    api: {
      setSettings: (values) => {
        sent.push(values);
        return Promise.resolve();
      },
    },
    run: async (action) => {
      await action();
      return ok;
    },
    requestUpdate: vi.fn(),
  };
  const pending = new PendingSettings(host);
  return { sent, host, pending, shown: () => pending.apply(host.data?.settings ?? settings) };
}

describe("PendingSettings", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("shows presses at once and writes them together when they stop", async () => {
    const { sent, pending, shown } = setup();
    pending.set({ boost_minutes: 35 }, true);
    pending.set({ boost_minutes: shown().boost_minutes + 5 }, true);
    expect(shown().boost_minutes).toBe(40);
    expect(sent).toEqual([]);
    await vi.advanceTimersByTimeAsync(DEBOUNCE_MS);
    expect(sent).toEqual([{ boost_minutes: 40 }]);
  });

  it("drops the value of a failed write", async () => {
    const { pending, shown } = setup(false);
    pending.set({ holidays: false });
    expect(shown().holidays).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(shown().holidays).toBe(true);
  });

  it("keeps a sent value until the integration reports it, at most for a while", async () => {
    const { host, pending, shown } = setup();
    pending.set({ persons: ["person.a"] });
    await vi.advanceTimersByTimeAsync(0);
    expect(shown().persons).toEqual(["person.a"]);
    host.data = { settings: { ...settings, persons: ["person.a"] } };
    pending.sync();
    host.data = { settings };
    expect(shown().persons).toEqual([]);
    pending.set({ boost_minutes: 45 });
    await vi.advanceTimersByTimeAsync(HOLD_MS);
    expect(shown().boost_minutes).toBe(30);
  });

  it("writes what is waiting when the card leaves", () => {
    const { sent, pending } = setup();
    pending.set({ boost_minutes: 35 }, true);
    pending.flush();
    expect(sent).toEqual([{ boost_minutes: 35 }]);
  });

  it("keeps the newest value while an older write still runs", async () => {
    const { host, pending, shown } = setup();
    const done: (() => void)[] = [];
    host.run = () =>
      new Promise<boolean>((resolve) =>
        done.push(() => {
          resolve(true);
        }),
      );
    pending.set({ boost_minutes: 60 });
    pending.set({ boost_minutes: 30 });
    pending.sync(); // still 30: the 60 has not arrived yet
    host.data = { settings: { ...settings, boost_minutes: 60 } };
    expect(shown().boost_minutes).toBe(30);
    done.shift()?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown().boost_minutes).toBe(30);
    host.data = { settings };
    done.shift()?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown().boost_minutes).toBe(30);
  });
});
