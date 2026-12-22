import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactiveControllerHost } from "lit";
import type { HomeAssistant } from "../../src/hass";
import { HISTORY_REFRESH_MS, HistoryLoader } from "../../src/history-loader";

const HOUR = 3600000;

describe("HistoryLoader", () => {
  const callWS = vi.fn();
  const requestUpdate = vi.fn();
  const hass = { callWS } as unknown as HomeAssistant;
  let loader: HistoryLoader;
  const ensure = (hours = 4, trigger = "off"): void => {
    loader.ensure(hass, ["sensor.a"], hours * HOUR, trigger);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    callWS.mockReset().mockResolvedValue({ "sensor.a": [] });
    requestUpdate.mockReset();
    loader = new HistoryLoader({ requestUpdate } as unknown as ReactiveControllerHost);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("asks again after a while, for another window and when the trigger changes", async () => {
    ensure();
    ensure();
    expect(callWS).toHaveBeenCalledTimes(1);
    ensure(4, "on");
    ensure(12, "on");
    expect(callWS).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(HISTORY_REFRESH_MS);
    ensure(12, "on");
    expect(callWS).toHaveBeenCalledTimes(4);
  });

  it("backs off after an error, except for another window", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    callWS.mockRejectedValue(new Error("no recorder"));
    ensure();
    await vi.advanceTimersByTimeAsync(0);
    expect(loader.data).toEqual({ rows: null });
    ensure(4, "on");
    expect(callWS).toHaveBeenCalledTimes(1);
    ensure(12, "on");
    expect(callWS).toHaveBeenCalledTimes(2);
  });

  it("ignores the answer of an older request", async () => {
    let answerOld: (value: unknown) => void = () => undefined;
    callWS.mockReturnValueOnce(new Promise((resolve) => (answerOld = resolve)));
    ensure(4);
    ensure(12);
    await vi.advanceTimersByTimeAsync(0);
    answerOld({ "sensor.a": [{ s: "old" }] });
    await vi.advanceTimersByTimeAsync(0);
    expect(loader.data).toEqual({ rows: { "sensor.a": [] } });
    expect(requestUpdate).toHaveBeenCalledTimes(1);
  });
});
