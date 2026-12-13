/** What the timeline of a room needs, built from `hass` and the integration's state (card and tile feature). */

import { presetTemperatures } from "./entities";
import type { HomeAssistant } from "./hass";
import { NO_HOLIDAYS, type HolidayRule } from "./plan";
import type { Scheme } from "./colors";
import type { TimelineContext } from "./timeline";
import { nowHA } from "./time";
import type { CardState } from "./types";

/** Holidays the integration's decisions use (none while the setting is off). */
export function holidayRule(data: CardState | undefined): HolidayRule {
  if (!data?.settings.holidays) return NO_HOLIDAYS;
  return {
    dates: new Map(Object.entries(data.holidays)),
    weekday: data.settings.holiday_weekday,
  };
}

export function timelineContext(
  hass: HomeAssistant | undefined,
  data: CardState | undefined,
  scheme: Scheme,
  width: number,
): TimelineContext {
  return {
    now: nowHA(),
    scheme,
    width,
    holidays: holidayRule(data),
    presetTemps: (e) => (hass ? presetTemperatures(hass, e) : {}),
    // a room without a plan or with a paused plan is never lowered (engine.resolve)
    absences: (e) => (data?.rooms[e]?.enabled ? data.absences : null),
    // boost and manual changes rank above a planned absence (engine.resolve)
    override: (e) => {
      const decision = data?.decisions[e];
      return decision?.status === "boost" || decision?.status === "manual"
        ? { until: decision.until }
        : null;
    },
  };
}
