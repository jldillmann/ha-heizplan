import { describe, expect, it, vi } from "vitest";
import { setTimeZone } from "../../src/time";
import { DISCONNECTED } from "../../src/api";
import type { SubscriptionHandlers } from "../../src/api";
import type { HomeAssistant } from "../../src/hass";
import { applyUpdate, HeizplanStore, storeFor, type StoreSnapshot } from "../../src/store";
import type { CardState, CardUpdate } from "../../src/types";

const hass = { connection: {} } as unknown as HomeAssistant;
const state = (version: string): CardUpdate =>
  ({ kinds: ["state"], state: { version } as unknown as CardState }) as CardUpdate;

function fake() {
  const server: { handlers?: SubscriptionHandlers; subscribed: number; closed: number } = {
    subscribed: 0,
    closed: 0,
  };
  const subscribe = vi.fn((_hass: HomeAssistant, handlers: SubscriptionHandlers) => {
    server.handlers = handlers;
    server.subscribed++;
    return () => {
      server.closed++;
    };
  });
  return { server, store: new HeizplanStore(hass, subscribe) };
}

describe("applyUpdate", () => {
  const base = { version: "1", heat: { a: 1 }, away: false } as unknown as CardState;

  it("replaces the state with a full update", () => {
    expect(applyUpdate(base, state("2"))?.version).toBe("2");
    expect(applyUpdate(undefined, state("2"))?.version).toBe("2");
  });

  it("replaces only the keys of a patch (shallow)", () => {
    const heat = { b: 2 } as unknown as CardState["heat"];
    const next = applyUpdate(base, { kinds: ["heat"], entity_ids: null, patch: { heat } });
    expect(next).toEqual({ version: "1", heat: { b: 2 }, away: false });
    expect(next?.heat).toBe(heat); // replaced, not merged
    expect(base.heat).toEqual({ a: 1 }); // the old state is not changed
  });

  it("ignores a patch while there is no state", () => {
    const heat = {} as CardState["heat"];
    expect(applyUpdate(undefined, { kinds: ["heat"], entity_ids: null, patch: { heat } })).toBe(
      undefined,
    );
  });
});

