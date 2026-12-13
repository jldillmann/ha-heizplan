/**
 * Tile card feature `custom:heizplan-timeline`: the plan of a climate entity
 * as a timeline bar with the now line, the next switching point and the
 * status. Uses the shared HeizplanStore (one subscription per connection).
 */

import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { schemeOf } from "./colors";
import type { HomeAssistant } from "./hass";
import { normPlan } from "./plan";
import { timelineContext } from "./room-context";
import { storeFor, type StoreSnapshot } from "./store";
import { describeStatus, statusName } from "./status";
import { cardStyles } from "./styles";
import { renderBar, renderTicks } from "./timeline";
import { setTimeZone } from "./time";
import { UNAVAILABLE_STATES, type CardState } from "./types";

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
      :host {
        display: block;
        padding: 0 12px 12px;
      }
      .tf .mini {
        margin-top: 0;
        cursor: default;
      }
      .tf .meta {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin-top: 4px;
        font-size: 0.8rem;
        color: var(--hp-text-2);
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
  private timer: ReturnType<typeof setInterval> | undefined;

  static getStubConfig(): FeatureConfig {
    return { type: `custom:${FEATURE_TYPE}` };
  }

  setConfig(config: FeatureConfig): void {
    this.config = config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // the now line moves once a minute
    this.timer = setInterval(() => {
      this.requestUpdate();
    }, 60000);
    this.subscribe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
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

  protected override render(): TemplateResult | typeof nothing {
    const entityId = this.context?.entity_id;
    const data = this.data;
    const hass = this.hass;
    const stored = entityId ? data?.rooms[entityId] : undefined;
    const thermostat = entityId ? hass?.states[entityId] : undefined;
    if (!entityId || !data || !hass || !stored || !thermostat) return nothing;
    const ctx = timelineContext(hass, data, schemeOf(this.config.farbschema), 400);
    const plan = normPlan(stored, ctx.now);
    const decision = data.decisions[entityId];
    const view = describeStatus(decision, {
      hasPlan: true,
      offlineSince: data.thermostats_offline[entityId],
      unavailableSince: UNAVAILABLE_STATES.includes(thermostat.state)
        ? thermostat.last_changed
        : undefined,
      now: ctx.now,
      presetTemps: ctx.presetTemps(entityId),
    });
    const next = view.next ? `Plan · ${view.next.replace(/^→\s*/, "")}` : "Plan";
    return html`<div class="tf">
      <div class="mini">
        ${renderBar(ctx, entityId, plan, ctx.now, { live: true, big: false })}${renderTicks()}
      </div>
      <div class="meta">
        <span>${next}</span><span>Status: ${statusName(decision?.status ?? "plan")}</span>
      </div>
    </div>`;
  }
}
