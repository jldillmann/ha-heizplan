/** Reading Home Assistant entities: thermostats, names, presets, sensors. */

import type { EntityRegistryDisplayEntry, HomeAssistant } from "./hass";
import { sortByOrder } from "./plan";
import type { CardConfig, CardState } from "./types";

const BT_PLATFORM = "better_thermostat";

/** Entity id of a Heizplan entity by its translation key (never by its id or name). */
export function heizplanEntity(
  registry: readonly (EntityRegistryDisplayEntry | undefined)[],
  domain: string,
  translationKey: string,
): string | undefined {
  return registry.find(
    (e) =>
      e?.platform === "heizplan" &&
      e.translation_key === translationKey &&
      e.entity_id.startsWith(`${domain}.`),
  )?.entity_id;
}

/**
 * The plan switch of a room: Heizplan puts it on the thermostat's device. Undefined while it is
 * missing, disabled or unavailable, or when the device has several thermostats.
 */
export function heizplanPlanSwitch(hass: HomeAssistant, climate: string): string | undefined {
  const device = hass.entities[climate]?.device_id;
  if (!device) return undefined;
  const onDevice = Object.values(hass.entities).filter((e) => e?.device_id === device);
  // the switch could belong to the other thermostat
  if (onDevice.filter((e) => e?.entity_id.startsWith("climate.")).length > 1) return undefined;
  const found = onDevice.filter(
    (e) =>
      e?.platform === "heizplan" &&
      e.translation_key === "plan_enabled" &&
      e.entity_id.startsWith("switch."),
  );
  const entity = found.length === 1 ? found[0]?.entity_id : undefined;
  const state = entity ? hass.states[entity]?.state : undefined;
  return state === "on" || state === "off" ? entity : undefined;
}

// built once per entity registry (hass.entities is replaced when the registry changes)
const heizplanIds = new WeakMap<HomeAssistant["entities"], Map<string, string>>();

/** `heizplanEntity` for those who look up many: by `domain.translation_key`. */
export function heizplanEntities(registry: HomeAssistant["entities"]): Map<string, string> {
  let index = heizplanIds.get(registry);
  if (!index) {
    index = new Map();
    for (const e of Object.values(registry)) {
      if (e?.platform !== "heizplan" || !e.translation_key) continue;
      const key = `${e.entity_id.split(".")[0]}.${e.translation_key}`;
      if (!index.has(key)) index.set(key, e.entity_id);
    }
    heizplanIds.set(registry, index);
  }
  return index;
}

/**
 * What can be a thermostat of the card according to config and registry, whether it has a
 * state or not; `all_climate` also searches the states (entities without a registry entry).
 */
export function thermostatCandidates(hass: HomeAssistant, config: CardConfig): string[] {
  if (Array.isArray(config.entities)) return config.entities;
  const exclude = config.exclude ?? [];
  return Object.keys(config.all_climate ? hass.states : hass.entities).filter((e) => {
    if (!e.startsWith("climate.")) return false;
    const entry = hass.entities[e];
    if (!config.all_climate && entry?.platform !== BT_PLATFORM) return false;
    return !exclude.includes(e) && !entry?.hidden;
  });
}

/** Thermostats shown by the card (unsorted). */
export function thermostats(hass: HomeAssistant, config: CardConfig): string[] {
  return thermostatCandidates(hass, config).filter((e) => hass.states[e]);
}

/** Area name, otherwise friendly name, otherwise entity id. */
export function roomName(hass: HomeAssistant, entityId: string): string {
  const entry = hass.entities[entityId];
  let area = entry?.area_id;
  if (!area && entry?.device_id) area = hass.devices[entry.device_id]?.area_id;
  return (
    (area ? hass.areas[area]?.name : undefined) ??
    hass.states[entityId]?.attributes.friendly_name ??
    entityId
  );
}

/** Rooms with a plan whose thermostat exists, in the stored order, then by name. */
export function plannedRooms(
  data: CardState,
  exists: (entityId: string) => boolean,
  name: (entityId: string) => string,
): string[] {
  const rooms = Object.keys(data.rooms).filter((e) => exists(e) && !data.orphaned.includes(e));
  return sortByOrder(rooms, data.order, name);
}

export function presetModes(hass: HomeAssistant, entityId: string): string[] {
  return (hass.states[entityId]?.attributes.preset_modes ?? []).filter((p) => p && p !== "none");
}

