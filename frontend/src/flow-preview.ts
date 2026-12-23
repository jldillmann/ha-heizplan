/**
 * <heizplan-flow-preview>: the preview of the parameter form. The proposed flow over the
 * outdoor temperature (without one: over the demand), the current demand highlighted,
 * the saved parameters as a dashed line, and the values where one points. An element of
 * its own, so that pointing redraws only the chart.
 */

import { css, html, LitElement, nothing, svg, type TemplateResult } from "lit";
import { fmt } from "./format";
import {
  comparisonDemands,
  curveNames,
  EXAMPLE_DEMAND,
  flowCurve,
  flowNow,
  flowParts,
  listedDemands,
  previewStatus,
  previewValues,
  type CurvePoint,
} from "./heat-flow";
import { PlotHover, tipStyles } from "./plot-hover";
import { cardStyles } from "./styles";
import type { HeatSource, HeatSourceParams } from "./types";

const PAD = { left: 30, right: 44, top: 18, bottom: 34 };

const styles = css`
  :host {
    display: block;
    min-width: 0;
    --hp-old: color-mix(in srgb, var(--hp-danger) 70%, var(--hp-text));
    --hp-other: color-mix(in srgb, var(--hp-text-2) 70%, var(--hp-surface-2));
  }
  h4 {
    margin: 0;
    padding: 4px 0;
    font-size: var(--hp-fs-m);
  }
  svg {
    display: block;
    width: 100%;
    height: var(--hp-preview-height, 190px);
    /* a finger drags along the curves, up and down still scrolls the page */
    touch-action: pan-y;
    font-size: 12px;
  }
  text {
    fill: var(--hp-text-2);
    /* readable where a line runs through it */
    stroke: var(--hp-surface-2);
    stroke-width: 3;
    paint-order: stroke;
  }
  text.strong {
    fill: var(--hp-text);
    font-weight: 700;
  }
  text.old {
    fill: var(--hp-old);
  }
  .grid {
    stroke: var(--hp-divider);
  }
  .band {
    fill: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  path {
    fill: none;
    stroke-linejoin: round;
  }
  .pother {
    stroke: var(--hp-other);
    stroke-width: 1;
  }
  .pcurve {
    stroke: var(--hp-heat);
    stroke-width: 2.5;
  }
  .psaved {
    stroke: var(--hp-old);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }
  .pnow,
  .pguide {
    stroke: var(--hp-text-2);
    stroke-width: 1;
  }
  .pguide {
    stroke: var(--hp-text);
  }
  .dot-new {
    fill: var(--hp-heat);
  }
  .dot-old {
    fill: var(--hp-surface);
    stroke: var(--hp-old);
    stroke-width: 2;
  }
  .pdot {
    stroke: var(--hp-surface);
    stroke-width: 1.5;
  }
  .pdot.current {
    fill: var(--hp-heat);
  }
  .pdot.other {
    fill: var(--hp-text-2);
  }
  .pdot.old {
    fill: var(--hp-old);
  }
  /* under chart and status: over no curve, dot or text of the preview */
  .plot {
    position: static;
  }
  .htip {
    top: 100%;
    left: 0;
    right: 0;
    margin: 0;
    white-space: normal;
  }
  .htip div.current {
    font-weight: 700;
  }
  .htip i {
    display: inline-block;
    width: 12px;
    margin-right: 6px;
    vertical-align: middle;
    border-top: 1px solid var(--hp-other);
  }
  .htip .current i {
    border-top: 3px solid var(--hp-heat);
  }
  .htip .old i {
    border-top: 2px dashed var(--hp-old);
  }
  .status {
    min-height: 1.4em;
    line-height: 1.4;
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
  .status.problem {
    color: var(--hp-danger);
  }
  .note {
    padding-bottom: 4px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

/** "−5", "7,5": with a real minus */
const plain = (value: number): string =>
  value.toLocaleString("de-DE", { maximumFractionDigits: 1 }).replace("-", "−");

interface Row {
  kind: "current" | "other" | "old";
  label: string;
  y: number;
  flow: number;
  capped: boolean;
  /** has a line in the chart, so also a dot */
  drawn: boolean;
}

export class HeizplanFlowPreview extends LitElement {
  static override styles = [cardStyles, tipStyles, styles];

  static override get properties() {
    return {
      source: { attribute: false },
      edited: { attribute: false },
      changed: { attribute: false },
      problem: { attribute: false },
      size: { state: true },
    };
  }

  source?: HeatSource;
  edited?: HeatSourceParams;
  changed = false;
  /** what is wrong with the input, instead of the status */
  problem: string | null = null;
  /** the svg in px: the chart is drawn 1:1, so that the font stays 12 px */
  size = { width: 320, height: 190 };
  private readonly pointed = new PlotHover(this);
  /** pointed at with the keys: then a blur closes the values */
  private keys = false;
  private resize?: ResizeObserver;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
    this.resize = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // after a reconnect the svg is there already
    if (this.hasUpdated) this.observe();
  }

  protected override firstUpdated(): void {
    this.observe();
  }

  private observe(): void {
    const chart = this.renderRoot.querySelector("svg");
    if (!chart || this.resize) return;
    this.resize = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box?.width || !box.height) return;
      const width = Math.round(box.width);
      const height = Math.round(box.height);
      if (width !== this.size.width || height !== this.size.height) this.size = { width, height };
    });
    this.resize.observe(chart);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { source, edited } = this;
    return source && edited ? this.renderChart(source, edited) : nothing;
  }

  private renderChart(source: HeatSource, edited: HeatSourceParams): TemplateResult {
    const saved = source.params;
    const { outdoor } = source;
    const context = flowNow(source, edited);
    const was = flowNow(source, saved);
    const flowsetMax = context.flowsetMax;
    const axis = outdoor === null ? "kelvin" : "outdoor";
    const demand = context.demand;
    const highlighted = demand ?? EXAMPLE_DEMAND;
    const current = outdoor ?? highlighted;
    const range: [number, number] =
      axis === "kelvin"
        ? [0, Math.max(3, Math.ceil(demand ?? 0))]
        : [Math.min(-10, Math.floor(current)), Math.max(20, Math.ceil(current))];
    const before = flowParts(saved, outdoor, was.demand ?? 0, was);
    const after = flowParts(edited, outdoor, demand ?? 0, context);
    const top = Math.max(70, Math.ceil(Math.max(before.high, after.high) / 10) * 10);
    const { width: W, height: H } = this.size;
    const right = W - PAD.right;
    const x = (v: number): number =>
      PAD.left + ((v - range[0]) / (range[1] - range[0])) * (right - PAD.left);
    const y = (v: number): number =>
      PAD.top + (1 - (v - 20) / (top - 20)) * (H - PAD.top - PAD.bottom);
    const path = (points: CurvePoint[]): string =>
      points.map((p, i) => `${i ? "L" : "M"}${x(p.x).toFixed(1)},${y(p.y).toFixed(1)}`).join(" ");
    const curve = (k: number): CurvePoint[] => flowCurve(edited, axis, k, range, context);

    const others = axis === "outdoor" ? comparisonDemands(highlighted) : [];
    const mine = curve(highlighted);
    const old = flowCurve(saved, axis, was.demand ?? EXAMPLE_DEMAND, range, was);
    const differs = path(mine) !== path(old);
    const names =
      axis === "kelvin"
        ? []
        : curveNames(
            [...others, highlighted].map((k) => ({
              kelvin: k,
              y: y(curve(k).at(-1)?.y ?? 0),
              highlighted: k === highlighted,
            })),
          );

    /* the point of now, and what is written there */
    const px = x(current);
    const now = demand === null ? null : after.flow;
    const moved = now !== null && before.flow !== now;
    const nowSide = px > W * 0.6 ? "end" : "start";
    const tx = px + (nowSide === "end" ? -8 : 8);
    // above the point, below it when that would run into the text of the upper limit
    const above = now !== null && now >= before.flow && y(now) - y(after.high) > 16;
    const nowY = now === null ? 0 : y(now) + (above ? -8 : 16);
    let oldY = y(before.flow) + (above || before.flow < (now ?? 0) ? 16 : -8);
    if (Math.abs(oldY - nowY) < 14) oldY = nowY + 15;
    // without a changed value now, "bisher" is written where the lines differ most
    const gaps = old.map((p, i) => Math.abs(p.y - (mine[i]?.y ?? p.y)));
    const widest = old[gaps.indexOf(Math.max(...gaps))];
    const limit =
      flowsetMax != null && flowsetMax < edited.flow_max
        ? `Therme begrenzt auf ${plain(after.high)} °C (d.71)`
        : `höchstens ${plain(after.high)} °C`;

    /* pointing: whole degrees outside, tenths of a kelvin of demand */
    const step = axis === "outdoor" ? 1 : 0.1;
    const snap = (v: number): number =>
      Math.min(range[1], Math.max(range[0], Math.round(v / step) / Math.round(1 / step)));
    const at = this.pointed.value === null ? null : snap(this.pointed.value);
    const head = (v: number): string =>
      axis === "outdoor" ? `Außen ${plain(v)} °C` : `Bedarf ${fmt(v)} K`;
    const line = (row: Row): string =>
      `${row.label}: ${fmt(row.flow)} °C${row.capped ? " · begrenzt" : ""}`;
    // the slider's value: where one points, else now
    const value = at ?? snap(current);
    const values = this.rows(edited, axis, value, demand, differs);
    const rows = at === null ? [] : values;
    const point = this.pointed.pointer((share) => {
      this.keys = false;
      const inner = (share * W - PAD.left) / (right - PAD.left);
      return snap(range[0] + inner * (range[1] - range[0]));
    });
    const key = (e: KeyboardEvent): void => {
      const next = {
        ArrowLeft: snap(value - step),
        ArrowDown: snap(value - step),
        ArrowRight: snap(value + step),
        ArrowUp: snap(value + step),
        Home: range[0],
        End: range[1],
        Escape: null,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      this.keys = true;
      this.pointed.show(next);
    };

    const title = `Vorlauf-Vorschlag nach ${axis === "outdoor" ? "Außentemperatur" : "Raumbedarf"}`;
    const description = [
      now === null
        ? "Zurzeit kein Bedarf"
        : `Jetzt ${fmt(now)} °C bei ${outdoor === null ? "" : `${plain(outdoor)} °C außen und `}${plain(highlighted)} K Bedarf${
            moved ? `, bisher ${fmt(before.flow)} °C` : ""
          }`,
      `Grenzen ${plain(after.low)} bis ${plain(after.high)} °C`,
      "Pfeiltasten zeigen Werte.",
    ].join(". ");
    const ticksX: number[] = [];
    const stepX = axis === "kelvin" ? 1 : 10;
    for (let v = Math.ceil(range[0] / stepX) * stepX; v <= range[1]; v += stepX) ticksX.push(v);
    const ticksY: number[] = [];
    for (let v = 20; v <= top; v += 10) ticksY.push(v);
    const vertical = (cls: string, at: number): unknown =>
      svg`<line class=${cls} x1=${x(at)} x2=${x(at)} y1=${PAD.top} y2=${H - PAD.bottom} />`;

    return html`<h4>${title}</h4>
      <div class="plot">
        <svg
          viewBox="0 0 ${W} ${H}"
          role="slider"
          tabindex="0"
          aria-label="Vorschau: ${title}"
          aria-describedby="description"
          aria-valuemin=${range[0]}
          aria-valuemax=${range[1]}
          aria-valuenow=${value}
          aria-valuetext="${head(value)}. ${values.map(line).join(". ")}"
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
            class="band"
            x=${PAD.left}
            y=${y(after.high)}
            width=${Math.max(0, right - PAD.left)}
            height=${Math.max(0, y(after.low) - y(after.high))}
          />
          ${ticksY.map(
            (v) =>
              svg`<line class="grid" x1=${PAD.left} x2=${right} y1=${y(v)} y2=${y(v)} />
                <text class="tick" x=${PAD.left - 5} y=${y(v) + 4} text-anchor="end">${v}°</text>`,
          )}
          ${ticksX.map(
            (v) =>
              svg`<text class="tick" x=${x(v)} y=${H - 19} text-anchor="middle">${plain(v)}</text>`,
          )}
          <text x=${(PAD.left + right) / 2} y=${H - 3} text-anchor="middle">
            ${axis === "outdoor" ? "Außentemperatur in °C" : "Raumbedarf in K"}
          </text>
          ${now === null ? nothing : vertical("pnow", current)}
          ${others.map((k) => svg`<path class="pother" d=${path(curve(k))} />`)}
          <path class="pcurve" d=${path(mine)} />
          ${differs ? svg`<path class="psaved" d=${path(old)} />` : nothing}
          ${names.map(
            (n) =>
              svg`<text class="kname ${n.highlighted ? "strong" : ""}" x=${right + 4} y=${n.y + 4}>${n.text}</text>`,
          )}
          <text
            class="limit"
            x=${px > (PAD.left + right) / 2 ? PAD.left + 4 : right - 4}
            y=${y(after.high) - 5}
            text-anchor=${px > (PAD.left + right) / 2 ? "start" : "end"}
          >
            ${limit}
          </text>
          ${
            now === null
              ? nothing
              : svg`${moved ? svg`<circle class="dot-old" cx=${px} cy=${y(before.flow)} r="4" />` : nothing}
                <circle class="dot-new" cx=${px} cy=${y(now)} r="4.5" />
                <text class="strong now" x=${tx} y=${nowY} text-anchor=${nowSide}>jetzt ${fmt(now)} °C</text>
                ${
                  moved
                    ? svg`<text class="old" x=${tx} y=${oldY} text-anchor=${nowSide}>bisher ${fmt(before.flow)} °C</text>`
                    : nothing
                }`
          }
          ${
            differs && !moved && widest
              ? svg`<text class="old" x=${Math.min(right - 4, Math.max(PAD.left + 44, x(widest.x)))} y=${y(widest.y) + 16} text-anchor="end">bisher</text>`
              : nothing
          }
          ${
            at === null
              ? nothing
              : svg`${vertical("pguide", at)}
                ${rows
                  .filter((row) => row.drawn)
                  .map(
                    (row) =>
                      svg`<circle class="pdot ${row.kind}" cx=${x(at)} cy=${y(row.y)} r="4" />`,
                  )}`
          }
        </svg>
        ${
          at === null
            ? nothing
            : html`<div class="htip" role="tooltip">
                <strong>${head(at)}</strong>
                ${rows.map((row) => html`<div class=${row.kind}><i></i>${line(row)}</div>`)}
              </div>`
        }
      </div>
      <div class="sr" id="description">${description}</div>
      <div class="status ${this.problem ? "problem" : ""}" role="status">
        ${this.problem ?? previewStatus(source, edited, this.changed)}
      </div>
      <div class="note">K = so viel Grad fehlen dem maßgeblichen Raum bis zum Ziel.</div>`;
  }

  /** The values of the tooltip: each demand, then the saved one for the current demand. */
  private rows(
    edited: HeatSourceParams,
    axis: "outdoor" | "kelvin",
    at: number,
    demand: number | null,
    differs: boolean,
  ): Row[] {
    const source = this.source as HeatSource;
    const context = flowNow(source, edited);
    const highlighted = demand ?? EXAMPLE_DEMAND;
    const others = comparisonDemands(highlighted);
    const rows: Row[] = previewValues(edited, axis, at, context, listedDemands(demand)).map((v) => {
      const current = axis === "kelvin" || v.kelvin === highlighted;
      const name =
        axis === "kelvin"
          ? "Vorlauf"
          : `${current && demand !== null ? "jetzt " : ""}${plain(v.kelvin)} K`;
      return {
        ...v,
        kind: current ? "current" : "other",
        label: name,
        drawn: current || others.includes(v.kelvin),
      };
    });
    if (differs) {
      const was = flowNow(source, source.params);
      const [old] = previewValues(source.params, axis, at, was, [was.demand ?? EXAMPLE_DEMAND]);
      if (old) rows.push({ ...old, kind: "old", label: "bisher", drawn: true });
    }
    return rows;
  }
}
