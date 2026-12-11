import { describe, expect, it } from "vitest";
import { compactTemp, fits, fmt, labelVariants, presetName, slotLabel } from "../../src/format";
import { activeColor, schemeOf, slotColor, tempColor, textOn, vivid } from "../../src/colors";

describe("format", () => {
  it("formats temperatures with a German comma", () => {
    expect(fmt(21)).toBe("21,0");
    expect(fmt("19.5")).toBe("19,5");
    expect(fmt(null)).toBe("–");
    expect(fmt("")).toBe("–");
    expect(fmt("x")).toBe("–");
    expect(compactTemp(21)).toBe("21°");
    expect(compactTemp(21.5)).toBe("21,5°");
  });

  it("names presets", () => {
    expect(presetName("sleep")).toBe("Schlafen");
    expect(presetName("custom")).toBe("Custom");
    expect(presetName(null)).toBe("");
  });

  it("labels slots with preset temperatures", () => {
    expect(slotLabel({ t: "06:00", temp: 21 })).toBe("21,0°");
    expect(slotLabel({ t: "06:00", preset: "eco" }, { eco: 18 })).toBe("Eco 18,0°");
    expect(slotLabel({ t: "06:00", preset: "eco" })).toBe("Eco");
    expect(slotLabel(null)).toBe("–");
    expect(labelVariants({ t: "06:00", preset: "eco" }, { eco: 18 })).toEqual([
      "Eco 18,0°",
      "Eco 18°",
      "18°",
      "Eco",
    ]);
    expect(labelVariants({ t: "06:00", temp: 21.5 }, {})).toEqual(["21,5°", "21,5°"]);
    expect(labelVariants(null, {})).toEqual([]);
    expect(fits("21°", 30)).toBe(true);
    expect(fits("Schlafen 17,0°", 30)).toBe(false);
  });
});

describe("colours", () => {
  const nord = schemeOf("nord");

  it("interpolates between stops and clamps", () => {
    expect(tempColor(16, nord)).toBe("#5e81ac");
    expect(tempColor(10, nord)).toBe("#5e81ac");
    expect(tempColor(30, nord)).toBe("#bf616a");
    expect(tempColor(17, nord)).toBe("#7091b7");
    expect(tempColor(null, nord)).toContain("var(");
  });

  it("uses the saturated palette for the active segment (Nordisch)", () => {
    const slot = { t: "06:00", temp: 21 };
    expect(slotColor(slot, nord)).toBe("#ebcb8b");
    expect(activeColor(slot, nord)).toBe("#e3b34a");
    expect(activeColor({ t: "06:00", preset: "eco" }, nord)).toBe("#78ad5e");
    expect(slotColor({ t: "06:00", preset: "unknown" }, nord)).toBe("#8d6e63");
  });

  it("makes other schemes vivid and picks readable text", () => {
    const rainbow = schemeOf("regenbogen");
    expect(activeColor({ t: "06:00", temp: 21 }, rainbow)).toBe(vivid(tempColor(21, rainbow)));
    expect(schemeOf("unbekannt").name).toBe("Nordisch");
    expect(textOn("#ffffff")).toBe("#2b2b2b");
    expect(textOn("#000000")).toBe("#fff");
    expect(textOn("var(--x)")).toBe("#fff");
    expect(vivid("var(--x)")).toBe("var(--x)");
    expect(vivid("#808080")).toMatch(/^#[0-9a-f]{6}$/);
  });
});
