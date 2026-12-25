/** Recorder history of a few entities for a time window ending now, kept current. */

import type { ReactiveControllerHost } from "lit";
import type { HomeAssistant } from "./hass";
import type { HistoryRow } from "./stats-calc";

export const HISTORY_REFRESH_MS = 5 * 60000;
/** asked for again with each continuation: the recorder writes with a delay */
export const HISTORY_OVERLAP_MS = 60000;

type Rows = Record<string, HistoryRow[] | undefined>;

export interface History {
  /** the window asked for */
  windowMs: number;
  /** entities and window */
  scope: string;
  /** the rows reach until this time */
  end: number;
  /** null: could not be read */
  rows: Rows | null;
}

/**
 * The rows of an earlier answer continued by those from `start` on, without what has left
 * the window beginning at `from` (the last row before it stays: the state at `from`).
 * The first row of an answer is the state at `start`, no change: left out when it only
 * repeats the last one, or it would hide a newer live state the recorder does not have yet.
 */
function continueRows(previous: Rows, next: Rows, start: number, from: number): Rows {
  const result: Rows = {};
  for (const entity of new Set([...Object.keys(previous), ...Object.keys(next)])) {
    const added = next[entity];
    const kept = previous[entity] ?? [];
    let rows = kept;
    if (added?.length) {
      const before = kept.filter((r) => (r.lu ?? 0) * 1000 < start);
      const repeated = before.length && added[0]?.s === before[before.length - 1]?.s;
      rows = [...before, ...(repeated ? added.slice(1) : added)];
    }
    let first = 0;
    while ((rows[first + 1]?.lu ?? Infinity) * 1000 <= from) first += 1;
    result[entity] = rows.slice(first);
  }
  return result;
}

export class HistoryLoader {
  /** the last answer (undefined: none yet) */
  data?: History;
  private request: { scope: string; trigger: unknown; at: number; failed: boolean } | null = null;

  constructor(private readonly host: ReactiveControllerHost) {}

  /**
   * To be called from `updated`. Only the first answer for some entities and a window is
   * the whole window, later ones continue it. Asks again for other entities or another window, after
   * `refreshMs`, and when `trigger` changes; after an error only the first two help, or time.
   */
  ensure(
    hass: HomeAssistant,
    entityIds: readonly string[],
    windowMs: number,
    trigger: unknown,
    refreshMs = HISTORY_REFRESH_MS,
  ): void {
    const scope = `${windowMs} ${entityIds.join()}`;
    const last = this.request;
    if (
      last?.scope === scope &&
      Date.now() - last.at < refreshMs &&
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
    const { scope, at } = request;
    const from = at - windowMs;
    const base = this.data?.scope === scope && this.data.rows ? this.data : undefined;
    const start = base ? Math.max(from, base.end - HISTORY_OVERLAP_MS) : from;
    let data: History;
    try {
      const result = await hass.callWS<Rows>({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(),
        end_time: new Date(at).toISOString(),
        entity_ids: entityIds,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const rows = base?.rows ? continueRows(base.rows, result, start, from) : result;
      data = { windowMs, scope, end: at, rows };
    } catch (err) {
      request.failed = true;
      console.warn("Heizplan: history not available", err);
      // a failed continuation keeps what there is
      data = base ?? { windowMs, scope, end: at, rows: null };
    }
    // an older answer must not replace a newer one
    if (this.request !== request) return;
    this.data = data;
    this.host.requestUpdate();
  }
}
