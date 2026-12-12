/** Soll/Ist chart as inline SVG (no chart library), with a 24 h / 7 days toggle. */

import { html, nothing, svg, type TemplateResult } from "lit";
import type { HeizplanCard } from "./card";
import {
  chartData,
  istAt,
  plannedSpans,
  valueAt,
  yAxis,
  type ChartData,
  type ChartRange,
  type Span,
  type TimedValue,
} from "./chart-data";
import { fmt } from "./format";
import { dayStart, DAY, windowStart, type HistoryRow } from "./stats-calc";
import { DAYS, pad, toHA, weekday } from "./time";

const HOUR = 3600000;
const PAD = { left: 34, right: 12, top: 12, bottom: 46 };

export const RANGES: { id: ChartRange; label: string }[] = [
  { id: "24h", label: "24 h" },
  { id: "7d", label: "7 Tage" },
];

/** Time window of a range: today (24 h) or the last 6 days plus today (7 days). */
export function chartWindow(range: ChartRange, nowMs: number): { from: number; to: number } {
  const today = dayStart(nowMs);
  return { from: range === "24h" ? today : windowStart(nowMs), to: today + DAY };
}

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

export function renderChart(
  card: HeizplanCard,
  entityId: string,
  history: readonly HistoryRow[],
  width: number,
): TemplateResult {
  const range = card.chartRange[entityId] ?? "24h";
  const now = Date.now();
  const { from, to } = chartWindow(range, now);
  const plan = card.stored(entityId);
  const today = card.now;
  const planned = plannedSpans(
    plan,
    today,
    dayStart(now),
    card.holidays,
    card.presetTemps(entityId),
    now,
    to,
  );
  const data = chartData(history, from, to, now, planned);
  const W = Math.max(260, width);
  const H = width < 420 ? 190 : 210;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const axis = yAxis(data.min, data.max);
  const x = (t: number): number => PAD.left + ((t - from) / (to - from)) * plotW;
  const y = (v: number): number => PAD.top + (1 - (v - axis.lo) / (axis.hi - axis.lo)) * plotH;
  const hover = card.chartHover[entityId] ?? null;

  const grid: TemplateResult[] = [];
  if (range === "24h") {
    for (let i = 0; i <= 8; i++) {
      const t = from + i * 3 * HOUR;
      const hour = i === 8 ? 24 : toHA(t).getHours();
      grid.push(svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />
        <text class="cx" x=${x(t)} y=${H - 26} text-anchor="middle">${hour}</text>`);
    }
  } else {
    for (let i = 0; i <= 7; i++) {
      const t = from + i * DAY;
      grid.push(svg`<line class="cg" x1=${x(t)} x2=${x(t)} y1=${PAD.top} y2=${PAD.top + plotH} />`);
      if (i < 7) {
        const label = DAYS[weekday(toHA(t + 12 * HOUR))];
        grid.push(
          svg`<text class="cx" x=${x(t + DAY / 2)} y=${H - 26} text-anchor="middle">${label}</text>`,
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

  const readout = hover !== null ? hoverReadout(data, hover, x, W, PAD.top) : nothing;
  const summary = `Soll und Ist der letzten ${range === "24h" ? "24 Stunden" : "7 Tage"}`;

  return html`<div class="chart">
    <div class="chead">
      <div class="seg-ctl" role="group" aria-label="Zeitraum">
        ${RANGES.map(
          (r) =>
            html`<button
              class=${range === r.id ? "on" : ""}
              aria-pressed=${range === r.id ? "true" : "false"}
              @click=${() => {
                card.chartRange[entityId] = r.id;
                card.requestUpdate();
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
        card.chartHover[entityId] = t >= from && t <= Math.min(to, now) ? t : null;
        card.requestUpdate();
      }}
      @pointerleave=${() => {
        card.chartHover[entityId] = null;
        card.requestUpdate();
      }}
    >
      ${grid}${yGrid}
      <path class="soll plan" d=${stepPath(data.planned, x, y)} />
      <path class="soll" d=${stepPath(data.soll, x, y)} />
      ${lines}${heating}
      ${inRange ? svg`<line class="cnow" x1=${x(now)} x2=${x(now)} y1=${PAD.top} y2=${PAD.top + plotH} />` : nothing}
      ${readout}
    </svg>
    <div class="legend">
      <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
      ><span><i class="lheat"></i>Thermostat heizt</span>
      ${data.planned.length ? html`<span><i class="lplan"></i>Plan (noch kommend)</span>` : nothing}
    </div>
    ${
      history.length
        ? nothing
        : html`<div class="sub">
            Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
          </div>`
    }
  </div>`;
}

function hoverReadout(
  data: ChartData,
  t: number,
  x: (t: number) => number,
  W: number,
  top: number,
): TemplateResult {
  const soll = valueAt(data.soll, t);
  const ist = istAt(data.ist, t);
  const text = `${stamp(t)} · Soll ${fmt(soll)}° · Ist ${fmt(ist)}°`;
  const boxW = text.length * 6.4 + 14;
  const bx = Math.max(2, Math.min(W - boxW - 2, x(t) - boxW / 2));
  return svg`<line class="chover" x1=${x(t)} x2=${x(t)} y1=${top} y2=${top + 150} />
    <g class="ctip"><rect x=${bx} y="0" width=${boxW} height="20" rx="6" />
    <text x=${bx + 7} y="14">${text}</text></g>`;
}
