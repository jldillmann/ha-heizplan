/**
 * Shared state of the integration. All cards (and any other consumer) of one
 * Home Assistant connection share a single `heizplan/subscribe` subscription;
 * it starts with the first listener and ends with the last one.
 */

import { DISCONNECTED, subscribeState } from "./api";
import type { HomeAssistant } from "./hass";
import { nowHA, sinceLabel } from "./time";
import type { CardState, CardUpdate } from "./types";

export interface StoreSnapshot {
  /** latest state, undefined until the first update */
  state?: CardState;
  /** reason why there is no live state (connection or reload), else null */
  error: string | null;
}

/**
 * The state after an update: a full `state` replaces it; a `patch` replaces its keys
 * (shallow) in the current state. Without a state there is nothing to patch: undefined.
 */
export function applyUpdate(
  current: CardState | undefined,
  update: CardUpdate,
): CardState | undefined {
  if ("state" in update) return update.state;
  return current ? { ...current, ...update.patch } : undefined;
}

type StoreListener = (snapshot: StoreSnapshot) => void;

type Subscribe = typeof subscribeState;

export class HeizplanStore {
  private snapshot: StoreSnapshot = { error: null };
  /** listener -> whether it shows the heat source */
  private readonly listeners = new Map<StoreListener, boolean>();
  private close: (() => void) | null = null;
  /** how current the shown state is while it is not live: last data or end of listening */
  private lostAt: string | null = null;

  /** The latest `hass` of any consumer (it is replaced on every state change). */
  hass: HomeAssistant;

  constructor(
    hass: HomeAssistant,
    private readonly subscribeToServer: Subscribe = subscribeState,
  ) {
    this.hass = hass;
  }

  get current(): StoreSnapshot {
    return this.snapshot;
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  /**
   * Listen to changes; the listener is called at once if there is data. Returns the unsubscribe
   * function. Updates of nothing but the heat source (frequent, with its history) reach only
   * listeners with `heatSource`.
   */
  subscribe(listener: StoreListener, heatSource = false): () => void {
    this.listeners.set(listener, heatSource);
    if (this.snapshot.state || this.snapshot.error) listener(this.snapshot);
    this.connect();
    return () => {
      this.listeners.delete(listener);
      if (!this.listeners.size) this.disconnect();
    };
  }

  private connect(): void {
    if (this.close) return;
    this.close = this.subscribeToServer(this.hass, {
      update: (update) => {
        const state = applyUpdate(this.snapshot.state, update);
        this.lostAt = null;
        if (state) this.publish({ state, error: null }, update.kinds.join() === "heat_source");
      },
      error: (message) => {
        const state = this.snapshot.state;
        this.lostAt ??= new Date().toISOString();
        // with old data on screen, say how old it is; only a lost connection is one
        const reason = message === DISCONNECTED ? "Keine Verbindung" : "Heizplan wird neu geladen";
        const error = state ? `${reason} – Stand von ${sinceLabel(this.lostAt, nowHA())}` : message;
        this.publish({ state, error });
      },
    });
  }

  private disconnect(): void {
    this.close?.();
    this.close = null;
    // nothing arrives from now on
    if (this.snapshot.state) this.lostAt ??= new Date().toISOString();
  }

  private publish(snapshot: StoreSnapshot, heatSourceOnly = false): void {
    this.snapshot = snapshot;
    for (const [listener, heatSource] of [...this.listeners]) {
      if (heatSource || !heatSourceOnly) listener(snapshot);
    }
  }
}

const stores = new WeakMap<object, HeizplanStore>();

/** The store of this connection (created on first use); remembers the latest `hass`. */
export function storeFor(hass: HomeAssistant): HeizplanStore {
  let store = stores.get(hass.connection);
  if (!store) {
    store = new HeizplanStore(hass);
    stores.set(hass.connection, store);
  }
  store.hass = hass;
  return store;
}
