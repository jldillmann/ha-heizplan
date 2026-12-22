import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactiveControllerHost } from "lit";
import type { HomeAssistant } from "../../src/hass";
import { HISTORY_OVERLAP_MS, HISTORY_REFRESH_MS, HistoryLoader } from "../../src/history-loader";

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
    expect(loader.data?.rows).toBeNull();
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
    expect(loader.data).toMatchObject({ windowMs: 12 * HOUR, rows: { "sensor.a": [] } });
    expect(requestUpdate).toHaveBeenCalledTimes(1);
  });

  it("continues the answer it has and drops what has left the window", async () => {
    vi.setSystemTime(10 * HOUR);
    const row = (hours: number, s: string): object => ({ s, lu: (hours * HOUR) / 1000 });
    callWS.mockResolvedValueOnce({ "sensor.a": [row(6, "1"), row(7, "2"), row(9.999, "3")] });
    ensure();
    await vi.advanceTimersByTimeAsync(0);

    vi.setSystemTime(11.5 * HOUR);
    const start = 10 * HOUR - HISTORY_OVERLAP_MS;
    callWS.mockResolvedValueOnce({
      "sensor.a": [{ s: "2", lu: start / 1000 }, row(9.999, "3"), row(11, "4")],
    });
    ensure();
    await vi.advanceTimersByTimeAsync(0);
    expect(callWS.mock.lastCall?.[0]).toMatchObject({ start_time: new Date(start).toISOString() });
    // 7.5 h is the start of the window: "2" was held then
    expect(loader.data?.rows?.["sensor.a"]?.map((r) => r.s)).toEqual(["2", "3", "4"]);
  });

  it("keeps the rows when a continuation fails; another window is asked in whole", async () => {
    vi.setSystemTime(100 * HOUR);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    callWS.mockResolvedValueOnce({ "sensor.a": [{ s: "1", lu: 1 }] });
    ensure();
    await vi.advanceTimersByTimeAsync(0);
    callWS.mockRejectedValueOnce(new Error("gone"));
    ensure(4, "on");
    await vi.advanceTimersByTimeAsync(0);
    expect(loader.data?.rows?.["sensor.a"]).toHaveLength(1);
    ensure(12, "on");
    expect(callWS.mock.lastCall?.[0]).toMatchObject({
      start_time: new Date(Date.now() - 12 * HOUR).toISOString(),
    });
  });
});
