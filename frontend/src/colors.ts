/**
 * Colour schemes. Default "nord" (Nordisch): inactive segments soft, the
 * active segment saturated. Temperatures between the stops are interpolated.
 */

import { isPreset } from "./format";
import type { Slot } from "./types";

type Stop = readonly [number, string];

export interface Palette {
  stops: readonly Stop[];
  presets: Record<string, string>;
}

export interface Scheme extends Palette {
  name: string;
  /** palette of the active segment; without it the base colour is made vivid */
  active?: Palette;
}

const NORD_SOFT: Palette = {
  stops: [
    [16, "#55769f"],
    [18, "#81a1c1"],
    [19.5, "#a3c4bc"],
    [21, "#ebcb8b"],
    [22.5, "#d08770"],
    [24, "#b5555f"],
  ],
  presets: {
    eco: "#a3be8c",
    away: "#9aa5b1",
    boost: "#bf616a",
    comfort: "#d08770",
    home: "#8fbcbb",
    sleep: "#62749a",
    activity: "#ebcb8b",
    baby: "#b48ead",
  },
};

const NORD_STRONG: Palette = {
  stops: [
    [16, "#3d6fae"],
    [18, "#5a8fc8"],
    [19.5, "#5fae9f"],
    [21, "#e3b34a"],
    [22.5, "#d9703c"],
    [24, "#b93a44"],
  ],
  presets: {
    eco: "#78ad5e",
    away: "#8794a6",
    boost: "#c0434c",
    comfort: "#d9703c",
    home: "#47a39c",
    sleep: "#5565a8",
    activity: "#e3b34a",
    baby: "#a8749a",
  },
};

export const SCHEMES: Record<string, Scheme> = {
  nord: { name: "Nordisch", ...NORD_SOFT, active: NORD_STRONG },
  nord_kraeftig: { name: "Nordisch (kräftig)", ...NORD_STRONG },
  nord_sanft: { name: "Nordisch (sanft)", ...NORD_SOFT },
  regenbogen: {
    name: "Regenbogen",
    stops: [
      [16, "#2f7fe0"],
      [18, "#1fb5c9"],
      [19.5, "#3cc77a"],
      [21, "#d9c62b"],
      [23, "#e2552a"],
    ],
    presets: {
      eco: "#43a047",
      away: "#78909c",
      boost: "#dc3431",
      comfort: "#fb8c00",
      home: "#26a69a",
      sleep: "#5c6bc0",
      activity: "#f9a825",
      baby: "#ec407a",
    },
  },
  glut: {
    name: "Glut",
    stops: [
      [16, "#fbe9d0"],
      [18, "#fcc98a"],
      [20, "#f8994a"],
      [21.5, "#ec6a2c"],
      [23, "#c8341f"],
      [25, "#8a1c16"],
    ],
    presets: {
      eco: "#8aa88d",
      away: "#b0b3b8",
      boost: "#8a1c16",
      comfort: "#e86a1c",
      home: "#c9a678",
      sleep: "#6f7396",
      activity: "#e0a93b",
      baby: "#cf8aa5",
    },
  },
  ozean: {
    name: "Ozean",
    stops: [
      [16, "#1b5e7a"],
      [18, "#2f8f9d"],
      [19.5, "#78c2b5"],
      [21, "#e9d8a6"],
      [22.5, "#ee9b6b"],
      [24, "#c93f52"],
    ],
    presets: {
      eco: "#5fa777",
      away: "#94a3ab",
      boost: "#c93f52",
      comfort: "#ee9b6b",
      home: "#2f8f9d",
      sleep: "#4a5a8c",
      activity: "#e9c46a",
      baby: "#e5989b",
    },
  },
  pastell: {
    name: "Pastell",
    stops: [
      [16, "#a9c8ec"],
      [18, "#b5e0dc"],
      [19.5, "#cfe8b8"],
      [21, "#f7e1a1"],
      [22.5, "#f6bd9b"],
      [24, "#ef9a9a"],
    ],
    presets: {
      eco: "#b9dfb0",
      away: "#d3d7dc",
      boost: "#ef9a9a",
      comfort: "#f6c79b",
      home: "#a8dcd6",
      sleep: "#c4c6ea",
      activity: "#f8de9c",
      baby: "#f4c2d7",
    },
  },
  mono: {
    name: "Monochrom",
    stops: [
      [16, "#dfe7ee"],
      [18, "#b7c8d6"],
      [20, "#7f9bb3"],
      [22, "#4d6f8c"],
      [24, "#25445f"],
    ],
    presets: {
      eco: "#8fa89a",
      away: "#c4c8cc",
      boost: "#25445f",
      comfort: "#5f7f99",
      home: "#9db2c2",
      sleep: "#6b6f8a",
      activity: "#a39a7a",
      baby: "#a58d9b",
    },
  },
};