describe("HeizplanStore", () => {
  it("merges a patch into the state and ignores one before the first state", () => {
    const { server, store } = fake();
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    const heat = { x: 1 } as unknown as CardState["heat"];
    server.handlers?.update({ kinds: ["heat"], entity_ids: null, patch: { heat } });
    expect(seen).toHaveLength(0);
    server.handlers?.update(state("1"));
    server.handlers?.update({ kinds: ["heat"], entity_ids: null, patch: { heat } });
    expect(seen).toHaveLength(2);
    expect(seen[1]?.state?.version).toBe("1");
    expect(seen[1]?.state?.heat).toBe(heat);
  });

  it("keeps heat_source-only patches from listeners that do not show it (card, tiles)", () => {
    const { server, store } = fake();
    const card = vi.fn();
    const boiler = vi.fn();
    store.subscribe(card);
    store.subscribe(boiler, true);
    server.handlers?.update(state("1"));
    const heat_source = { mode: "observe" } as unknown as CardState["heat_source"];
    server.handlers?.update({ kinds: ["heat_source"], entity_ids: null, patch: { heat_source } });
    expect(card).toHaveBeenCalledTimes(1);
    expect(boiler).toHaveBeenCalledTimes(2);
    expect(store.current.state?.heat_source).toBe(heat_source);
    // together with another kind it reaches everyone
    server.handlers?.update({
      kinds: ["heat", "heat_source"],
      entity_ids: null,
      patch: { heat: {}, heat_source },
    });
    expect(card).toHaveBeenCalledTimes(2);
  });

  it("publishes an update of the heat kind (heat demand changes only)", () => {
    const { server, store } = fake();
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    server.handlers?.update({
      kinds: ["heat"],
      entity_ids: ["climate.bad"],
      state: { version: "heat" } as unknown as CardState,
    });
    expect(seen).toHaveLength(1);
    expect(seen[0]?.state?.version).toBe("heat");
  });

  it("uses one server subscription for many listeners", () => {
    const { server, store } = fake();
    const a: StoreSnapshot[] = [];
    const b: StoreSnapshot[] = [];
    const offA = store.subscribe((s) => a.push(s));
    const offB = store.subscribe((s) => b.push(s));
    expect(server.subscribed).toBe(1);
    server.handlers?.update(state("1"));
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(1);
    offA();
    expect(server.closed).toBe(0);
    server.handlers?.update(state("2"));
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(2);
    offB();
    expect(server.closed).toBe(1);
    expect(store.listenerCount).toBe(0);
  });

  it("gives a late listener the current state at once", () => {
    const { server, store } = fake();
    store.subscribe(() => undefined);
    server.handlers?.update(state("1"));
    const late: StoreSnapshot[] = [];
    store.subscribe((s) => late.push(s));
    expect(late[0]?.state?.version).toBe("1");
    expect(server.subscribed).toBe(1);
  });

  it("keeps the last state while reporting an error, and clears it on the next update", () => {
    vi.useFakeTimers({ now: new Date("2026-12-10T14:05:00Z") });
    setTimeZone("UTC");
    const { server, store } = fake();
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    server.handlers?.update(state("1"));
    server.handlers?.error(DISCONNECTED);
    // with old data on screen: since when it is old, whatever the reason
    expect(seen[1]).toMatchObject({ error: "Keine Verbindung – Stand von 14:05" });
    vi.setSystemTime(new Date("2026-12-10T14:20:00Z"));
    // connected again, Heizplan still starting
    server.handlers?.error("Unknown command.");
    expect(seen.at(-1)?.error).toBe("Heizplan wird neu geladen – Stand von 14:05");
    expect(seen[1]?.state?.version).toBe("1");
    server.handlers?.update(state("2"));
    expect(seen.at(-1)?.error).toBeNull();
    vi.useRealTimers();
    setTimeZone(null);
  });

  it("names a reload of Heizplan, not a lost connection", () => {
    vi.useFakeTimers({ now: new Date("2026-12-10T14:05:00Z") });
    setTimeZone("UTC");
    const { server, store } = fake();
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    server.handlers?.update(state("1"));
    server.handlers?.error("Heizplan wird neu geladen …");
    expect(seen.at(-1)?.error).toBe("Heizplan wird neu geladen – Stand von 14:05");
    vi.useRealTimers();
    setTimeZone(null);
  });

  it("dates old data from when it stopped listening, not from the first failure", () => {
    vi.useFakeTimers({ now: new Date("2026-12-10T14:05:00Z") });
    setTimeZone("UTC");
    const { server, store } = fake();
    const leave = store.subscribe(() => undefined);
    server.handlers?.update(state("1"));
    leave();
    vi.setSystemTime(new Date("2026-12-10T16:00:00Z"));
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    server.handlers?.error("Unknown command.");
    expect(seen.at(-1)?.error).toBe("Heizplan wird neu geladen – Stand von 14:05");
    vi.useRealTimers();
    setTimeZone(null);
  });

  it("subscribes again after the last listener left", () => {
    const { server, store } = fake();
    store.subscribe(() => undefined)();
    store.subscribe(() => undefined);
    expect(server.subscribed).toBe(2);
  });
});

describe("storeFor", () => {
  it("is one store per connection", () => {
    const other = { connection: {} } as unknown as HomeAssistant;
    expect(storeFor(hass)).toBe(storeFor({ ...hass }));
    expect(storeFor(other)).not.toBe(storeFor(hass));
  });

  it("keeps the latest hass of its consumers", () => {
    const connection = {};
    const first = { connection } as unknown as HomeAssistant;
    const second = { connection } as unknown as HomeAssistant;
    const store = storeFor(first);
    expect(store.hass).toBe(first);
    expect(storeFor(second)).toBe(store);
    expect(store.hass).toBe(second);
  });
});
