/**
 * Talking to the integration: the websocket subscription for reading,
 * `heizplan.*` actions for writing (same permissions as automations).
 */

import type { HomeAssistant } from "./hass";
import type {
  Absence,
  BoilerParamKey,
  CardState,
  CardStopped,
  CardUpdate,
  HeatSourceMode,
  HeatSourceParams,
  RoomPlan,
  Settings,
} from "./types";
import { API_VERSION } from "./types";

export const DOMAIN = "heizplan";
const RETRY_MIN_MS = 2000;
const RETRY_MAX_MS = 30000;
export const DISCONNECTED = "Keine Verbindung zu Home Assistant";

/** Readable message of an error from `callService`/`callWS`. */
export function errorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && err !== null) {
    const e = err as { message?: unknown; error?: { message?: unknown }; code?: unknown };
    if (typeof e.message === "string") return e.message;
    if (typeof e.error?.message === "string") return e.error.message;
    if (typeof e.code === "string") return e.code;
  }
  return String(err);
}

export function isCompatible(state: CardState): boolean {
  return state.api_version === API_VERSION;
}

export interface SubscriptionHandlers {
  update(update: CardUpdate): void;
  /** subscription failed or Heizplan is not loaded; it is retried */
  error(message: string): void;
}

/**
 * Subscribe to `heizplan/subscribe`; retries with back-off while Heizplan is not
 * loaded or was reloaded, and starts again when the connection is back. The
 * library must not resubscribe by itself: a rejection of that (Heizplan still
 * starting) would be lost. At most one subscription is live at a time. Returns a
 * function that ends it.
 */
export function subscribeState(hass: HomeAssistant, handlers: SubscriptionHandlers): () => void {
  const connection = hass.connection;
  let ended = false;
  // a function: it changes while we wait
  const closed = (): boolean => ended;
  let starting = false;
  let unsubscribe: (() => Promise<void>) | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let delay = RETRY_MIN_MS;
  /** number of the subscription whose events count */
  let current = 0;
  // a function: it changes while we wait
  const online = (): boolean => connection.connected;

  /** Forget the current subscription: nothing it sends counts any more. */
  const drop = (): void => {
    current += 1;
    const unsub = unsubscribe;
    unsubscribe = null;
    // fails when the server has ended it already
    if (unsub) void unsub().catch(() => undefined);
  };

  const retry = (): void => {
    clearTimeout(timer);
    if (closed()) return;
    timer = setTimeout(() => void start(), delay);
    delay = Math.min(delay * 2, RETRY_MAX_MS);
  };

  const start = async (): Promise<void> => {
    // "ready" and a pending retry may coincide
    if (closed() || starting || unsubscribe) return;
    // "ready" starts it
    if (!online()) {
      handlers.error(DISCONNECTED);
      return;
    }
    starting = true;
    const id = ++current;
    try {
      const unsub = await connection.subscribeMessage<CardUpdate | CardStopped>(
        (event) => {
          if (id !== current) return;
          if ("stopped" in event) {
            // unloaded (e.g. options changed): ended on the server
            drop();
            handlers.error("Heizplan wird neu geladen …");
            retry();
            return;
          }
          delay = RETRY_MIN_MS;
          handlers.update(event);
        },
        { type: "heizplan/subscribe", partial: true },
        { resubscribe: false },
      );
      if (closed() || id !== current) await unsub().catch(() => undefined);
      else unsubscribe = unsub;
    } catch (err) {
      if (!closed()) {
        handlers.error(online() ? errorText(err) : DISCONNECTED);
        retry();
      }
    } finally {
      starting = false;
    }
  };

  const onDisconnected = (): void => {
    clearTimeout(timer);
    drop();
    handlers.error(DISCONNECTED);
  };
  const onReady = (): void => {
    clearTimeout(timer);
    delay = RETRY_MIN_MS;
    void start();
  };
  connection.addEventListener("disconnected", onDisconnected);
  connection.addEventListener("ready", onReady);

  void start();
  return () => {
    ended = true;
    clearTimeout(timer);
    connection.removeEventListener("disconnected", onDisconnected);
    connection.removeEventListener("ready", onReady);
    drop();
  };
}

/** One-shot state of the integration (`heizplan/state`); rejects when Heizplan is not loaded. */
export function fetchState(hass: HomeAssistant): Promise<CardState> {
  return hass.callWS<CardState>({ type: "heizplan/state" });
}

interface ServiceResponse<T> {
  response: T;
}

/** Writes through the actions of the integration. */
export class HeizplanApi {
  constructor(private readonly hass: () => HomeAssistant) {}

