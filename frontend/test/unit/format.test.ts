import { describe, expect, it } from "vitest";
import { compactTemp, fitsPart, fmt, labelParts, presetName, slotLabel } from "../../src/format";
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
    expect(fitsPart({ text: "21°" }, 30)).toBe(true);
    expect(fitsPart({ text: "Schlafen 17°" }, 30)).toBe(false);
    expect(fitsPart({ icon: "leaf", text: "18°" }, 40)).toBe(false);
  });

  it("writes segment labels as 17° / 21,5° and presets as symbol plus temperature", () => {
    const eco = { t: "06:00", preset: "eco" };
    expect(labelParts(eco, { eco: 18 })).toEqual([
      { icon: "leaf", text: "18°" },
      { text: "18°" },
      { icon: "leaf", text: "" },
    ]);
    expect(labelParts({ t: "06:00", preset: "sleep" }, { sleep: 17.5 })[0]).toEqual({
      icon: "weather-night",
      text: "17,5°",
    });
    // whole degrees never carry a decimal, half degrees keep it, in every variant
    expect(labelParts({ t: "06:00", temp: 17 }, {})).toEqual([{ text: "17°" }]);
    expect(labelParts({ t: "06:00", temp: 21.5 }, {})).toEqual([{ text: "21,5°" }]);
    expect(labelParts({ t: "06:00", preset: "eco" }, {})).toEqual([
      { icon: "leaf", text: "Eco" },
      { icon: "leaf", text: "" },
    ]);
    expect(labelParts({ t: "06:00", preset: "custom" }, { custom: 19 })[0]).toEqual({
      text: "Custom 19°",
    });
    expect(labelParts(null, {})).toEqual([]);
  });
});

describe("colours", () => {
  const nord = schemeOf("nord");

  it("interpolates between stops and clamps", () => {
    expect(tempColor(16, nord)).toBe("#55769f");
    expect(tempColor(10, nord)).toBe("#55769f");
    expect(tempColor(30, nord)).toBe("#b5555f");
    expect(tempColor(17, nord)).toBe("#6b8cb0");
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
    expect(textOn("#ffffff")).toBe("#0f1216");
    expect(textOn("#000000")).toBe("#ffffff");
    expect(textOn("var(--x)")).toBe("#ffffff");
    expect(vivid("var(--x)")).toBe("var(--x)");
    expect(vivid("#808080")).toMatch(/^#[0-9a-f]{6}$/);
  });
});
