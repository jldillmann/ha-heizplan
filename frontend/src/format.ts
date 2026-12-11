/** German labels for temperatures, presets and slots. */

import type { Slot } from "./types";

export const PRESETS: Record<string, string> = {
  none: "Kein Preset",
  eco: "Eco",
  away: "Abwesend",
  boost: "Boost",
  comfort: "Komfort",
  home: "Zuhause",
  sleep: "Schlafen",
  activity: "Aktivität",
  baby: "Baby",
};

export const DIRECTIONS: Record<string, string> = {
  towards: "nähert sich",
  away_from: "entfernt sich",
  stationary: "unverändert",
  arrived: "angekommen",
  unknown: "unbekannt",
};

export const OFFLINE_STATES = ["unavailable", "unknown"];

/** "21,5" (one decimal, German comma); "–" for missing values. */
export function fmt(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "–";
  const n = Number(value);
  return Number.isNaN(n) ? "–" : n.toFixed(1).replace(".", ",");
}

/** "21°" for whole numbers, else "21,5°". */
export function compactTemp(value: number): string {
  return `${Number.isInteger(value) ? String(value) : fmt(value)}°`;
}

export function presetName(preset: string | null | undefined): string {
  if (!preset) return "";
  return PRESETS[preset] ?? preset.charAt(0).toUpperCase() + preset.slice(1);
}

export const isPreset = (slot: Slot): slot is Extract<Slot, { preset: string }> => "preset" in slot;

/** "21,0°", "Eco 18,0°" (with the preset's temperature) or "Eco". */
export function slotLabel(
  slot: Slot | null | undefined,
  presetTemps: Record<string, number> = {},
): string {
  if (!slot) return "–";
  if (!isPreset(slot)) return `${fmt(slot.temp)}°`;
  const t = presetTemps[slot.preset];
  return t !== undefined ? `${presetName(slot.preset)} ${fmt(t)}°` : presetName(slot.preset);
}

/**
 * Label variants of a timeline segment, longest first; the timeline uses the
 * first that fits its width.
 */
export function labelVariants(slot: Slot | null, presetTemps: Record<string, number>): string[] {
  if (!slot) return [];
  if (!isPreset(slot)) return [slotLabel(slot), compactTemp(slot.temp)];
  const t = presetTemps[slot.preset];
  const name = presetName(slot.preset);
  return t !== undefined
    ? [slotLabel(slot, presetTemps), `${name} ${compactTemp(t)}`, compactTemp(t), name]
    : [name];
}

/** Whether `text` fits `px` pixels at roughly `charWidth` px per character. */
export const fits = (text: string, px: number, charWidth = 6.6): boolean =>
  px >= text.length * charWidth + 8;
