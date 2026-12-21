/**
 * What every consumer of the shared store does during its life: subscribe while it
 * is connected, hand the newest `hass` to the store, tick with the clock and follow
 * its size.
 */

import type { PropertyValues, ReactiveController, ReactiveControllerHost } from "lit";
import type { HomeAssistant } from "./hass";
import { storeFor, type StoreSnapshot } from "./store";
import { everyMinute, setTimeZone } from "./time";

export type StoreHost = ReactiveControllerHost & Element & { hass?: HomeAssistant };

export interface StoreControllerOptions {
  onSnapshot: (snapshot: StoreSnapshot) => void;
  /** also receive updates of nothing but the heat source */
  heatSource?: boolean;
  /** render once a minute (now line, "seit N min") */
  clock?: boolean;
  /** size changes of the host and of what is passed to `observe` */
  onResize?: (entries: ResizeObserverEntry[]) => void;
}

export class HeizplanStoreController implements ReactiveController {
  private unsubscribe: (() => void) | null = null;
  private stopClock: (() => void) | undefined;
  private resizeObserver: ResizeObserver | undefined;

  constructor(
    private readonly host: StoreHost,
    private readonly options: StoreControllerOptions,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    if (this.options.clock)
      this.stopClock = everyMinute(() => {
        this.host.requestUpdate();
      });
    const onResize = this.options.onResize;
    if (onResize) {
      this.resizeObserver = new ResizeObserver((entries) => {
        onResize(entries);
      });
      this.resizeObserver.observe(this.host);
    }
    this.subscribe();
  }

  hostDisconnected(): void {
    this.stopClock?.();
    this.resizeObserver?.disconnect();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  /** Watch the size of an element inside the host as well. */
  observe(element: Element): void {
    this.resizeObserver?.observe(element);
  }

  /**
   * To be called first in `shouldUpdate`, so the store gets every new `hass`, also one
   * that renders nothing. True when this subscribed: the host has to render then.
   */
  hassUpdate(changed: PropertyValues): boolean {
    const hass = this.host.hass;
    if (!changed.has("hass") || !hass) return false;
    setTimeZone(hass.config.time_zone);
    storeFor(hass);
    return this.subscribe();
  }

  /** Listen to the shared state of the connection (one subscription for all cards). */
  private subscribe(): boolean {
    const hass = this.host.hass;
    if (this.unsubscribe || !hass || !this.host.isConnected) return false;
    this.unsubscribe = storeFor(hass).subscribe((snapshot) => {
      this.options.onSnapshot(snapshot);
    }, this.options.heatSource);
    return true;
  }
}
