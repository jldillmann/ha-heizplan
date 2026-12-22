/** Templates of the step chart "So entsteht der Vorlauf". */

import { css, html, svg, type TemplateResult } from "lit";
import type { StepId, Steps } from "./heat-flow";

export const flowStyles = css`
  .steps {
    display: grid;
    grid-template-columns: minmax(0, min(40%, 260px)) minmax(0, 1fr);
    gap: 10px 12px;
    align-items: center;
  }
  .sname {
    font-size: var(--hp-fs-m);
  }
  .sname small {
    display: block;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .sbar svg {
    display: block;
    width: 100%;
    height: 14px;
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-xs);
  }
  .sbar span {
    display: block;
    font-size: var(--hp-fs-s);
  }
  .result {
    font-weight: 700;
  }
  .sbar .result {
    font-size: var(--hp-fs-m);
  }
  .fill {
    fill: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
  }
  .fill.bonus,
  .fill.result,
  .smark {
    fill: var(--hp-heat);
  }
  .sband {
    fill: color-mix(in srgb, var(--hp-primary) 14%, transparent);
    stroke: var(--hp-text-2);
    stroke-dasharray: 4 3;
  }
  .sadjust {
    fill: color-mix(in srgb, var(--hp-soll) 20%, transparent);
    stroke: var(--hp-soll);
    stroke-width: 2;
  }
  .sbar rect {
    vector-effect: non-scaling-stroke;
  }
  .saxis {
    grid-column: 2;
    position: relative;
    height: 1.2em;
    margin-top: -8px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .saxis span {
    position: absolute;
    transform: translateX(-50%);
  }
  .saxis span:first-child {
    transform: none;
  }
  .saxis span:last-child {
    transform: translateX(-100%);
  }
`;

export function renderSteps(
  { rows, lo, hi }: Steps,
  info: (id: StepId) => TemplateResult,
): TemplateResult {
  const at = (v: number): number => ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * 100;
  const rect = (name: string, from: number, to: number): unknown =>
    svg`<rect class=${name} x=${at(from)} y="1" width=${Math.max(0, at(to) - at(from))} height="12" />`;
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += hi - lo > 60 ? 20 : 10) ticks.push(v);
  return html`<div class="steps">
    ${rows.map((row) => {
      const strong = row.id === "result" ? "result" : "";
      return html`<div class="sname ${strong}" data-step=${row.id}>
          ${row.name} ${info(row.id)}<small>${row.formula}</small>
        </div>
        <div class="sbar" data-step=${row.id}>
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
            ${
              row.mark === undefined
                ? rect(
                    row.id === "adjust" ? "sadjust" : `fill ${row.id}`,
                    Math.min(row.from, row.to),
                    Math.max(row.from, row.to),
                  )
                : svg`${rect("sband", row.from, row.to)}
                    <rect class="smark" x=${at(row.mark) - 0.75} y="0" width="1.5" height="14" />`
            }
          </svg>
          <span class=${strong}>${row.value}</span>
        </div>`;
    })}
    <div class="saxis" aria-hidden="true">
      ${ticks.map((v) => html`<span style="left: ${at(v)}%">${v}°</span>`)}
    </div>
  </div>`;
}
