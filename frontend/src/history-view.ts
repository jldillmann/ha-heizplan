/** "Verlauf Soll/Ist": heating time of the last days (the chart follows). */

import { type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import { renderStats } from "./stats-view";

export function renderHistory(card: HeizplanCard, entityId: string): TemplateResult {
  return renderStats(card, entityId);
}
