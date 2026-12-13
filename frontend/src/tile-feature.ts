/**
 * Tile card feature `custom:heizplan-timeline`: the plan of a climate entity
 * as a timeline bar with the now line, the next switching point and the
 * status. Uses the shared HeizplanStore (one subscription per connection).
 */

import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { schemeOf } from "./colors";
import { icon } from "./components";
import type { HomeAssistant } from "./hass";
import { normPlan } from "./plan";
import { timelineContext } from "./room-context";
import { storeFor, type StoreSnapshot } from "./store";
import { describeStatus, statusContext, statusName } from "./status";
import { cardStyles } from "./styles";
import { renderBar } from "./timeline";
import { everyMinute, pad, setTimeZone } from "./time";
import type { CardState } from "./types";

import { FEATURE_TYPE, type FeatureContext } from "./feature-support";

export { FEATURE_TYPE };

interface FeatureConfig {
  type: string;
  farbschema?: string;
}

export class HeizplanTimelineFeature extends LitElement {
  static override styles = [
    cardStyles,
    css`
      /* a tile feature has the height --feature-height (42 px): a thin bar and one line of text */
      :host {
        display: flex;
        flex-direction: column;
        justify-content: center;
        box-sizing: border-box;
        height: var(--feature-height, 42px);
        padding: 0;
      }
      :host([empty]) {
        display: none;
      }
      .tf {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .tf .mini {
        margin: 0;
        cursor: default;
      }
      .tf .bar {
        height: 8px;
        border-radius: var(--hp-r-xs);
      }
      .tf .meta {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: var(--hp-fs-s);
        line-height: 1.2;
        color: var(--hp-text-2);
        white-space: nowrap;
      }
      .tf .meta span {
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  static override get properties() {
    return {
      hass: { attribute: false },
      context: { attribute: false },
      config: { state: true },
      data: { state: true },
    };
  }

  hass?: HomeAssistant;
  context?: FeatureContext;
  config: FeatureConfig = { type: `custom:${FEATURE_TYPE}` };
  data?: CardState;

  private unsubscribe: (() => void) | null = null;
  private seenState: unknown;
  private shown = false;
  private stopClock: (() => void) | undefined;

  static getStubConfig(): FeatureConfig {
    return { type: `custom:${FEATURE_TYPE}` };
  }

  setConfig(config: FeatureConfig): void {
    this.config = config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // the now line moves once a minute
    this.stopClock = everyMinute(() => {
      this.requestUpdate();
    });
    this.subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopClock?.();
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      setTimeZone(this.hass.config.time_zone);
      storeFor(this.hass); // hands the newest hass to the shared store
      this.subscribe();
    }
  }

  private subscribe(): void {
    if (this.unsubscribe || !this.hass || !this.isConnected) return;
    this.unsubscribe = storeFor(this.hass).subscribe((snapshot: StoreSnapshot) => {
      this.data = snapshot.state;
    });
  }

  /** Redraw only when the thermostat's own state or the plan data changed (not on every state of HA). */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.size === 1 && changed.has("hass")) {
      const entityId = this.context?.entity_id;
      const state = entityId ? this.hass?.states[entityId] : undefined;
      if (state === this.seenState) return false;
    }
    return true;
  }

  protected override updated(): void {
    this.toggleAttribute("empty", !this.shown);
  }

  protected override render(): TemplateResult | typeof nothing {
    this.shown = false;
    const entityId = this.context?.entity_id;
    const data = this.data;
    const hass = this.hass;
    const stored = entityId ? data?.rooms[entityId] : undefined;
    const thermostat = entityId ? hass?.states[entityId] : undefined;
    this.seenState = thermostat;
    // a room without a plan shows nothing (the feature hides itself)
    if (!entityId || !data || !hass || !stored || !thermostat) return nothing;
    this.shown = true;
    const ctx = timelineContext(hass, data, schemeOf(this.config.farbschema), 400);
    const plan = normPlan(stored, ctx.now);
    const decision = data.decisions[entityId];
    const view = describeStatus(
      decision,
      statusContext(data, thermostat, entityId, ctx.now, ctx.presetTemps(entityId)),
    );
    // one statement: the plan with what comes next, or the status that overrides it
    const status = decision?.status ?? "plan";
    const absence = status === "absence";
    const line =
      status === "plan"
        ? view.next
          ? `Plan · ${view.next}`
          : "Plan"
        : absence
          ? `${statusName("absence")}${decision?.until ? ` ${view.badge?.text ?? ""}` : ""}`.trim()
          : (view.badge?.text ?? statusName(status));
    return html`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${pad(ctx.now.getHours())}:${pad(ctx.now.getMinutes())}"
      >
        ${renderBar(ctx, entityId, plan, ctx.now, { live: true, big: false, labels: false })}
      </div>
      <div class="meta">
        <span>${absence ? icon("bag-suitcase") : nothing}${line}</span>
      </div>
    </div>`;
  }
}
