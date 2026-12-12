/** "Verlauf Soll/Ist": the chart and the heating time of the last days. */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { renderChart } from "./chart-view";
import { renderStats } from "./stats-view";

export function renderHistory(card: HeizplanCard, entityId: string): TemplateResult {
  const entry = card.stats[entityId];
  const chart = entry?.stats
    ? renderChart(card, entityId, entry.stats.history, card.width - 52)
    : entry?.error
      ? nothing
      : html`<div class="stats sub">Verlauf wird geladen …</div>`;
  return html`${chart}${renderStats(card, entityId)}`;
}
