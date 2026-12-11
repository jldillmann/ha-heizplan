/**
 * 24 h timeline of a day: coloured segments (active one saturated), planned
 * absences on top, a dashed 3 h grid and the "now" line.
 */

import { html, nothing, type TemplateResult } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import type { HeizplanCard } from "./card";
import { activeColor, slotColor, textOn } from "./colors";
import { fits, fmt, isPreset, labelVariants, slotLabel } from "./format";
import { absenceOnDay, absenceTemp, segments, upcomingAbsences } from "./plan";
import { fromMin, localStamp, minutesOf, pad } from "./time";
import type { RoomPlan } from "./types";

const pct = (minutes: number): string => `${(minutes / 1440) * 100}%`;
const GRID_HOURS = [3, 6, 9, 12, 15, 18, 21];

/** Pixel width of the bar (labels are chosen to fit). */
export const barWidth = (cardWidth: number): number =>
  Math.max(200, cardWidth - (cardWidth < 560 ? 76 : 110));

export interface BarOptions {
  /** today's bar: mark the active segment and draw the now line */
  live: boolean;
  /** big bar of the week view (times and grid) */
  grid: boolean;
}

export function renderBar(
  card: HeizplanCard,
  entityId: string,
  plan: RoomPlan,
  date: Date,
  { live, grid }: BarOptions,
): TemplateResult {
  const now = card.now;
  const nowMin = minutesOf(now);
  const scheme = card.scheme;
  const temps = card.presetTemps(entityId);
  const px = barWidth(card.width);
  const stored = !!card.data?.rooms[entityId];
  const absences = stored ? upcomingAbsences(card.data?.absences ?? [], now) : [];
  const stamp = localStamp(now);
  const absenceNow = live && absences.some((a) => a.start <= stamp && stamp < a.end);

  const segs = segments(plan, date, card.holidays).map((seg) => {
    const widthPct = ((seg.to - seg.from) / 1440) * 100;
    const segPx = (widthPct / 100) * px;
    const label = slotLabel(seg.slot, temps);
    const current = live && !absenceNow && nowMin >= seg.from && nowMin < seg.to;
    const text = labelVariants(seg.slot, temps).find((t) => fits(t, segPx)) ?? "";
    const time = seg.from > 0 && grid && fits("00:00", segPx, 5.6) ? fromMin(seg.from) : "";
    const bg = current && seg.slot ? activeColor(seg.slot, scheme) : slotColor(seg.slot, scheme);
    const fg = textOn(bg);
    const classes = [
      "seg",
      seg.slot ? "" : "none",
      seg.slot && isPreset(seg.slot) ? "pre" : "",
      fg === "#fff" ? "" : "dark",
      live ? (current ? "cur" : "rest") : "",
    ].join(" ");
    const to = seg.to === 1440 ? "24:00" : fromMin(seg.to);
    return html`<div
      class=${classes}
      style=${styleMap({ left: pct(seg.from), width: `${widthPct}%`, background: bg, color: fg })}
      title="${fromMin(seg.from)}–${to} · ${label}${current ? " (jetzt)" : ""}"
    >
      ${
        text
          ? html`<span class="sl"
              >${time ? html`<small>${time}</small>` : nothing}<b>${text}</b></span
            >`
          : nothing
      }
    </div>`;
  });

  const overlays = absences.map((absence) => {
    const part = absenceOnDay(absence, date);
    if (!part) return nothing;
    const widthPct = ((part.to - part.from) / 1440) * 100;
    const t = absenceTemp(absence, entityId);
    const active = live && absence.start <= stamp && stamp < absence.end;
    const bg = active
      ? activeColor({ t: "00:00", temp: t }, scheme)
      : slotColor({ t: "00:00", temp: t }, scheme);
    const fg = textOn(bg);
    return html`<div
      class="seg uov ${fg === "#fff" ? "" : "dark"} ${active ? "cur" : ""}"
      style=${styleMap({ left: pct(part.from), width: `${widthPct}%`, backgroundColor: bg, color: fg })}
      title="🧳 ${absence.name || "Abwesenheit"} · ${fmt(t)} °C"
    >
      ${widthPct > 9 ? html`<span>🧳 ${fmt(t)}°</span>` : nothing}
    </div>`;
  });

  return html`<div class="bar ${live ? "live" : ""} ${grid ? "big" : ""}">
    ${segs}${overlays}
    ${
      grid
        ? GRID_HOURS.map(
            (h) => html`<i class="gl ${h % 6 ? "" : "maj"}" style="left:${(h / 24) * 100}%"></i>`,
          )
        : nothing
    }
    ${live ? html`<div class="now" style="left:${pct(nowMin)}"></div>` : nothing}
  </div>`;
}

/** Hour ruler above and below the week (every 3 h, odd ones hidden on phones). */
export function renderRuler(top: boolean): TemplateResult {
  return html`<div class="row ruler ${top ? "top" : ""}">
    <span class="dn"></span>
    <div class="ticks2">
      ${Array.from(
        { length: 9 },
        (_, i) =>
          html`<span class="${i % 2 ? "minor" : ""}" style="left:${(i / 8) * 100}%"
            >${pad(i * 3)}</span
          >`,
      )}
    </div>
  </div>`;
}
