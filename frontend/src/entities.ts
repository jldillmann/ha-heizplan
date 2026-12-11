/** Reading Home Assistant entities: thermostats, names, presets, sensors. */

import type { HomeAssistant } from "./hass";
import type { CardConfig } from "./types";

const BT_PLATFORM = "better_thermostat";

/** Thermostats shown by the card (unsorted). */
export function thermostats(hass: HomeAssistant, config: CardConfig): string[] {
  if (Array.isArray(config.entities)) return config.entities.filter((e) => hass.states[e]);
  const exclude = config.exclude ?? [];
  return Object.keys(hass.states).filter((e) => {
    if (!e.startsWith("climate.")) return false;
    const entry = hass.entities[e];
    if (!config.all_climate && entry?.platform !== BT_PLATFORM) return false;
    return !exclude.includes(e) && !entry?.hidden;
  });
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

export function presetModes(hass: HomeAssistant, entityId: string): string[] {
  return (hass.states[entityId]?.attributes.preset_modes ?? []).filter((p) => p && p !== "none");
}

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

/**
 * Temperatures of the Better Thermostat presets: attribute
 * `bt_preset_temperatures`, otherwise number entities of the same device.
 */
export function presetTemperatures(hass: HomeAssistant, entityId: string): Record<string, number> {
  const out: Record<string, number> = {};
  let raw = hass.states[entityId]?.attributes.bt_preset_temperatures;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }
  if (typeof raw === "object" && raw !== null) {
    for (const [k, v] of Object.entries(raw)) {
      if (!Number.isNaN(Number(v))) out[k.toLowerCase()] = Number(v);
    }
  }
  const device = hass.entities[entityId]?.device_id;
  if (!device) return out;
  for (const [e, state] of Object.entries(hass.states)) {
    const entry = hass.entities[e];
    if (!state || !e.startsWith("number.") || entry?.device_id !== device) continue;
    const text =
      `${e} ${entry.translation_key ?? ""} ${state.attributes.friendly_name ?? ""}`.toLowerCase();
    if (!text.includes("preset") && !text.includes("voreinstellung")) continue;
    const value = Number(state.state);
    if (Number.isNaN(value)) continue;
    for (const [preset, words] of Object.entries(PRESET_WORDS)) {
      if (out[preset] === undefined && words.some((w) => text.includes(w))) out[preset] = value;
    }
  }
  return out;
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

/** Direction-of-travel sensor of the same Proximity device. */
export function directionSensorFor(hass: HomeAssistant, distance: string): string {
  const reg = hass.entities;
  const device = reg[distance]?.device_id;
  const isDirection = (e: string): boolean =>
    (hass.states[e]?.attributes.options ?? []).includes("towards") ||
    ["nearest_dir_of_travel", "dir_of_travel"].includes(reg[e]?.translation_key ?? "");
  const nearest = reg[distance]?.translation_key === "nearest_dist_to_zone" || NEAREST(distance);
  const candidates = Object.keys(hass.states).filter(
    (e) =>
      e.startsWith("sensor.") &&
      e !== distance &&
      isDirection(e) &&
      (!device || reg[e]?.device_id === device),
  );
  return (
    candidates.find(
      (e) => reg[e]?.translation_key === (nearest ? "nearest_dir_of_travel" : "dir_of_travel"),
    ) ??
    candidates.find((e) => (nearest ? NEAREST(e) : !NEAREST(e))) ??
    candidates[0] ??
    distance.replace("_distance", "_direction_of_travel")
  );
}

export function persons(hass: HomeAssistant): string[] {
  return Object.keys(hass.states).filter((e) => e.startsWith("person."));
}

/** Mobile App notify actions (`notify.mobile_app_*`). */
export function notifyActions(hass: HomeAssistant): Option[] {
  return Object.keys(hass.services.notify ?? {})
    .filter((s) => s.startsWith("mobile_app_"))
    .map((s) => ({ value: `notify.${s}`, label: `📱 ${s.slice("mobile_app_".length)}` }));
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
      label: `${hass.entities[e]?.platform === "holiday" ? "🎉 " : ""}${label(hass, e)}`,
    }))
    .sort((a, b) => Number(b.label.startsWith("🎉")) - Number(a.label.startsWith("🎉")));
}

/** notify.* entities of the File integration (backup file). */
export function fileTargets(hass: HomeAssistant): Option[] {
  return Object.keys(hass.states)
    .filter((e) => e.startsWith("notify.") && (hass.entities[e]?.platform ?? "file") === "file")
    .map((e) => ({ value: e, label: label(hass, e) }));
}
