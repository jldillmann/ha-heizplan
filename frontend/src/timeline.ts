/**
 * 24 h timeline of a day: coloured segments (active one saturated), planned
 * absences on top and the "now" line. The dashed 3 h grid of the week view is
 * drawn once over all rows (week.ts), not per bar.
 */

import { html, nothing, type TemplateResult } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { activeColor, isLightText, slotColor, textOn, type Scheme } from "./colors";
import { icon } from "./components";
import {
  compactTemp,
  ICON_WIDTH,
  fitsPart,
  fmt,
  isPreset,
  labelParts,
  presetName,
  slotLabel,
  type LabelPart,
} from "./format";
import { absenceOnDay, absenceTemp, segments, upcomingAbsences, type HolidayRule } from "./plan";
import { fromMin, localStamp, minutesOf, toHA } from "./time";
import type { Absence, RoomPlan } from "./types";

/** later than any stamp */
const NEVER = "9999-12-31T23:59";
const pct = (minutes: number): string => `${(minutes / 1440) * 100}%`;

/** Pixel width of the bar (labels are chosen to fit). */
export const barWidth = (cardWidth: number): number =>
  Math.max(200, cardWidth - (cardWidth < 560 ? 76 : 110));

export interface BarOptions {
  /** today's bar: mark the active segment and draw the now line */
  live: boolean;
  /** taller bar of the week view (segment labels, no hour ruler of its own) */
  big: boolean;
  /** write the temperature into the segments (default); off for thin bars */
  labels?: boolean;
}

/**
 * What a bar needs to be drawn: the card provides it, tests and other
 * consumers can pass a plain object.
 */
export interface TimelineContext {
  now: Date;
  scheme: Scheme;
  /** width of the card in px */
  width: number;
  holidays: HolidayRule;
  /** preset name -> temperature of a room */
  presetTemps(entityId: string): Record<string, number>;
  /** planned absences, null for a room without a plan or with a paused plan */
  absences(entityId: string): Absence[] | null;
  /** a boost or manual change that holds the room above planned absences (end as ISO, null: no end) */
  override?(entityId: string): { until: string | null } | null;
}

interface Span {
  from: number;
  to: number;
}

/** Spans of `from`..`to` that no cover touches (covers sorted and merged). */
export function uncovered(from: number, to: number, covers: readonly Span[]): Span[] {
  const out: Span[] = [];
  let start = from;
  for (const c of covers) {
    if (c.to <= start || c.from >= to) continue;
    if (c.from > start) out.push({ from: start, to: c.from });
    start = Math.max(start, c.to);
  }
  if (start < to) out.push({ from: start, to });
  return out;
}

/** Union of the spans, sorted. */
function merge(spans: readonly Span[]): Span[] {
  const out: Span[] = [];
  for (const s of [...spans].sort((x, y) => x.from - y.from)) {
    const last = out[out.length - 1];
    if (last && s.from <= last.to) last.to = Math.max(last.to, s.to);
    else out.push({ ...s });
  }
  return out;
}

/**
 * Planned absences that reach `date`, with the part of the day they cover, as
 * they really apply: while a boost or manual change holds the room (it ranks
 * above an absence in the integration), the time from now until its end is cut
 * out (all of the future when it has no end). The returned absences are
 * the remaining pieces, so a part before the override still shows.
 */
export function effectiveAbsences(
  ctx: TimelineContext,
  entityId: string,
  date: Date,
): { absence: Absence; part: Span }[] {
  const override = ctx.override?.(entityId) ?? null;
  const from = localStamp(ctx.now);
  const to = override ? (override.until ? localStamp(toHA(override.until)) : NEVER) : "";
  return upcomingAbsences(ctx.absences(entityId) ?? [], ctx.now).flatMap((absence) => {
    const pieces = override
      ? [
          { ...absence, end: absence.end < from ? absence.end : from },
          { ...absence, start: absence.start > to ? absence.start : to },
        ].filter((p) => p.start < p.end)
      : [absence];
    return pieces.flatMap((piece) => {
      const part = absenceOnDay(piece, date);
      return part ? [{ absence: piece, part }] : [];
    });
  });
}

const degrees = (t: number): string => `${Number.isInteger(t) ? t : fmt(t)} Grad`.replace(".", ",");

/**
 * The timeline of a day as a sentence for screen readers: "Heute: bis 06:00
 * Schlafen 17 Grad, bis 08:30 21 Grad, ab 22:00 …".
 */
export function describeDay(
  ctx: TimelineContext,
  entityId: string,
  plan: RoomPlan,
  date: Date,
  title: string,
): string {
  const temps = ctx.presetTemps(entityId);
  const segs = segments(plan, date, ctx.holidays);
  const parts = segs.map((seg, i) => {
    const slot = seg.slot;
    const what = !slot
      ? "ohne Vorgabe"
      : isPreset(slot)
        ? `${presetName(slot.preset)}${temps[slot.preset] !== undefined ? ` ${degrees(temps[slot.preset] as number)}` : ""}`
        : degrees(slot.temp);
    return i === segs.length - 1 && segs.length > 1
      ? `ab ${fromMin(seg.from)} ${what}`
      : `bis ${seg.to === 1440 ? "24:00" : fromMin(seg.to)} ${what}`;
  });
  const away = effectiveAbsences(ctx, entityId, date).map(
    ({ absence, part }) =>
      `geplante Abwesenheit${absence.name ? ` ${absence.name}` : ""} von ${fromMin(part.from)} bis ${part.to === 1440 ? "24:00" : fromMin(part.to)}, ${degrees(absenceTemp(absence, entityId))}`,
  );
  return `${title}: ${[...parts, ...away].join(", ")}.`;
}

