import { describe, expect, it } from "vitest";
import {
  SCHEMES,
  contrastRatio,
  slotColor,
  activeColor,
  textOn,
  type Palette,
} from "../../src/colors";

const AA = 4.5;

describe("textOn", () => {
  it("picks the text colour with the higher contrast", () => {
    expect(textOn("#ffffff")).toBe("#000000");
    expect(textOn("#000000")).toBe("#ffffff");
    expect(textOn("#81a1c1")).toBe("#000000"); // soft 18 °C: white would only give 2.7
    expect(textOn("#55769f")).toBe("#ffffff");
    for (const bg of ["#81a1c1", "#d08770", "#9aa5b1", "#5a8fc8", "#78ad5e", "#8f6fae"]) {
      const fg = textOn(bg);
      const other = fg === "#ffffff" ? "#000000" : "#ffffff";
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

describe("segment colours of every scheme", () => {
  it("labels reach AA contrast on every stop, preset and temperature in between", () => {
    const failures: string[] = [];
    const check = (name: string, bg: string): void => {
      const ratio = contrastRatio(bg, textOn(bg));
      if (ratio < AA) failures.push(`${name} ${bg} ${ratio.toFixed(2)}`);
    };
    for (const [id, scheme] of Object.entries(SCHEMES)) {
      // the soft/base palette and, where there is one, the saturated palette of the active segment
      const palettes: [string, Palette][] = [[id, scheme]];
      if (scheme.active) palettes.push([`${id} active`, scheme.active]);
      for (const [label, palette] of palettes) {
        for (const [t] of palette.stops)
          check(`${label} ${t}°`, slotColor({ t: "00:00", temp: t }, palette));
        for (const [p, c] of Object.entries(palette.presets)) check(`${label} ${p}`, c);
      }
      // every half degree, as drawn inactive and as drawn active
      for (let t = 15; t <= 25; t += 0.5) {
        check(`${id} ${t}°`, slotColor({ t: "00:00", temp: t }, scheme));
        check(`${id} active ${t}°`, activeColor({ t: "00:00", temp: t }, scheme));
      }
      for (const preset of Object.keys(scheme.presets))
        check(`${id} active ${preset}`, activeColor({ t: "00:00", preset }, scheme));
    }
    expect(failures).toEqual([]);
  });
});

describe("red presets", () => {
  it("boost of Regenbogen and Ozean is dark enough for white text", () => {
    for (const id of ["regenbogen", "ozean"]) {
      const boost = SCHEMES[id]?.presets.boost ?? "";
      expect(contrastRatio(boost, "#ffffff")).toBeGreaterThanOrEqual(AA);
      expect(textOn(boost)).toBe("#ffffff");
    }
  });
});
