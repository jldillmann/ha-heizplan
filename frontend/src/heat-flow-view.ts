/** Templates of the step chart "So entsteht der Vorlauf" and of the parameter preview. */

import { css, html, LitElement, nothing, svg, type TemplateResult } from "lit";
import { fmt } from "./format";
import {
  flowCurve,
  flowParts,
  PREVIEW_DEMANDS,
  previewValues,
  type CurvePoint,
  type StepId,
  type Steps,
} from "./heat-flow";
import { PlotHover, tipSide, tipStyles } from "./plot-hover";
import { cardStyles } from "./styles";
import type { HeatSource, HeatSourceParams } from "./types";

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

  .preview {
    min-width: 0;
  }
  .preview h4 {
    margin: 0 0 8px;
    font-size: var(--hp-fs-m);
  }
  .preview .plot {
    max-width: 560px;
  }
  .preview svg {
    display: block;
    width: 100%;
    height: auto;
    /* a finger drags along the curves, up and down still scrolls the page */
    touch-action: pan-y;
    font-size: 11px;
  }
  .preview text {
    fill: var(--hp-text-2);
    /* readable where a line runs through it */
    stroke: var(--hp-surface-2);
    stroke-width: 3;
    paint-order: stroke;
  }
  .preview text.pnew {
    fill: var(--hp-text);
    font-weight: 700;
  }
  .pgridline {
    stroke: var(--hp-divider);
  }
  .pband {
    fill: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  .pcurve,
  .psaved {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .psaved {
    stroke: var(--hp-text-2);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  .k0 {
    stroke: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
  }
  .k1 {
    stroke: color-mix(in srgb, var(--hp-heat) 72%, var(--hp-surface));
  }
  .k2 {
    stroke: var(--hp-heat);
  }
  .pguide {
    stroke: var(--hp-text);
  }
  .pdot {
    stroke: var(--hp-surface);
    stroke-width: 1.5;
  }
  .pdot.k0,
  .htip i.k0 {
    fill: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
    background: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
  }
  .pdot.k1,
  .htip i.k1 {
    fill: color-mix(in srgb, var(--hp-heat) 72%, var(--hp-surface));
    background: color-mix(in srgb, var(--hp-heat) 72%, var(--hp-surface));
  }
  .pdot.k2,
  .htip i.k2 {
    fill: var(--hp-heat);
    background: var(--hp-heat);
  }
  .htip i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 6px;
    border-radius: 50%;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .pnow {
    stroke: var(--hp-text-2);
    stroke-dasharray: 2 3;
  }
  .dot-old {
    fill: var(--hp-surface);
    stroke: var(--hp-text-2);
    stroke-width: 2;
  }
  .dot-new {
    fill: var(--hp-heat);
  }
  .legend i.lsaved {
    height: 0;
    border-top: 2px dashed var(--hp-text-2);
  }
  .legend i.lnew {
    background: var(--hp-heat);
  }
  .legend i.lband {
    height: 10px;
    background: color-mix(in srgb, var(--hp-primary) 25%, transparent);
  }
  .flownow.on {
    margin: 0 0 8px;
    padding: 8px 12px;
    border: 1px solid var(--hp-heat);
    border-radius: var(--hp-r-s);
    background: color-mix(in srgb, var(--hp-heat) 12%, transparent);
    font-weight: 600;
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

const W = 360;
const H = 230;
const PAD = { left: 30, right: 26, top: 10, bottom: 30 };

/** What the preview needs to know about the boiler and the moment. */
function moment({ device, outdoor, proposal }: HeatSource) {
  return { flowsetMax: device.flowset_max, outdoor, kelvin: proposal?.kelvin ?? 0 };
}

/** "-5", "7,5" */
const plain = (value: number): string =>
  value.toLocaleString("de-DE", { maximumFractionDigits: 1 });

/**
 * <heizplan-flow-preview>: curves of the edited parameters over the saved ones, with the
 * values where one points. An element of its own, so that pointing redraws only the chart.
 */
export class HeizplanFlowPreview extends LitElement {
  static override styles = [cardStyles, tipStyles, flowStyles];

  static override get properties() {
    return { source: { attribute: false }, edited: { attribute: false } };
  }

  source?: HeatSource;
  edited?: HeatSourceParams;
  private readonly pointed = new PlotHover(this);
  /** pointed at with the keys: only then the values are announced */
  private keys = false;

  protected override render(): TemplateResult | typeof nothing {
    const { source, edited } = this;
    return source && edited ? this.renderChart(source, edited) : nothing;
  }

  private renderChart(source: HeatSource, edited: HeatSourceParams): TemplateResult {
    const saved = source.params;
    const { flowsetMax, outdoor, kelvin } = moment(source);
    const axis = outdoor === null ? "kelvin" : "outdoor";
    const current = outdoor ?? kelvin;
    const range: [number, number] =
      axis === "kelvin"
        ? [0, Math.max(3, Math.ceil(kelvin))]
        : [Math.min(-10, Math.floor(current)), Math.max(20, Math.ceil(current))];
    const before = flowParts(saved, outdoor, kelvin, flowsetMax);
    const after = flowParts(edited, outdoor, kelvin, flowsetMax);
    const top = Math.max(70, Math.ceil(Math.max(before.high, after.high) / 10) * 10);
    const x = (v: number): number =>
      PAD.left + ((v - range[0]) / (range[1] - range[0])) * (W - PAD.left - PAD.right);
    const y = (v: number): number =>
      PAD.top + (1 - (v - 20) / (top - 20)) * (H - PAD.top - PAD.bottom);
    const path = (points: CurvePoint[]): string =>
      points.map((p, i) => `${i ? "L" : "M"}${x(p.x).toFixed(1)},${y(p.y).toFixed(1)}`).join(" ");
    const demands = axis === "outdoor" ? PREVIEW_DEMANDS : [0];
    const curve = (params: HeatSourceParams, k: number): CurvePoint[] =>
      flowCurve(params, axis, k, range, flowsetMax);

    // labels of the curves near the right end, pushed apart where the curves meet
    const labelAt = range[1] - (range[1] - range[0]) * 0.04;
    let below = Infinity;
    const labels = (axis === "outdoor" ? demands : []).map((k) => {
      const [low, high] = [after.low, after.high];
      const value = Math.min(high, Math.max(low, flowParts(edited, labelAt, k, flowsetMax).flow));
      below = Math.min(y(value) + 4, below - 11);
      return { k, y: below };
    });

    const moved = before.flow !== after.flow;
    const px = x(current);
    const side = px > W * 0.65 ? "end" : "start";
    const tx = px + (side === "end" ? -8 : 8);
    const up = after.flow >= before.flow;
    const ticksX: number[] = [];
    const stepX = axis === "kelvin" ? 1 : 10;
    for (let v = Math.ceil(range[0] / stepX) * stepX; v <= range[1]; v += stepX) ticksX.push(v);
    const ticksY: number[] = [];
    for (let v = 20; v <= top; v += 10) ticksY.push(v);
    const title = axis === "outdoor" ? "Außentemperatur und Raumbedarf" : "Raumbedarf";
    // whole degrees outside, tenths of a kelvin of demand
    const step = axis === "outdoor" ? 1 : 0.1;
    const snap = (v: number): number =>
      Math.min(range[1], Math.max(range[0], Math.round(v / step) / Math.round(1 / step)));
    const at = this.pointed.value === null ? null : snap(this.pointed.value);
    const values = at === null ? [] : previewValues(edited, axis, at, flowsetMax);
    const head =
      at === null ? "" : axis === "outdoor" ? `Außen ${plain(at)} °C` : `Bedarf ${fmt(at)} K`;
    const lines = values.map(
      (v) =>
        `${axis === "outdoor" ? `${plain(v.kelvin)} K Bedarf` : "Vorlauf"}: ${fmt(v.flow)} °C${
          v.capped ? " · begrenzt" : ""
        }`,
    );
    const point = this.pointed.pointer((share) => {
      this.keys = false;
      const inner = (share * W - PAD.left) / (W - PAD.left - PAD.right);
      return snap(range[0] + inner * (range[1] - range[0]));
    });
    const key = (e: KeyboardEvent): void => {
      const from = at ?? snap(current);
      const next = {
        ArrowLeft: snap(from - step),
        ArrowRight: snap(from + step),
        Home: range[0],
        End: range[1],
        Escape: null,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      this.keys = true;
      this.pointed.show(next);
    };
    const colour = (i: number): string => `k${axis === "outdoor" ? (demands[i] ?? 0) : 2}`;
    return html`<div class="preview">
      <h4>Vorlauf nach ${title}</h4>
      <div class="plot">
        <svg
          viewBox="0 0 ${W} ${H}"
          role="img"
          tabindex="0"
          aria-label="Vorschau: Vorlauf nach ${title}. jetzt ${fmt(after.flow)} °C${
            moved ? `, vorher ${fmt(before.flow)} °C` : ""
          }. Pfeiltasten zeigen Werte."
          @pointerdown=${point}
          @pointermove=${point}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.pointed.cancel}
          @keydown=${key}
          @focus=${() => {
            // a press has already set its value
            if (this.pointed.value !== null) return;
            this.keys = true;
            this.pointed.show(snap(current));
          }}
          @blur=${() => {
            // pointed at values stay (they follow what is typed); a tap elsewhere closes them
            if (this.keys) this.pointed.show(null);
          }}
        >
          <rect
            class="pband"
            x=${PAD.left}
            y=${y(after.high)}
            width=${W - PAD.left - PAD.right}
            height=${Math.max(0, y(after.low) - y(after.high))}
          />
          ${ticksY.map(
            (v) =>
              svg`<line class="pgridline" x1=${PAD.left} x2=${W - PAD.right} y1=${y(v)} y2=${y(v)} />
            <text x=${PAD.left - 5} y=${y(v) + 4} text-anchor="end">${v}°</text>`,
          )}
          ${ticksX.map((v) => svg`<text x=${x(v)} y=${H - 17} text-anchor="middle">${v}</text>`)}
          <text x=${W / 2} y=${H - 3} text-anchor="middle">
            ${axis === "outdoor" ? "außen °C" : "Raumbedarf in K"}
          </text>
          ${demands.map((k) => svg`<path class="psaved" d=${path(curve(saved, k))} />`)}
          ${demands.map(
            (k) =>
              svg`<path class="pcurve k${axis === "outdoor" ? k : 2}" d=${path(curve(edited, k))} />`,
          )}
          ${labels.map(
            (l) => svg`<text class="klabel" x=${W - PAD.right + 3} y=${l.y}>${l.k} K</text>`,
          )}
          <line class="pnow" x1=${px} x2=${px} y1=${PAD.top} y2=${H - PAD.bottom} />
          <circle class="dot-old" cx=${px} cy=${y(before.flow)} r="4.5" />
          <circle class="dot-new" cx=${px} cy=${y(after.flow)} r="4" />
          <text class="pnew" x=${tx} y=${y(after.flow) + (up ? -7 : 15)} text-anchor=${side}>
            jetzt ${fmt(after.flow)} °C
          </text>
          ${
            moved
              ? svg`<text x=${tx} y=${y(before.flow) + (up ? 15 : -7)} text-anchor=${side}>
              vorher ${fmt(before.flow)} °C
            </text>`
              : nothing
          }
          ${
            at === null
              ? nothing
              : svg`<line class="pguide" x1=${x(at)} x2=${x(at)} y1=${PAD.top} y2=${H - PAD.bottom} />
              ${values.map(
                (v, i) =>
                  svg`<circle class="pdot ${colour(i)}" cx=${x(at)} cy=${y(v.y)} r="4.5" />`,
              )}`
          }
        </svg>
        ${
          at === null
            ? nothing
            : html`<div class="htip" role="tooltip" style=${tipSide(x(at) / W)}>
                <strong>${head}</strong>
                ${lines.map((line, i) => html`<div><i class=${colour(i)}></i>${line}</div>`)}
              </div>`
        }
      </div>
      <div class="sr" aria-live="polite">
        ${at !== null && this.keys ? `${head}. ${lines.join(". ")}` : ""}
      </div>
      <div class="legend">
        <span><i class="lsaved"></i>gespeichert</span>
        <span><i class="lnew"></i>mit deiner Änderung</span>
        <span><i class="lband"></i>Grenzen</span>
      </div>
    </div>`;
  }
}

/** "Jetzt: 49,0 → 54,0 °C · …"; the status is always there, so that its first text is announced. */
export function renderNow(source: HeatSource, edited: HeatSourceParams, changed: boolean) {
  const { flowsetMax, outdoor, kelvin } = moment(source);
  const before = flowParts(source.params, outdoor, kelvin, flowsetMax).flow;
  const after = flowParts(edited, outdoor, kelvin, flowsetMax).flow;
  const text = `Jetzt: ${fmt(before)} → ${fmt(after)} °C · bei ${fmt(kelvin)} K Bedarf${
    outdoor === null ? "" : ` und ${fmt(outdoor)} °C außen`
  }`;
  return html`<div class="flownow ${changed ? "on" : ""}" role="status">
    ${changed ? text : nothing}
  </div>`;
}