// Reading preset temperatures, the same rules as the integration (runtime.parse_temperature,
// parse_preset_temperatures, heat.number_preset_temperatures), checked by the shared vectors
// in test/fixtures/contract.json. The integration sends the result for every room with a plan
// and every Better Thermostat (`heat[room].preset_temperatures`); the card reads them itself
// only for other climate entities.

const PRESET_WORDS: Record<string, string[]> = {
  eco: ["eco"],
  away: ["away", "abwesend"],
  boost: ["boost"],
  comfort: ["comfort", "komfort"],
  home: ["home", "zuhause"],
  sleep: ["sleep", "schlaf"],
  activity: ["activity", "aktiv"],
  baby: ["baby"],
};

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

/** A finite number, or text that is one (" 21.5 "); null otherwise. */
function parseTemperature(value: unknown): number | null {
  let result: number;
  if (typeof value === "number") result = value;
  else if (typeof value === "string" && NUMBER.test(value.trim())) result = Number(value.trim());
  else return null;
  return Number.isFinite(result) ? result : null;
}

/** `bt_preset_temperatures`: a mapping, or JSON text of one (older Better Thermostat). */
export function btPresetTemperatures(value: unknown): Record<string, number> {
  let raw = value;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const t = parseTemperature(v);
    if (t !== null) out[k.toLowerCase()] = t;
  }
  return out;
}

/** What the preset of a number entity is read from (lower case). */
export const numberText = (
  entityId: string,
  translationKey: string | null | undefined,
  name: string | null | undefined,
): string => `${entityId} ${translationKey ?? ""} ${name ?? ""}`.toLowerCase();

/**
 * Preset temperatures from number entities, each as [numberText, state]: a number counts if
 * its text says "preset" (or "Voreinstellung") and a preset word; the first one wins.
 */
export function numberPresetTemperatures(
  numbers: Iterable<readonly [string, string]>,
): Record<string, number> {
  const found: Record<string, number> = {};
  for (const [text, state] of numbers) {
    if (!text.includes("preset") && !text.includes("voreinstellung")) continue;
    const value = parseTemperature(state);
    if (value === null) continue;
    for (const [preset, words] of Object.entries(PRESET_WORDS)) {
      if (found[preset] === undefined && words.some((w) => text.includes(w))) {
        found[preset] = value;
      }
    }
  }
  return found;
}

// number entities per device, built once per entity registry (hass.entities is replaced
// when the registry changes), so a render does not scan every entity
const numbersByDevice = new WeakMap<HomeAssistant["entities"], Map<string, string[]>>();

function deviceNumbers(hass: HomeAssistant, device: string): string[] {
  let index = numbersByDevice.get(hass.entities);
  if (!index) {
    index = new Map();
    for (const [e, entry] of Object.entries(hass.entities)) {
      const device = entry?.device_id;
      if (!e.startsWith("number.") || !device) continue;
      const list = index.get(device) ?? [];
      list.push(e);
      index.set(device, list);
    }
    numbersByDevice.set(hass.entities, index);
  }
  return index.get(device) ?? [];
}

/**
 * Temperatures of the Better Thermostat presets of a thermostat: attribute
 * `bt_preset_temperatures`, completed by number entities of the same device. For rooms
 * without a plan; for the others the integration sends them (see `presetTemps` of the card).
 */
export function presetTemperatures(hass: HomeAssistant, entityId: string): Record<string, number> {
  const attribute = btPresetTemperatures(hass.states[entityId]?.attributes.bt_preset_temperatures);
  const device = hass.entities[entityId]?.device_id;
  if (!device) return attribute;
  const numbers: [string, string][] = [];
  for (const e of deviceNumbers(hass, device)) {
    const state = hass.states[e];
    if (state) {
      numbers.push([
        numberText(e, hass.entities[e]?.translation_key, state.attributes.friendly_name),
        state.state,
      ]);
    }
  }
  return { ...numberPresetTemperatures(numbers), ...attribute };
}

/** Preset temperatures of a room: the integration's (rooms with a plan, Better Thermostats), else read here. */
export function roomPresetTemperatures(
  hass: HomeAssistant | undefined,
  data: CardState | undefined,
  entityId: string,
): Record<string, number> {
  const heat = data?.heat[entityId];
  if (heat) return heat.preset_temperatures;
  return hass ? presetTemperatures(hass, entityId) : {};
}

export interface Option {
  value: string;
  label: string;
}

const label = (hass: HomeAssistant, e: string): string =>
  hass.states[e]?.attributes.friendly_name ?? e;

