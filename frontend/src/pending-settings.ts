/**
 * Settings pressed in the card and not reported back yet: shown at once, written
 * together, and dropped again when the write fails (like −/+ of manual.ts).
 */

import { DEBOUNCE_MS, HOLD_MS } from "./manual";
import type { Settings } from "./types";

export interface PendingHost {
  data?: { settings: Settings } | undefined;
  api: { setSettings(values: Partial<Settings>): Promise<unknown> };
  run(action: () => Promise<unknown>): Promise<boolean>;
  requestUpdate(): void;
}

type Key = keyof Settings;

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export class PendingSettings {
  private readonly values = new Map<Key, unknown>();
  /** keys whose value is not sent yet */
  private readonly unsent = new Set<Key>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** writes of a key that have not returned yet */
  private readonly writing = new Map<Key, number>();

  constructor(private readonly host: PendingHost) {}

  apply(settings: Settings): Settings {
    return this.values.size ? { ...settings, ...Object.fromEntries(this.values) } : settings;
  }

  /** Show `values` now and write them, `later` when no further press follows. */
  set(values: Partial<Settings>, later = false): void {
    for (const [key, value] of Object.entries(values) as [Key, unknown][]) {
      this.values.set(key, value);
      this.unsent.add(key);
    }
    clearTimeout(this.timer);
    if (later) this.timer = setTimeout(() => void this.send(), DEBOUNCE_MS);
    else void this.send();
    this.host.requestUpdate();
  }

  private async send(): Promise<void> {
    const sent = [...this.unsent].map((key) => [key, this.values.get(key)] as const);
    this.unsent.clear();
    if (!sent.length) return;
    const count = (by: number): void => {
      for (const [key] of sent) this.writing.set(key, (this.writing.get(key) ?? 0) + by);
    };
    count(1);
    const ok = await this.host.run(() => this.host.api.setSettings(Object.fromEntries(sent)));
    count(-1);
    // a value pressed again meanwhile is left to its own write
    const current = ([key, value]: readonly [Key, unknown]): boolean =>
      !this.unsent.has(key) && !this.writing.get(key) && this.values.get(key) === value;
    const forget = (entries: typeof sent): void => {
      for (const [key] of entries.filter(current)) this.values.delete(key);
      this.host.requestUpdate();
    };
    if (!ok) forget(sent);
    else {
      this.sync();
      // never reported (changed again elsewhere): show the stored value after a while
      setTimeout(() => {
        forget(sent);
      }, HOLD_MS);
    }
  }

  /** New state of the integration: what it reports is not pending any more. */
  sync(): void {
    const settings = this.host.data?.settings;
    for (const [key, value] of this.values) {
      // while a write runs, the reported value may be the one before it
      if (this.unsent.has(key) || this.writing.get(key)) continue;
      if (same(settings?.[key], value)) this.values.delete(key);
    }
  }

  /** The card leaves the page: write what is still waiting. */
  flush(): void {
    clearTimeout(this.timer);
    void this.send();
  }
}
