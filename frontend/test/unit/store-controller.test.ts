import { describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../../src/hass";
import { storeFor } from "../../src/store";
import { HeizplanStoreController, type StoreHost } from "../../src/store-controller";

const connection = {
  subscribeMessage: vi.fn(() => new Promise<never>(() => undefined)),
  connected: true,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
};
const hass = (): HomeAssistant =>
  ({ connection, config: { time_zone: "Europe/Berlin" } }) as unknown as HomeAssistant;

describe("HeizplanStoreController", () => {
  it("subscribes once and hands every new hass to the store", () => {
    const host = { addController: vi.fn(), isConnected: true, hass: hass() };
    const link = new HeizplanStoreController(host as unknown as StoreHost, {
      onSnapshot: vi.fn(),
    });
    const changed = new Map([["hass", undefined]]);
    expect(link.hassUpdate(changed)).toBe(true);
    host.hass = hass();
    expect(link.hassUpdate(changed)).toBe(false);
    expect(storeFor(host.hass).hass).toBe(host.hass);
    expect(storeFor(host.hass).listenerCount).toBe(1);
    link.hostDisconnected();
    expect(storeFor(host.hass).listenerCount).toBe(0);
  });
});