const NEAREST = (e: string): boolean => e.includes("nearest") || e.includes("nachstgelegen");

/** Distance sensors of the Proximity integration, independent of language. */
export function proximitySensors(hass: HomeAssistant): string[] {
  const reg = hass.entities;
  const isDistance = (e: string): boolean => {
    const key = reg[e]?.translation_key;
    if (key) return key === "nearest_dist_to_zone" || key === "dist_to_zone";
    const a = hass.states[e]?.attributes;
    return (
      a?.device_class === "distance" ||
      ["km", "m", "mi", "ft"].includes(a?.unit_of_measurement ?? "")
    );
  };
  let list = Object.keys(hass.states).filter(
    (e) => e.startsWith("sensor.") && reg[e]?.platform === "proximity" && isDistance(e),
  );
  if (!list.length) {
    list = Object.keys(hass.states).filter(
      (e) => e.startsWith("sensor.") && e.endsWith("_distance") && e.includes("nearest"),
    );
  }
  const rank = (e: string): number =>
    reg[e]?.translation_key === "nearest_dist_to_zone" || NEAREST(e) ? 0 : 1;
  return list.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

export function persons(hass: HomeAssistant): string[] {
  return Object.keys(hass.states).filter((e) => e.startsWith("person."));
}

/** Mobile App notify actions (`notify.mobile_app_*`). */
export function notifyActions(hass: HomeAssistant): Option[] {
  return Object.keys(hass.services.notify ?? {})
    .filter((s) => s.startsWith("mobile_app_"))
    .map((s) => ({ value: `notify.${s}`, label: s.slice("mobile_app_".length) }));
}

/** Like Home Assistant's `slugify` for what a device name needs (umlauts, ß, spaces, dashes). */
export function slugify(text: string): string {
  return text
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * The notify entities (of `entityIds`) that belong to the same phone as the Mobile App
 * action `notify.mobile_app_<slug>`: the device of the entity is the one whose name
 * gives the slug. The integration does not send them anything the action already sends.
 * Empty when no device carries that name.
 *
 * Best-effort hint only: the backend matches the `device_name` of the mobile_app config
 * entry, the card has only the device registry name and the JS `slugify` above. They
 * can differ for renamed devices or names in non-Latin scripts; the hint may then be
 * missing or wrong, the backend decides what is sent.
 */
export function entitiesOnActionDevice(
  hass: HomeAssistant,
  action: string,
  entityIds: readonly string[],
): string[] {
  const prefix = "notify.mobile_app_";
  if (!action.startsWith(prefix)) return [];
  const slug = action.slice(prefix.length);
  return entityIds.filter((e) => {
    const deviceId = hass.entities[e]?.device_id;
    const name = deviceId ? hass.devices[deviceId]?.name : undefined;
    return !!name && slugify(name) === slug;
  });
}

/** notify.* entities (used through notify.send_message). */
export function notifyEntities(hass: HomeAssistant): Option[] {
  return Object.keys(hass.states)
    .filter((e) => e.startsWith("notify."))
    .map((e) => ({ value: e, label: label(hass, e) }));
}

/** Weather entities first, then temperature sensors. */
export function outdoorSensors(hass: HomeAssistant): Option[] {
  return Object.keys(hass.states)
    .filter(
      (e) =>
        e.startsWith("weather.") ||
        (e.startsWith("sensor.") && hass.states[e]?.attributes.device_class === "temperature"),
    )
    .map((e) => ({ value: e, label: label(hass, e) }))
    .sort(
      (a, b) =>
        Number(b.value.startsWith("weather.")) - Number(a.value.startsWith("weather.")) ||
        a.label.localeCompare(b.label, "de"),
    );
}

/** Calendars, those of the Holiday integration first. */
export function calendars(hass: HomeAssistant): Option[] {
  return Object.keys(hass.states)
    .filter((e) => e.startsWith("calendar."))
    .map((e) => ({
      value: e,
      label: label(hass, e),
      holiday: hass.entities[e]?.platform === "holiday",
    }))
    .sort((a, b) => Number(b.holiday) - Number(a.holiday))
    .map(({ value, label: text }) => ({ value, label: text }));
}

/** notify.* entities of the File integration (backup file). */
export function fileTargets(hass: HomeAssistant): Option[] {
  return Object.keys(hass.states)
    .filter((e) => e.startsWith("notify.") && (hass.entities[e]?.platform ?? "file") === "file")
    .map((e) => ({ value: e, label: label(hass, e) }));
}
