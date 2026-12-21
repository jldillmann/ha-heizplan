/**
 * Ranges of the numeric settings, from the integration (`settings.SETTING_BOUNDS`):
 * tests/integration/test_contract.py writes them to generated/settings-bounds.json, the
 * bundle takes them from there at build time. The backend checks the same ranges.
 */

import settingsBounds from "./generated/settings-bounds.json";
import type { Settings } from "./types";

interface Bounds {
  min: number;
  max: number;
  /** step of the card's stepper */
  step: number;
  unit: string;
}

/** Settings holding a number. */
export type NumericSetting = {
  [K in keyof Settings]: Settings[K] extends number ? K : never;
}[keyof Settings];

export const SETTING_BOUNDS: Readonly<Record<NumericSetting, Bounds>> =
  settingsBounds satisfies Record<NumericSetting, Bounds>;

/** `value` moved by `steps` steps of the setting (to 0.1), kept in range. */
export function stepSetting(key: NumericSetting, value: number, steps: number): number {
  const { min, max, step } = SETTING_BOUNDS[key];
  const next = Math.round((value + steps * step) * 10) / 10;
  return Math.max(min, Math.min(max, next));
}

/** Card configuration with a minimum above the maximum (card and editor). */
export const MIN_MAX_ERROR = "Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.";

/** Also for numbers written as text in YAML. */
export const minAboveMax = (min: unknown, max: unknown): boolean => Number(min) > Number(max);
