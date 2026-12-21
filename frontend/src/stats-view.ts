/** Heating time of the last 7 days (bars) for an opened room. */

import { html, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { errorText } from "./api";
import { icon } from "./components";
import { heatingPerDay, lastSevenDays, loadHistory } from "./stats-calc";
import { fmtDur } from "./time";

const REFRESH_MS = 10 * 60 * 1000;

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
      // range and time stay: the next attempt waits REFRESH_MS instead of following each render
      card.stats[entityId] = { loading: false, at: Date.now(), range, error: errorText(err) };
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
  const sum = days.reduce((a, d) => a + d.ms, 0);
  const today = days[days.length - 1]?.ms ?? 0;
  return html`<div class="stats">
    <div class="stxt">
      ${icon("fire")} Heizdauer heute <b>${fmtDur(today)}</b> · 7 Tage <b>${fmtDur(sum)}</b>
      <span class="sub">(Ø ${fmtDur(sum / 7)}/Tag)</span>
    </div>
  </div>`;
}