function labelContent(part: LabelPart): TemplateResult {
  return html`${part.icon ? icon(part.icon) : nothing}${part.text ? html`<b>${part.text}</b>` : nothing}`;
}

export function renderBar(
  ctx: TimelineContext,
  entityId: string,
  plan: RoomPlan,
  date: Date,
  { live, big, labels = true }: BarOptions,
): TemplateResult {
  const now = ctx.now;
  const nowMin = minutesOf(now);
  const scheme = ctx.scheme;
  const temps = ctx.presetTemps(entityId);
  const px = barWidth(ctx.width);
  const absences = effectiveAbsences(ctx, entityId, date);
  const covers = merge(absences.map((a) => a.part));
  const stamp = localStamp(now);
  const absenceNow =
    live && absences.some((a) => a.absence.start <= stamp && stamp < a.absence.end);

  const segs = segments(plan, date, ctx.holidays).map((seg) => {
    const widthPct = ((seg.to - seg.from) / 1440) * 100;
    const label = slotLabel(seg.slot, temps);
    const current = live && !absenceNow && nowMin >= seg.from && nowMin < seg.to;
    // under a planned absence the plan's labels stay hidden: the widest visible part carries it
    const visible = labels
      ? uncovered(seg.from, seg.to, covers).sort((x, y) => y.to - y.from - (x.to - x.from))[0]
      : undefined;
    const visiblePx = visible ? ((visible.to - visible.from) / 1440) * px : 0;
    const part = visible
      ? labelParts(seg.slot, temps).find((p) => fitsPart(p, visiblePx))
      : undefined;
    const partial = visible && (visible.from !== seg.from || visible.to !== seg.to);
    const bg = current && seg.slot ? activeColor(seg.slot, scheme) : slotColor(seg.slot, scheme);
    const fg = textOn(bg);
    const classes = [
      "seg",
      seg.slot ? "" : "none",
      isLightText(fg) ? "" : "dark",
      live ? (current ? "cur" : "rest") : "",
    ].join(" ");
    const to = seg.to === 1440 ? "24:00" : fromMin(seg.to);
    const labelStyle =
      visible && partial
        ? `left:${((visible.from - seg.from) / (seg.to - seg.from)) * 100}%;width:${((visible.to - visible.from) / (seg.to - seg.from)) * 100}%`
        : "";
    return html`<div
      class=${classes}
      style=${styleMap({ left: pct(seg.from), width: `${widthPct}%`, background: bg, color: fg })}
      title="${fromMin(seg.from)}–${to} · ${label}${current ? " (jetzt)" : ""}"
    >
      ${part ? html`<span class="sl ${partial ? "part" : ""}" style=${labelStyle || nothing}>${labelContent(part)}</span>` : nothing}
    </div>`;
  });

  const overlays = absences.map(({ absence, part }) => {
    const widthPct = ((part.to - part.from) / 1440) * 100;
    const t = absenceTemp(absence, entityId);
    const active = live && absence.start <= stamp && stamp < absence.end;
    const bg = active
      ? activeColor({ t: "00:00", temp: t }, scheme)
      : slotColor({ t: "00:00", temp: t }, scheme);
    const fg = textOn(bg);
    const text = compactTemp(t);
    const wide =
      labels && ((part.to - part.from) / 1440) * px >= text.length * 6.6 + ICON_WIDTH + 12;
    return html`<div
      class="seg uov ${isLightText(fg) ? "" : "dark"} ${active ? "cur" : ""}"
      style=${styleMap({ left: pct(part.from), width: `${widthPct}%`, backgroundColor: bg, color: fg })}
      title="${absence.name || "Geplante Abwesenheit"} · ${fmt(t)} °C"
    >
      ${wide ? html`<span class="sl">${icon("bag-suitcase")}<b>${text}</b></span>` : nothing}
    </div>`;
  });

  return html`<div class="bar ${live ? "live" : ""} ${big ? "big" : ""}">
    <div class="segs">${segs}${overlays}</div>
    ${live ? html`<div class="now" style="left:${pct(nowMin)}"></div>` : nothing}
  </div>`;
}

/** Hour ruler (every 3 h; the odd labels are hidden on phones). */
export function renderTicks(): TemplateResult {
  return html`<div class="ticks2" aria-hidden="true">
    ${Array.from(
      { length: 9 },
      (_, i) =>
        html`<span class="${i % 2 ? "minor" : ""}" style="left:${(i / 8) * 100}%">${i * 3}</span>`,
    )}
  </div>`;
}
