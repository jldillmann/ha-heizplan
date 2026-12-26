/** German labels for temperatures, presets and slots. */

import type { Slot } from "./types";

const PRESETS: Record<string, string> = {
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

/** "21,5" (one decimal, German comma); "–" for missing values. */
export function fmt(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "–";
  const n = Number(value);
  return Number.isNaN(n) ? "–" : n.toFixed(1).replace(".", ",");
}

/** "21,5", "8.421": up to `max` decimals, at least `min`. */
export const decimals = (value: number, max = 1, min = 0): string =>
  value.toLocaleString("de-DE", { minimumFractionDigits: min, maximumFractionDigits: max });

/** "21°" for whole numbers, else "21,5°". */
export function compactTemp(value: number): string {
  return `${Number.isInteger(value) ? String(value) : fmt(value)}°`;
}

export function presetName(preset: string | null | undefined): string {
  if (!preset) return "";
  return PRESETS[preset] ?? preset.charAt(0).toUpperCase() + preset.slice(1);
}

export const isPreset = (slot: Slot): slot is Extract<Slot, { preset: string }> => "preset" in slot;

/** "21°", "21,5°", "Eco 18°" (with the preset's temperature) or "Eco": whole degrees without decimal. */
export function slotLabel(
  slot: Slot | null | undefined,
  presetTemps: Record<string, number> = {},
): string {
  if (!slot) return "–";
  if (!isPreset(slot)) return compactTemp(slot.temp);
  const t = presetTemps[slot.preset];
  return t !== undefined ? `${presetName(slot.preset)} ${compactTemp(t)}` : presetName(slot.preset);
}

/** mdi icon of a preset (drawn in the timeline instead of the name). */
const PRESET_ICONS: Record<string, string> = {
  sleep: "weather-night",
  eco: "leaf",
  away: "home-export-outline",
  boost: "rocket-launch",
  comfort: "sofa",
  home: "home-outline",
  activity: "run",
  baby: "baby-face-outline",
};

/** A timeline label: an optional icon and a text. */
export interface LabelPart {
  icon?: string;
  text: string;
}

/**
 * Label variants of a timeline segment, longest first; the timeline uses the
 * first that fits its width. Temperatures are "17°" for whole and "21,5°"
 * for half degrees; a preset is a symbol plus its temperature (the name is in
 * the tooltip), solid colour without hatching.
 */
export function labelParts(slot: Slot | null, presetTemps: Record<string, number>): LabelPart[] {
  if (!slot) return [];
  if (!isPreset(slot)) return [{ text: compactTemp(slot.temp) }];
  const t = presetTemps[slot.preset];
  const name = presetName(slot.preset);
  const icon = PRESET_ICONS[slot.preset];
  const temp = t !== undefined ? compactTemp(t) : undefined;
  if (!icon)
    return temp ? [{ text: `${name} ${temp}` }, { text: temp }, { text: name }] : [{ text: name }];
  return temp
    ? [{ icon, text: temp }, { text: temp }, { icon, text: "" }]
    : [
        { icon, text: name },
        { icon, text: "" },
      ];
}

export const ICON_WIDTH = 17;

/** Whether `part` fits `px` pixels at roughly `charWidth` px per character. */
export const fitsPart = (part: LabelPart, px: number, charWidth = 6.6): boolean =>
  px >= part.text.length * charWidth + (part.icon ? ICON_WIDTH : 0) + 8;

/** Whether `text` fits `px` pixels at roughly `charWidth` px per character. */
export const fits = (text: string, px: number, charWidth = 6.6): boolean =>
  px >= text.length * charWidth + 8;
