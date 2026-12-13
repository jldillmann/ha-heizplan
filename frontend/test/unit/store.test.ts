import { describe, expect, it, vi } from "vitest";
import type { SubscriptionHandlers } from "../../src/api";
import type { HomeAssistant } from "../../src/hass";
import { HeizplanStore, storeFor, type StoreSnapshot } from "../../src/store";
import type { CardState, CardUpdate } from "../../src/types";

const hass = { connection: {} } as unknown as HomeAssistant;
const state = (version: string): CardUpdate =>
  ({ state: { version } as unknown as CardState }) as CardUpdate;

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

describe("HeizplanStore", () => {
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
    const { server, store } = fake();
    const seen: StoreSnapshot[] = [];
    store.subscribe((s) => seen.push(s));
    server.handlers?.update(state("1"));
    server.handlers?.error("Heizplan wird neu geladen …");
    expect(seen[1]).toMatchObject({ error: "Heizplan wird neu geladen …" });
    expect(seen[1]?.state?.version).toBe("1");
    server.handlers?.update(state("2"));
    expect(seen[2]?.error).toBeNull();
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
