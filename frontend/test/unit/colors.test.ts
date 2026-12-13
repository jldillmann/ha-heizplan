import { describe, expect, it } from "vitest";
import { SCHEMES, contrastRatio, slotColor, activeColor, textOn } from "../../src/colors";

const AA = 4.5;

describe("textOn", () => {
  it("picks the text colour with the higher contrast", () => {
    expect(textOn("#ffffff")).toBe("#0f1216");
    expect(textOn("#000000")).toBe("#ffffff");
    expect(textOn("#81a1c1")).toBe("#0f1216"); // soft 18 °C: white would only give 2.7
    expect(textOn("#55769f")).toBe("#ffffff");
    for (const bg of ["#81a1c1", "#d08770", "#9aa5b1", "#5a8fc8", "#78ad5e", "#8f6fae"]) {
      const fg = textOn(bg);
      const other = fg === "#ffffff" ? "#0f1216" : "#ffffff";
      expect(contrastRatio(bg, fg)).toBeGreaterThanOrEqual(contrastRatio(bg, other));
    }
  });

  it("non-hex backgrounds (CSS variables) get the light text", () => {
    expect(textOn("var(--divider-color, #ccc)")).toBe("#ffffff");
  });

  it("contrast ratio matches WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });
});

describe("Nordisch segment colours", () => {
  const nord = SCHEMES.nord;
  if (!nord?.active) throw new Error("scheme nord changed");

  it("labels reach AA contrast on every stop, preset and temperature in between", () => {
    const failures: string[] = [];
    const check = (name: string, bg: string): void => {
      const ratio = contrastRatio(bg, textOn(bg));
      if (ratio < AA) failures.push(`${name} ${bg} ${ratio.toFixed(2)}`);
    };
    for (const [label, palette] of [
      ["soft", nord],
      ["active", nord.active as typeof nord],
    ] as const) {
      for (const [t] of palette.stops)
        check(`${label} ${t}°`, slotColor({ t: "00:00", temp: t }, palette));
      for (const [p, c] of Object.entries(palette.presets)) check(`${label} ${p}`, c);
    }
    for (let t = 16; t <= 24; t += 0.5) {
      check(`soft ${t}°`, slotColor({ t: "00:00", temp: t }, nord));
      check(`active ${t}°`, activeColor({ t: "00:00", temp: t }, nord));
    }
    expect(failures).toEqual([]);
  });
});