export const DEFAULT_SCHEME = "nord";
export const NONE_COLOR = "var(--divider-color, #ccc)";
const UNKNOWN_PRESET = "#8d6e63";

export function schemeOf(name: string | undefined): Scheme {
  return SCHEMES[name ?? DEFAULT_SCHEME] ?? (SCHEMES[DEFAULT_SCHEME] as Scheme);
}

const hex2rgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const rgb2hex = (c: readonly number[]): string =>
  `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** Colour of a temperature, interpolated between the stops. */
export function tempColor(t: number | null | undefined, palette: Palette): string {
  if (t === null || t === undefined) return NONE_COLOR;
  const stops = palette.stops;
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (!first || !last) return NONE_COLOR;
  if (t <= first[0]) return first[1];
  if (t >= last[0]) return last[1];
  for (let i = 1; i < stops.length; i++) {
    const [t1, c1] = stops[i] as Stop;
    if (t <= t1) {
      const [t0, c0] = stops[i - 1] as Stop;
      const f = (t - t0) / (t1 - t0);
      const a = hex2rgb(c0);
      const b = hex2rgb(c1);
      return rgb2hex(a.map((v, k) => v + ((b[k] ?? v) - v) * f));
    }
  }
  return last[1];
}

export function slotColor(slot: Slot | null | undefined, palette: Palette): string {
  if (!slot) return NONE_COLOR;
  return isPreset(slot)
    ? (palette.presets[slot.preset] ?? UNKNOWN_PRESET)
    : tempColor(slot.temp, palette);
}

/** More saturated, slightly darker colour (active segment without own palette). */
export function vivid(hex: string): string {
  if (!hex.startsWith("#")) return hex;
  const [r, g, b] = hex2rgb(hex).map((v) => v / 255) as [number, number, number];
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  let h = 0;
  let sat = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const s2 = Math.min(1, sat * 1.45 + 0.12);
  const l2 = Math.max(0.28, Math.min(0.62, l * 0.94));
  const q = l2 < 0.5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2;
  const p = 2 * l2 - q;
  const f = (t0: number): number => {
    const t = (t0 + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return rgb2hex([f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => v * 255));
}

/** Colour of the active segment. */
export function activeColor(slot: Slot | null | undefined, scheme: Scheme): string {
  if (!slot) return NONE_COLOR;
  return scheme.active ? slotColor(slot, scheme.active) : vivid(slotColor(slot, scheme));
}

const LIGHT_TEXT = "#ffffff";
const DARK_TEXT = "#000000";

function luminance(hex: string): number {
  const [r, g, b] = hex2rgb(hex).map((v0) => {
    const v = v0 / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two "#rrggbb" colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Readable text colour on `bg`: of white and near-black the one with the higher contrast. */
export function textOn(bg: string): string {
  if (!bg.startsWith("#")) return LIGHT_TEXT;
  return contrastRatio(bg, LIGHT_TEXT) >= contrastRatio(bg, DARK_TEXT) ? LIGHT_TEXT : DARK_TEXT;
}

/** Whether `textOn` returned the light text colour. */
export const isLightText = (fg: string): boolean => fg === LIGHT_TEXT;
