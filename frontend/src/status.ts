/**
 * What the head of a room says about its status: a view model computed from
 * the integration's decision (`Decision.status` and friends), so that the
 * card only renders what the backend decided. Pure; no DOM, no Lit.
 */

import { slotLabel } from "./format";
import { runningAbsence } from "./plan";
import { dayDiff, DAYS, hhmmOf, isoDate, parseStamp, sinceLabel, toHA, weekday } from "./time";
import type { HassEntity } from "./hass";
import { UNAVAILABLE_STATES, type CardState, type Decision, type Slot } from "./types";

/** Badge of a room without a stored plan: the card shows the default template, nothing is controlled. */
export const NO_PLAN = "Vorlage – nicht aktiv";

export type BadgeKind = "offline" | "muted" | "boost" | "hand" | "away";

export interface StatusView {
  badge?: {
    kind: BadgeKind;
    text: string;
    /** mdi icon name */
    icon?: string;
    /** longer explanation (tooltip) */
    hint?: string;
  };
  /** label of the button that ends the manual change or boost */
  reset?: string;
  /** the target that applies now (plan, planned absence) */
  current?: { slot: Slot | null; label: string };
  /** what comes next (plan only), e.g. "ab 22:00 17,0°" */
  next?: string;
  /** a note below the badge, e.g. that a running absence waits behind a manual change */
  note?: string;
}

/** A target of the integration (a temperature or a preset) as a slot. */
export function targetSlot(target: number | string | null | undefined): Slot | null {
  if (target === null || target === undefined) return null;
  return typeof target === "number" ? { t: "00:00", temp: target } : { t: "00:00", preset: target };
}

export interface StatusContext {
  /** a plan is stored for the room (without one the card shows the template: NO_PLAN) */
  hasPlan: boolean;
  /** since when the thermostat is unreachable (ISO), if known */
  offlineSince?: string | undefined;
  /**
   * Since when the thermostat's own state is unavailable (ISO). The
   * integration only tracks rooms with a plan; for a room without one this
   * still shows that the thermostat cannot be reached.
   */
  unavailableSince?: string | undefined;
  /** end of the planned absence that is running now (local stamp), if any */
  absenceEnd?: string | undefined;
  now: Date;
  presetTemps: Record<string, number>;
}

/** The context of a room's status, the same for the card and the tile feature. */
export function statusContext(
  data: CardState,
  thermostat: HassEntity,
  entityId: string,
  now: Date,
  presetTemps: Record<string, number>,
): StatusContext {
  return {
    hasPlan: !!data.rooms[entityId],
    offlineSince: data.thermostats_offline[entityId],
    unavailableSince: UNAVAILABLE_STATES.includes(thermostat.state)
      ? thermostat.last_changed
      : undefined,
    absenceEnd: runningAbsence(data.absences, now)?.end,
    now,
    presetTemps,
  };
}

/** "bis 08:30" or "bis Mi 08:30" (another day). */
export function untilLabel(until: string, now: Date): string {
  const end = toHA(until);
  const day = isoDate(end) === isoDate(now) ? "" : `${DAYS[weekday(end)]} `;
  return `bis ${day}${hhmmOf(until)}`;
}

function offlineView(since: string, now: Date): StatusView {
  return {
    badge: {
      kind: "offline",
      icon: "alert",
      text: `offline seit ${sinceLabel(since, now)}`,
      hint: "Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist.",
    },
  };
}

/** "bis Mo 18:00" or "bis 18:00" of a local stamp (a planned absence's end). */
function stampUntil(stamp: string, now: Date): string {
  const end = parseStamp(stamp);
  const day = isoDate(end) === isoDate(now) ? "" : `${DAYS[weekday(end)]} `;
  return `bis ${day}${stamp.slice(11, 16)}`;
}

/**
 * A boost or manual change ranks above a planned absence: while one is running
 * the room does not follow it. Say when it applies again.
 */
function absenceNote(until: string | null, ctx: StatusContext): string | undefined {
  if (!ctx.absenceEnd) return undefined;
  return until === null
    ? "Geplante Abwesenheit gilt erst nach „Manuell beenden“"
    : `danach geplante Abwesenheit ${stampUntil(ctx.absenceEnd, ctx.now)}`;
}

export function describeStatus(decision: Decision | undefined, ctx: StatusContext): StatusView {
  const { now, presetTemps } = ctx;
  if ((!decision || decision.status === "no_plan") && ctx.unavailableSince) {
    return offlineView(ctx.unavailableSince, now);
  }
  if (!decision) {
    return ctx.hasPlan ? {} : { badge: { kind: "muted", text: NO_PLAN } };
  }
  switch (decision.status) {
    case "offline":
      return offlineView(ctx.offlineSince ?? decision.timestamp, now);
    case "no_plan":
      return { badge: { kind: "muted", text: NO_PLAN } };
    case "paused":
      return { badge: { kind: "muted", text: "pausiert" } };
    case "boost":
      return {
        note: absenceNote(decision.until, ctx),
        badge: {
          kind: "boost",
          icon: "rocket-launch",
          text: `Boost bis ${hhmmOf(decision.until ?? "")}`,
        },
        reset: "Boost beenden",
      };
    case "manual":
      return {
        note: absenceNote(decision.until, ctx),
        badge: {
          kind: "hand",
          icon: "hand-back-right",
          text:
            decision.until === null
              ? "Manuell, ohne Ende"
              : `Manuell ${untilLabel(decision.until, now)}`,
        },
        reset: "Manuell beenden",
      };
    case "absence": {
      const slot = targetSlot(decision.target);
      return {
        badge: {
          kind: "away",
          icon: "bag-suitcase",
          text: decision.until ? untilLabel(decision.until, now) : "Geplante Abwesenheit",
        },
        current: { slot, label: slotLabel(slot, presetTemps) },
      };
    }
    case "away":
      return { badge: { kind: "away", text: "Abwesend" } };
    case "plan": {
      const slot = targetSlot(decision.target);
      const view: StatusView = { current: { slot, label: slotLabel(slot, presetTemps) } };
      if (decision.next_at) {
        const at = toHA(decision.next_at);
        const when = dayDiff(at, now) > 0 ? `${DAYS[weekday(at)]} ` : "ab ";
        view.next = `${when}${hhmmOf(decision.next_at)} ${slotLabel(targetSlot(decision.next_target), presetTemps)}`;
      }
      return view;
    }
  }
}

const STATUS_NAMES: Record<string, string> = {
  plan: "Plan",
  manual: "Manuell",
  boost: "Boost",
  absence: "Geplante Abwesenheit",
  away: "Abwesend",
  offline: "offline",
  paused: "Pausiert",
  no_plan: "Kein Plan",
};

/** "Plan", "Manuell", "Boost" … for the status of a room. */
export const statusName = (status: string): string => STATUS_NAMES[status] ?? status;
