import { describe, expect, it } from "vitest";
import { CARD_VERSION, isStaleCard } from "../../src/version";

describe("isStaleCard", () => {
  it("is stale when the integration is another version than the card", () => {
    expect(isStaleCard("1.0.2", "1.0.1")).toBe(true);
    expect(isStaleCard("1.0.1", "1.0.2")).toBe(true);
  });

  it("is not stale with the same version", () => {
    expect(isStaleCard("1.0.2", "1.0.2")).toBe(false);
  });

  it("never warns in development builds or without a version", () => {
    expect(isStaleCard("1.0.2", "dev")).toBe(false);
    expect(isStaleCard("", "1.0.2")).toBe(false);
  });

  it("compares with the bundle's own version by default", () => {
    expect(CARD_VERSION).toBe("dev"); // tests run unbundled
    expect(isStaleCard("9.9.9")).toBe(false);
  });
});