  /**
   * Call an action over the websocket: unlike `hass.callService` this shows no
   * toast of its own on errors, the card reports them once itself.
   */
  private action(domain: string, service: string, data: Record<string, unknown>): Promise<unknown> {
    return this.hass().callWS({ type: "call_service", domain, service, service_data: data });
  }

  private call(service: string, data: Record<string, unknown> = {}): Promise<unknown> {
    return this.action(DOMAIN, service, data);
  }

  private async callWithResponse<T>(
    service: string,
    data: Record<string, unknown> = {},
  ): Promise<T> {
    const result = await this.hass().callWS<ServiceResponse<T>>({
      type: "call_service",
      domain: DOMAIN,
      service,
      service_data: data,
      return_response: true,
    });
    return result.response;
  }

  setPlan(entityId: string, plan: RoomPlan): Promise<unknown> {
    return this.call("set_plan", { entity_id: entityId, plan });
  }

  deletePlan(entityId: string): Promise<unknown> {
    return this.call("delete_plan", { entity_id: entityId });
  }

  boost(entityId: string): Promise<unknown> {
    return this.call("boost", { entity_id: entityId });
  }

  resetOverride(entityId: string): Promise<unknown> {
    return this.call("reset_override", { entity_id: entityId });
  }

  setSettings(values: Partial<Settings>): Promise<unknown> {
    return this.call("set_settings", { values });
  }

  setOrder(entityIds: string[]): Promise<unknown> {
    return this.call("set_order", { entity_id: entityIds });
  }

  setAbsence(absence: Absence, isNew: boolean): Promise<unknown> {
    return this.call("set_absence", {
      ...(isNew ? {} : { id: absence.id }),
      name: absence.name,
      start: absence.start,
      end: absence.end,
      temperature: absence.temp,
      temperatures: absence.temps,
    });
  }

  endAbsence(id?: string): Promise<unknown> {
    return this.call("end_absence", id === undefined ? {} : { id });
  }

  exportData(): Promise<Record<string, unknown>> {
    return this.callWithResponse("export");
  }

  importData(data: Record<string, unknown>, includeSettings: boolean): Promise<{ rooms: number }> {
    return this.callWithResponse("import", { data, include_settings: includeSettings });
  }

  /** Append a backup line to the backup file; returns the number of plans. */
  async backup(): Promise<number> {
    const result = await this.callWithResponse<{ rooms: number }>("backup");
    return result.rooms;
  }

  setHeatSourceMode(entityId: string, mode: HeatSourceMode): Promise<unknown> {
    return this.action("select", "select_option", { entity_id: entityId, option: mode });
  }

  setHeatSourceParams(values: Partial<HeatSourceParams>): Promise<unknown> {
    return this.call("set_heat_source_params", values);
  }

  /** `at`: wall-clock time in the Home Assistant zone ("YYYY-MM-DDTHH:MM"); none: now */
  addGasReading(value: number, at?: string): Promise<unknown> {
    return this.call("add_gas_reading", { value, ...(at === undefined ? {} : { at }) });
  }

  removeGasReading(at: string): Promise<unknown> {
    return this.call("remove_gas_reading", { at });
  }

  setGasEnergy(energy: number): Promise<unknown> {
    return this.call("set_gas_energy", { energy });
  }

  /**
   * Write a setting of the boiler; answers once it was read back. Never sent while
   * offline: the library would hold the message back and send it later.
   */
  async setBoilerParameter(
    parameter: BoilerParamKey,
    value: number | string,
    expected: number | string,
  ): Promise<void> {
    const hass = this.hass();
    // a function: it changes while we wait
    const online = (): boolean => hass.connection.connected;
    if (!online()) throw new Error(`${DISCONNECTED}. Es wurde nichts gesendet.`);
    try {
      await hass.callWS({ type: "heizplan/set_boiler_parameter", parameter, value, expected });
    } catch (err) {
      if (online()) throw err;
      throw new Error(`${DISCONNECTED}. Ob der Wert übernommen wurde, ist unklar.`, { cause: err });
    }
  }

  setSwitch(entityId: string, on: boolean): Promise<unknown> {
    return this.action("switch", on ? "turn_on" : "turn_off", { entity_id: entityId });
  }

  toggle(entityId: string): Promise<unknown> {
    return this.action("switch", "toggle", { entity_id: entityId });
  }

  setTemperature(entityId: string, temperature: number): Promise<unknown> {
    return this.action("climate", "set_temperature", {
      entity_id: entityId,
      temperature,
    });
  }

  setPreset(entityId: string, preset: string): Promise<unknown> {
    return this.action("climate", "set_preset_mode", {
      entity_id: entityId,
      preset_mode: preset,
    });
  }
}
