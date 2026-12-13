/**
 * <heizplan-chart>: Soll/Ist chart as inline SVG (no chart library) with a range
 * toggle. A element of its own, so that the hover (pointer moves) redraws only
 * the chart and not the card; the data is mapped once per input change.
 */

import { html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import {
  chartData,
  chartWindow,
  istAt,
  valueAt,
  yAxis,
  type ChartData,
  type ChartRange,
  type Span,
  type TimedValue,
} from "./chart-data";
import { fmt } from "./format";
import { dayStart, DAY, instantAtWall, type HistoryRow } from "./stats-calc";
import { cardStyles } from "./styles";
import { DAYS, pad, toHA, weekday } from "./time";

const HOUR = 3600000;
const MINUTE = 60000;
const PAD = { left: 34, right: 12, top: 12, bottom: 46 };

export const RANGES: { id: ChartRange; label: string }[] = [
  { id: "today", label: "Heute" },
  { id: "7d", label: "7 Tage" },
];

const pathOf = (points: readonly { x: number; y: number }[]): string =>
  points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

function stepPath(
  spans: readonly Span[],
  x: (t: number) => number,
  y: (v: number) => number,
): string {
  let d = "";
  let lastEnd: number | null = null;
  for (const s of spans) {
    const continues = lastEnd !== null && Math.abs(lastEnd - s.from) < 1000;
    d += `${continues ? "L" : d ? " M" : "M"}${x(s.from).toFixed(1)},${y(s.v).toFixed(1)} L${x(s.to).toFixed(1)},${y(s.v).toFixed(1)}`;
    lastEnd = s.to;
  }
  return d;
}

/** "Do 10.12. 14:30" for the hover readout. */
function stamp(t: number): string {
  const d = toHA(t);
  return `${DAYS[weekday(d)]} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export class HeizplanChart extends LitElement {
  static override styles = cardStyles;

  static override get properties() {
    return {
      history: { attribute: false },
      range: { attribute: false },
      planned: { attribute: false },
      width: { type: Number },
      hover: { state: true },
    };
  }

  history: readonly HistoryRow[] = [];
  range: ChartRange = "today";
  /** Soll still to come today (from the plan) */
  planned: Span[] = [];
  width = 300;
  hover: number | null = null;

  private memoKey = "";
  private data: ChartData | null = null;
  private memoNow = 0;
  private frame = 0;
  private pending: number | null = null;
  private current: { from: number; to: number } = { from: 0, to: 1 };

  protected override willUpdate(changed: PropertyValues): void {
    // map the history once per input change (not on every hover)
    const minute = Math.floor(Date.now() / MINUTE);
    const key = `${minute}|${this.range}|${JSON.stringify(this.planned)}`;
    if (changed.has("history") || key !== this.memoKey || !this.data) {
      const now = Date.now();
      const { from, to } = chartWindow(this.range, now);
      this.current = { from, to };
      this.memoNow = now;
      this.memoKey = key;
      this.data = chartData(this.history, from, to, now, this.planned);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    cancelAnimationFrame(this.frame);
  }

  /** Hover position: at most one update per animation frame. */
  private moveHover(t: number | null): void {
    this.pending = t;
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.hover = this.pending;
    });
  }

  protected override render(): TemplateResult {
    const data = this.data;
    if (!data) return html``;
    const { from, to } = this.current;
    const now = this.memoNow;
    const range = this.range;
    const W = Math.max(260, this.width);
    const H = W < 420 ? 190 : 210;
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    const axis = yAxis(data.min, data.max);
    const x = (t: number): number => PAD.left + ((t - from) / (to - from)) * plotW;
    const y = (v: number): number => PAD.top + (1 - (v - axis.lo) / (axis.hi - axis.lo)) * plotH;
    const hover = this.hover;

    const grid: TemplateResult[] = [];
    if (range === "today") {
      for (let i = 0; i <= 8; i++) {
        const hour = i * 3;
        const t = instantAtWall(from, hour * 60);
        grid.push(svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />
        <text class="cx" x=${x(t)} y=${H - 26} text-anchor="middle">${hour}</text>`);
      }
    } else {
      for (let i = 0; i <= 7; i++) {
        const t = i === 7 ? to : instantAtWall(dayStart(from + i * DAY + 2 * HOUR), 0);
        grid.push(
          svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />`,
        );
        if (i < 7) {
          const next = i === 6 ? to : instantAtWall(dayStart(from + (i + 1) * DAY + 2 * HOUR), 0);
          const label = DAYS[weekday(toHA(t + 12 * HOUR))];
          grid.push(
            svg`<text class="cx" x=${x((t + next) / 2)} y=${H - 26} text-anchor="middle">${label}</text>`,
          );
        }
      }
    }
    const yGrid = axis.ticks.map(
      (v) => svg`<text class="cy" x=${PAD.left - 6} y=${y(v) + 3.5} text-anchor="end">${v}°</text>`,
    );

    const lines = data.ist.map(
      (line: TimedValue[]) =>
        svg`<path class="ist" d=${pathOf(line.map((p) => ({ x: x(p.t), y: y(p.v) })))} />`,
    );
    const heatY = H - 20;
    const heating = data.heating.map(
      ([a, b]) =>
        svg`<rect class="heat" x=${x(a)} y=${heatY} width=${Math.max(2, x(b) - x(a))} height="6" rx="3"><title>Thermostat heizt</title></rect>`,
    );
    const inRange = now >= from && now <= to;

    const summary = `Soll und Ist ${range === "today" ? "heute" : "der letzten 7 Tage"}`;
    return html`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${RANGES.map(
            (r) =>
              html`<button
                class=${range === r.id ? "on" : ""}
                aria-pressed=${range === r.id ? "true" : "false"}
                @click=${() => {
                  this.dispatchEvent(new CustomEvent("range-change", { detail: r.id }));
                }}
              >
                ${r.label}
              </button>`,
          )}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${W} ${H}"
        width=${W}
        height=${H}
        role="img"
        aria-label=${summary}
        @pointermove=${(e: PointerEvent) => {
          const box = (e.currentTarget as SVGElement).getBoundingClientRect();
          const px = ((e.clientX - box.left) / box.width) * W;
          const t = from + ((px - PAD.left) / plotW) * (to - from);
          this.moveHover(t >= from && t <= Math.min(to, now) ? t : null);
        }}
        @pointerleave=${() => {
          this.moveHover(null);
        }}
      >
        ${grid}${yGrid}
        <path class="soll plan" d=${stepPath(data.planned, x, y)} />
        <path class="soll" d=${stepPath(data.soll, x, y)} />
        ${lines}${heating}
        ${inRange ? svg`<line class="cnow" x1=${x(now)} x2=${x(now)} y1=${PAD.top} y2=${PAD.top + plotH} />` : nothing}
        ${hover !== null ? hoverReadout(data, hover, x, W, PAD.top, plotH) : nothing}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${data.planned.length ? html`<span><i class="lplan"></i>Plan (noch kommend)</span>` : nothing}
      </div>
      ${
        this.history.length
          ? nothing
          : html`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`
      }
    </div>`;
  }
}

function hoverReadout(
  data: ChartData,
  t: number,
  x: (t: number) => number,
  W: number,
  top: number,
  plotH: number,
): TemplateResult {
  const soll = valueAt(data.soll, t);
  const ist = istAt(data.ist, t);
  const text = `${stamp(t)} · Soll ${fmt(soll)}° · Ist ${fmt(ist)}°`;
  const boxW = text.length * 6.4 + 14;
  const bx = Math.max(2, Math.min(W - boxW - 2, x(t) - boxW / 2));
  return svg`<line class="chover" x1=${x(t)} x2=${x(t)} y1=${top} y2=${top + plotH} />
    <g class="ctip"><rect x=${bx} y="0" width=${boxW} height="20" rx="6" />
    <text x=${bx + 7} y="14">${text}</text></g>`;
}

if (!customElements.get("heizplan-chart")) customElements.define("heizplan-chart", HeizplanChart);
