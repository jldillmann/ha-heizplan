/**
 * <heizplan-heat-chart>: the curve of the boiler card as inline SVG, with the values
 * of the time pointed at. An element of its own, so that pointer moves redraw only
 * the chart and not the card; the data is averaged once per input change.
 */

import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { yAxis } from "./chart-data";
import { pathOf } from "./chart-element";
import {
  BUCKET_MINUTES,
  bucketLines,
  bucketValue,
  burnerAt,
  DRY_RUN_LABEL,
  RANGES,
  SERIES,
  smoothPath,
  stepValue,
  withUnit,
  type BucketPoint,
  type CurveEntities,
  type HeatChartData,
  type Range,
  type Series,
} from "./heat-source-data";
import { cardStyles } from "./styles";
import { pad, toHA } from "./time";

const HOUR = 3600000;
const MINUTE = 60000;
const PAD = { left: 34, right: 8, top: 8, bottom: 22 };
const HEIGHT = 190;

const styles = css`
  :host {
    display: block;
  }
  .plot {
    position: relative;
  }
  .csvg path {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .hflow {
    stroke: var(--hp-heat);
    background: var(--hp-heat);
  }
  .hreturn {
    stroke: var(--hp-primary);
    background: var(--hp-primary);
  }
  .hproposal {
    stroke: #43a047;
    background: #43a047;
    stroke-dasharray: 6 3;
  }
  .hforeign {
    stroke: #8e24aa;
    background: #8e24aa;
    stroke-dasharray: 2 3;
  }
  .hcontrol {
    stroke: var(--hp-text-2);
    background: var(--hp-text-2);
  }
  .csvg path.hcontrol {
    stroke-width: 1.5;
  }
  .hflame {
    fill: var(--hp-soll);
    background: color-mix(in srgb, var(--hp-soll) 35%, transparent);
    fill-opacity: 0.2;
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 3px;
    margin-right: 4px;
    vertical-align: middle;
  }
  .legend i.hflame {
    height: 10px;
  }
  .htip {
    position: absolute;
    top: 0;
    padding: 6px 8px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-size: var(--hp-fs-s);
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    pointer-events: none;
  }
`;

export class HeizplanHeatChart extends LitElement {
  static override styles = [cardStyles, styles];

  static override get properties() {
    return {
      data: { attribute: false },
      curve: { attribute: false },
      range: { attribute: false },
      width: { type: Number },
      dryRun: { attribute: false },
      hover: { state: true },
    };
  }

  data?: HeatChartData;
  curve: CurveEntities = {};
  range: Range = 4;
  width = 300;
  /** mode observe: the line of the control is what it would send */
  dryRun = false;
  /** the time pointed at */
  hover: number | null = null;

  private lines: Partial<Record<Series, BucketPoint[][]>> = {};

