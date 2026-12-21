import { describe, expect, it, vi } from "vitest";

import {
  RECHECK_FOR_MS,
  RECHECK_MS,
  defineMissing,
  registerElements,
  warnOtherVersion,
} from "../../src/register";

class FakeRegistry {
  readonly map = new Map<string, unknown>();
  get(tag: string): unknown {
    return this.map.get(tag);
  }
  define(tag: string, ctor: unknown): void {
    if ([...this.map.values()].includes(ctor)) throw new Error("constructor already used");
    this.map.set(tag, ctor);
  }
}

class Base {
  readonly kind = "element";
}

describe("registerElements", () => {
  it("defines at once and again when the registry is swapped", () => {
    vi.useFakeTimers();
    let registry = new FakeRegistry();
    const stop = registerElements(
      [["ll-strategy-dashboard-heizplan", Base as unknown as CustomElementConstructor]],
      () => registry as unknown as CustomElementRegistry,
    );
    expect(registry.get("ll-strategy-dashboard-heizplan")).toBe(Base);
    registry = new FakeRegistry(); // Home Assistant installs its scoped registry
    vi.advanceTimersByTime(RECHECK_MS);
    expect(registry.get("ll-strategy-dashboard-heizplan")).toBeDefined();
    stop();
    vi.useRealTimers();
  });

  it("stops checking after a while", () => {
    vi.useFakeTimers();
    const registry = { get: vi.fn(() => Base), define: vi.fn() };
    registerElements(
      [["x-a", Base as unknown as CustomElementConstructor]],
      () => registry as unknown as CustomElementRegistry,
    );
    vi.advanceTimersByTime(RECHECK_FOR_MS + 10 * RECHECK_MS);
    const calls = registry.get.mock.calls.length;
    vi.advanceTimersByTime(10 * RECHECK_MS);
    expect(registry.get.mock.calls.length).toBe(calls);
    vi.useRealTimers();
  });

  it("uses a subclass when the constructor is already taken", () => {
    const registry = new FakeRegistry();
    registry.define("x-old", Base);
    expect(
      defineMissing(registry as unknown as CustomElementRegistry, [
        ["x-new", Base as unknown as CustomElementConstructor],
      ]),
    ).toBe(1);
    expect(registry.get("x-new")).not.toBe(Base);
  });
});

describe("warnOtherVersion", () => {
  it("warns once about a bundle of another version", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const page = { __heizplanVersion: "1.2.1" };
    warnOtherVersion(page, "1.2.1");
    expect(warn).not.toHaveBeenCalled();
    warnOtherVersion(page, "1.2.2");
    warnOtherVersion(page, "1.2.2");
    expect(warn).toHaveBeenCalledTimes(1);
    warnOtherVersion({}, "1.2.2"); // a bundle older than the check
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
