/** Recorder history of a few entities for a time window ending now, kept current. */

import type { ReactiveControllerHost } from "lit";
import type { HomeAssistant } from "./hass";
import type { HistoryRow } from "./stats-calc";

export const HISTORY_REFRESH_MS = 5 * 60000;

export interface History {
  /** null: could not be read */
  rows: Record<string, HistoryRow[] | undefined> | null;
}

export class HistoryLoader {
  /** the last answer (undefined: none yet) */
  data?: History;
  private request: { scope: string; trigger: unknown; at: number; failed: boolean } | null = null;

  constructor(private readonly host: ReactiveControllerHost) {}

  /**
   * To be called from `updated`. Asks again for other entities or another window, after
   * a while, and when `trigger` changes; after an error only the first two help, or time.
   */
  ensure(
    hass: HomeAssistant,
    entityIds: readonly string[],
    windowMs: number,
    trigger: unknown,
  ): void {
    const scope = `${windowMs} ${entityIds.join()}`;
    const last = this.request;
    if (
      last?.scope === scope &&
      Date.now() - last.at < HISTORY_REFRESH_MS &&
      (last.failed || last.trigger === trigger)
    )
      return;
    void this.load(hass, entityIds, windowMs, { scope, trigger, at: Date.now(), failed: false });
  }

  private async load(
    hass: HomeAssistant,
    entityIds: readonly string[],
    windowMs: number,
    request: NonNullable<HistoryLoader["request"]>,
  ): Promise<void> {
    this.request = request;
    let rows: History["rows"] = null;
    try {
      rows = await hass.callWS<Record<string, HistoryRow[] | undefined>>({
        type: "history/history_during_period",
        start_time: new Date(request.at - windowMs).toISOString(),
        end_time: new Date(request.at).toISOString(),
        entity_ids: entityIds,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
    } catch (err) {
      request.failed = true;
      console.warn("Heizplan: history not available", err);
    }
    // an older answer must not replace a newer one
    if (this.request !== request) return;
    this.data = { rows };
    this.host.requestUpdate();
  }
}
