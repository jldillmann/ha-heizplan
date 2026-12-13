/** "Verlauf Soll/Ist": the chart and the heating time of the last days. */

import { html, nothing, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { plannedSpans } from "./chart-data";
import "./chart-element";
import { dayStart } from "./stats-calc";
import { renderStats } from "./stats-view";

export function renderHistory(card: HeizplanCard, entityId: string): TemplateResult {
  const entry = card.stats[entityId];
  const now = Date.now();
  let chart: TemplateResult | typeof nothing = html`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;
  if (entry?.error) chart = nothing;
  else if (entry?.stats && entry.history) {
    const planned = plannedSpans(
      card.stored(entityId),
      card.now,
      dayStart(now),
      card.holidays,
      card.presetTemps(entityId),
      now,
      Number.MAX_SAFE_INTEGER,
    );
    chart = html`<heizplan-chart
      .history=${entry.history}
      .range=${card.chartRange[entityId] ?? "today"}
      .planned=${planned}
      .width=${card.width - 52}
      @range-change=${(e: CustomEvent<"today" | "7d">) => {
        card.chartRange[entityId] = e.detail;
        card.requestUpdate();
      }}
    ></heizplan-chart>`;
  }
  return html`${chart}${renderStats(card, entityId)}`;
}
