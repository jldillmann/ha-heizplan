import { describe, expect, it } from "vitest";

import { renderMismatch } from "../../src/notices";
import { API_VERSION, type CardState } from "../../src/types";
import { flatten } from "./render";

const data = (version: string, api = API_VERSION): CardState =>
  ({ version, api_version: api }) as unknown as CardState;

const text = (state: CardState, card: string): string => flatten(renderMismatch(state, card));

describe("renderMismatch", () => {
  it("says nothing when card and integration match", () => {
    expect(text(data("1.2.0"), "1.2.0")).toBe("");
  });

  it("asks an older card to reload and a newer card for a restart", () => {
    expect(text(data("1.3.0"), "1.2.0")).toContain("bitte Seite neu laden");
    expect(text(data("1.3.0"), "1.2.0")).toContain("<button");
    expect(text(data("1.1.0"), "1.2.0")).toContain("bitte Home Assistant neu starten");
    expect(text(data("1.1.0"), "1.2.0")).not.toContain("<button");
  });

  it("chooses the hint by version when the interface differs", () => {
    const old = text(data("1.1.0", API_VERSION - 1), "1.2.0");
    expect(old).toContain("Schnittstelle");
    expect(old).toContain("Home Assistant neu starten");
    expect(old).not.toContain("<button");
    const newer = text(data("2.0.0", API_VERSION + 1), "1.2.0");
    expect(newer).toContain("Lade die Seite neu");
    expect(newer).toContain("<button");
  });
});