  /** a tap elsewhere closes the values (a finger that is lifted does not) */
  private readonly outside = (e: Event): void => {
    const plot = this.renderRoot.querySelector("svg");
    if (plot && !e.composedPath().includes(plot)) this.hover = null;
  };

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("pointerdown", this.outside);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("pointerdown", this.outside);
  }

  private get size(): number {
    return BUCKET_MINUTES[this.range] * MINUTE;
  }

  protected override willUpdate(changed: PropertyValues): void {
    const data = this.data;
    if (!data || !changed.has("data")) return;
    this.lines = Object.fromEntries(
      SERIES.filter((s) => s.id !== "control").map((s) => [
        s.id,
        bucketLines(data.lines[s.id], data.from, data.to, this.size),
      ]),
    );
  }

  protected override render(): TemplateResult {
    const data = this.data;
    if (!data) return html``;
    const { from, to } = data;
    const W = this.width;
    const plotW = W - PAD.left - PAD.right;
    const plotH = HEIGHT - PAD.top - PAD.bottom;
    const axis = yAxis(data.min, data.max);
    // yAxis labels every 1-2 K, too dense for the range of a boiler
    const step = axis.hi - axis.lo > 24 ? 10 : axis.hi - axis.lo > 8 ? 4 : 2;
    const ticks = axis.ticks.filter((v) => v % step === 0);
    const x = (t: number): number => PAD.left + ((t - from) / (to - from)) * plotW;
    const y = (v: number): number => PAD.top + (1 - (v - axis.lo) / (axis.hi - axis.lo)) * plotH;
    const hours: number[] = [];
    for (let t = Math.ceil(from / HOUR) * HOUR; t <= to; t += HOUR)
      if (toHA(t).getHours() % RANGES[this.range] === 0) hours.push(t);
    const shown = SERIES.filter((s) => this.curve[s.id]);
    const names = [...shown.map((s) => this.label(s)), ...(this.curve.flame ? ["Brenner"] : [])];
    // the window moves on while the values are shown
    const hover = this.hover === null || this.hover < from ? null : Math.min(to, this.hover);
    const point = (e: PointerEvent): void => {
      const box = (e.currentTarget as SVGElement).getBoundingClientRect();
      const px = ((e.clientX - box.left) / box.width) * W;
      const t = from + ((px - PAD.left) / plotW) * (to - from);
      this.hover = Math.max(from, Math.min(to, t));
    };
    return html`<div class="chart">
      <div class="plot">
        <svg
          class="csvg"
          viewBox="0 0 ${W} ${HEIGHT}"
          width=${W}
          height=${HEIGHT}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${names.join(", ")}"
          @pointerdown=${point}
          @pointermove=${point}
          @pointerleave=${(e: PointerEvent) => {
            // a lifted finger "leaves" too: the values stay
            if (e.pointerType !== "touch") this.hover = null;
          }}
          @pointercancel=${() => {
            // the finger scrolls the page
            this.hover = null;
          }}
        >
          ${data.flame.map(
            ([a, b]) =>
              svg`<rect class="hflame" x=${x(a)} y=${PAD.top} width=${x(b) - x(a)} height=${plotH} />`,
          )}
          ${hours.map(
            (t) =>
              svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />
                <text class="cx" x=${x(t)} y=${HEIGHT - 6} text-anchor="middle">${pad(toHA(t).getHours())}:00</text>`,
          )}
          ${ticks.map(
            (v) =>
              svg`<text class="cy" x=${PAD.left - 6} y=${y(v) + 3.5} text-anchor="end">${v}°</text>`,
          )}
          ${SERIES.map((s) =>
            (s.id === "control" ? data.lines.control : (this.lines[s.id] ?? [])).map((line) => {
              const points = line.map((p) => ({ x: x(p.t), y: y(p.v) }));
              return svg`<path class="h${s.id}" d=${s.smooth ? smoothPath(points) : pathOf(points)} />`;
            }),
          )}
          ${
            hover === null
              ? nothing
              : svg`<line class="chover" x1=${x(hover)} x2=${x(hover)} y1=${PAD.top} y2=${PAD.top + plotH} />`
          }
        </svg>
        ${hover === null ? nothing : this.renderTip(data, hover, x(hover) / W)}
      </div>
      <div class="legend">
        ${shown.map((s) => html`<span><i class="h${s.id}"></i>${this.label(s)}</span>`)}
        ${this.curve.flame ? html`<span><i class="hflame"></i>Brenner an</span>` : nothing}
      </div>
    </div>`;
  }

  private label({ id, label }: (typeof SERIES)[number]): string {
    return id === "control" && this.dryRun ? DRY_RUN_LABEL : label;
  }

  /** The values at `t`, beside the marker on the side with more room. */
  private renderTip(data: HeatChartData, t: number, at: number): TemplateResult {
    // at the very end `t` may already belong to the next bucket
    const within = Math.min(t, data.to - 1);
    const flame = burnerAt(data.burner, t);
    const time = toHA(t);
    const side = at > 0.5 ? `right: ${(1 - at) * 100}%` : `left: ${at * 100}%`;
    return html`<div class="htip" role="tooltip" style="${side}; margin: 0 8px">
      <strong>${pad(time.getHours())}:${pad(time.getMinutes())}</strong>
      ${SERIES.map((s) => {
        const value =
          s.id === "control"
            ? stepValue(data.lines.control, t)
            : bucketValue(this.lines[s.id] ?? [], within, this.size);
        return value === undefined
          ? nothing
          : html`<div>${this.label(s)} ${withUnit(value, "°C")}</div>`;
      })}
      ${flame === null ? nothing : html`<div>Brenner ${flame ? "an" : "aus"}</div>`}
    </div>`;
  }
}
