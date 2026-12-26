/**
 * The status block at the top of the boiler card: what happens, why and until when. While
 * only observing, first what the boiler really does, then what Heizplan would do.
 */

import { css, html, nothing, type TemplateResult } from "lit";
import { info, valueButton } from "./components";
import {
  demandText,
  foreignText,
  INFO,
  proposalText,
  silentNote,
  statusText,
  withUnit,
} from "./heat-source-data";
import { pad, toHA } from "./time";
import type { HeatSource } from "./types";

export const statusStyles = css`
  .tstat {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 10px 12px;
    margin-bottom: 4px;
    font-size: var(--hp-fs-m);
    overflow-wrap: anywhere;
  }
  .tstat .what {
    font-size: var(--hp-fs-xl);
    font-weight: 700;
    line-height: 1.25;
  }
  .tstat .cap,
  .tstat .until,
  .tstat .aside {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .tstat .why {
    margin: 2px 0;
  }
  .tstat .value {
    padding: 4px 0;
    margin: -2px 0;
  }
  .tstat .aside {
    margin-top: 6px;
  }
  /* what Heizplan would do only: set apart and quiet */
  .tstat .would {
    margin-top: 10px;
    padding: 8px 0 0;
    border-top: 1px solid var(--hp-divider);
    color: var(--hp-text-2);
  }
  .tstat .would .what {
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
`;

/** "bis spätestens 14:20" in the Home Assistant zone. */
export function untilText(until: string | null | undefined): string | null {
  if (!until || Number.isNaN(Date.parse(until))) return null;
  const at = toHA(until);
  return `bis spätestens ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

/** What the boiler does according to its own values. */
export function boilerNow({ connected, values }: Pick<HeatSource, "connected" | "values">): string {
  if (!connected) return "Keine Werte von der Therme";
  const burner =
    values.flame === null ? "Brenner unbekannt" : `Brenner ${values.flame ? "an" : "aus"}`;
  return `${burner} · Vorlauf ${withUnit(values.flow, "°C")}`;
}

export function renderStatus(
  source: HeatSource,
  roomName: (entityId: string) => string,
  entityOf: (domain: string, translationKey: string) => string | undefined,
): TemplateResult {
  const { control, proposal, foreign, mode } = source;
  // a 1.3.0 backend (updated, not restarted yet) sends neither `offline` nor `dry_run`
  const dry = control ? (control.dry_run ?? mode !== "active") : mode !== "active";
  const rooms = (proposal?.rooms ?? []).map(roomName);
  const rise = proposal?.reason === "rise";
  const text = control
    ? statusText(control, dry, rooms, proposal?.kelvin, (control.offline ?? []).map(roomName), rise)
    : null;
  const note = control && !dry ? silentNote(control) : null;
  const until = untilText(control?.until);
  // said already by the headline when it is the flow sent
  const differs = !control || proposal?.flow !== control.flow || rise;
  const proposed = differs
    ? html`<div class="aside">
        ${valueButton(proposalText(proposal), entityOf("sensor", "flow_proposal"))}
        ${info("proposal", INFO.proposal)}
      </div>`
    : nothing;
  const other = html`<div class="aside">
    ${valueButton(foreignText(foreign), entityOf("sensor", "controller_flow"))}
    ${info("foreign", INFO.foreign)}
  </div>`;
  const decided = text
    ? html`<div class="what">
          ${valueButton(text.what, entityOf("sensor", "heat_source_control"))}
        </div>
        <div class="why">${text.why}</div>
        ${until ? html`<div class="until">${until}</div>` : nothing}
        ${note ? html`<div class="aside">${note}</div>` : nothing}`
    : rooms.length
      ? // no decision yet: at least who needs heat
        html`<div class="why">${demandText(rooms, proposal?.kelvin, rise)}</div>`
      : nothing;
  if (!dry)
    return html`<div class="tstat" role="group" aria-label="Status">
      ${decided}${proposed}${foreign ? other : nothing}
    </div>`;
  return html`<div class="tstat" role="group" aria-label="Status">
    <div class="actual">
      <div class="cap">
        Nur Beobachten –
        ${foreign ? "der Raumregler steuert die Therme" : "Heizplan sendet nichts an die Therme"}
      </div>
      <div class="what">${valueButton(boilerNow(source), entityOf("sensor", "boiler_flow"))}</div>
      ${other}
    </div>
    <div class="would">${decided}${proposed}</div>
  </div>`;
}
