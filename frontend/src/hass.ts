/**
 * The parts of the Home Assistant frontend's `hass` object the card uses.
 * (The frontend's own types are not published as a package.)
 */

export interface HassEntityAttributes {
  friendly_name?: string;
  temperature?: number | null;
  current_temperature?: number | null;
  hvac_action?: string;
  preset_mode?: string | null;
  preset_modes?: string[];
  window_open?: boolean;
  door_open?: boolean;
  bt_preset_temperatures?: unknown;
  unit_of_measurement?: string;
  device_class?: string;
  options?: string[];
  [key: string]: unknown;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: HassEntityAttributes;
  last_changed: string;
  last_updated: string;
}

export interface EntityRegistryDisplayEntry {
  entity_id: string;
  device_id?: string | null;
  area_id?: string | null;
  platform?: string;
  translation_key?: string;
  hidden?: boolean;
  /** "config" or "diagnostic"; the card and the strategy never filter by it */
  entity_category?: "config" | "diagnostic" | null;
}

export interface DeviceRegistryEntry {
  id: string;
  area_id?: string | null;
  /** name given by the integration (Mobile App: the name of the phone) */
  name?: string | null;
}

export interface AreaRegistryEntry {
  area_id: string;
  name: string;
}

export interface MessageBase {
  type: string;
  [key: string]: unknown;
}

export interface Connection {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- typed event
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: MessageBase,
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>>;
  readonly connected: boolean;
  addEventListener(event: "ready" | "disconnected", listener: () => void): void;
  removeEventListener(event: "ready" | "disconnected", listener: () => void): void;
}

export interface HomeAssistant {
  states: Record<string, HassEntity | undefined>;
  entities: Record<string, EntityRegistryDisplayEntry | undefined>;
  devices: Record<string, DeviceRegistryEntry | undefined>;
  areas: Record<string, AreaRegistryEntry | undefined>;
  services: Record<string, Record<string, unknown> | undefined>;
  config: { time_zone: string };
  user?: { is_admin: boolean } | null;
  connection: Connection;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(message: MessageBase): Promise<T>;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: unknown): void;
}

export interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

/** Entry of `window.customCardFeatures` (tile card features). */
export interface CustomCardFeatureEntry {
  type: string;
  name: string;
  supported?(hass: unknown, context: unknown): boolean;
  configurable?: boolean;
}

/** Entry of `window.customStrategies` (Home Assistant 2026.5+: "Dashboard hinzufügen"). */
export interface CustomStrategyEntry {
  type: string;
  strategyType: "dashboard" | "view";
  name: string;
  description?: string;
  documentationURL?: string;
}

declare global {
  interface Window {
    customCards?: CustomCardEntry[];
    customStrategies?: CustomStrategyEntry[];
    customCardFeatures?: CustomCardFeatureEntry[];
    /** set by the bundle once its elements are registered (loaded twice: no-op) */
    __heizplanRegistered?: boolean;
    __heizplanVersion?: string;
    __heizplanWarned?: boolean;
  }
}
