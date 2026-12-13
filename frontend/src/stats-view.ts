/** Heating time of the last 7 days (bars) for an opened room. */

import { html, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { errorText } from "./api";
import { icon } from "./components";
import { activeColor } from "./colors";
import { heatingPerDay, lastSevenDays, loadHistory } from "./stats-calc";
import { DAYS, DAYS_LONG, dShort, fmtDur, weekday } from "./time";

const REFRESH_MS = 10 * 60 * 1000;
const HOUR = 3600 * 1000;

/**
 * Load the history of a room whose fold is open (from `updated`, never while
 * rendering): today for the "Heute" view, 7 days only once that range is chosen.
 */
export function ensureStats(card: HeizplanCard, entityId: string): void {
  const entry = card.stats[entityId];
  const range = card.chartRange[entityId] ?? "today";
  const covers = entry?.range === "7d" || entry?.range === range;
  if (!card.hass || (entry && (entry.loading || (covers && Date.now() - entry.at < REFRESH_MS))))
    return;
  card.stats[entityId] = { ...entry, loading: true, at: entry?.at ?? 0 };
  const now = Date.now();
  loadHistory(card.hass, entityId, now, range).then(
    ({ rows, start }) => {
      card.stats[entityId] = {
        loading: false,
        at: Date.now(),
        range,
        history: rows,
        stats: heatingPerDay(rows, start, now),
      };
      card.requestUpdate();
    },
    (err: unknown) => {
      card.stats[entityId] = { loading: false, at: Date.now(), error: errorText(err) };
      card.requestUpdate();
    },
  );
}

export function renderStats(card: HeizplanCard, entityId: string): TemplateResult {
  const entry = card.stats[entityId];
  if (entry?.error)
    return html`<div class="stats sub">
      ${icon("fire")} Heizdauer nicht verfügbar (${entry.error})
    </div>`;
  const stats = entry?.stats;
  const range = card.chartRange[entityId] ?? "today";
  if (!stats || (range === "7d" && entry.range !== "7d"))
    return html`<div class="stats sub">${icon("fire")} Heizdauer wird geladen …</div>`;
  if (!stats.rows) {
    return html`<div class="stats sub">
      ${icon("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;
  }
  const days = lastSevenDays(stats, card.now);
  if (range === "today") {
    return html`<div class="stats">
      <div class="stxt">
        ${icon("fire")} Heizdauer heute <b>${fmtDur(days[days.length - 1]?.ms ?? 0)}</b>
      </div>
    </div>`;
  }
  const max = Math.max(...days.map((d) => d.ms), HOUR);
  const sum = days.reduce((a, d) => a + d.ms, 0);
  const color = activeColor({ t: "00:00", temp: 22 }, card.scheme);
  const today = days[days.length - 1]?.ms ?? 0;
  return html`<div class="stats">
    <div class="stxt">
      ${icon("fire")} Heizdauer heute <b>${fmtDur(today)}</b> · 7 Tage <b>${fmtDur(sum)}</b>
      <span class="sub">(Ø ${fmtDur(sum / 7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${days.map((d, i) => {
        const height = Math.round((d.ms / max) * 100);
        return html`<div
          class="sbar"
          title="${DAYS_LONG[weekday(d.date)]}, ${dShort(d.date)}: ${fmtDur(d.ms)}"
        >
          <div
            class="sfill ${i === 6 ? "today" : ""}"
            style="height:${Math.max(height, d.ms ? 4 : 0)}%;background:${color}"
          ></div>
          <span>${DAYS[weekday(d.date)]}</span>
        </div>`;
      })}
    </div>
  </div>`;
}
