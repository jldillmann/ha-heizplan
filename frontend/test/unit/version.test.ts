import { describe, expect, it } from "vitest";
import { CARD_VERSION, cardMismatch } from "../../src/version";

describe("cardMismatch", () => {
  it("asks for a reload when the card is older than the integration", () => {
    expect(cardMismatch("1.0.2", "1.0.1")).toBe("reload");
    expect(cardMismatch("1.1.0", "1.0.9")).toBe("reload");
    expect(cardMismatch("2.0.0", "1.9.9")).toBe("reload");
    expect(cardMismatch("1.0.10", "1.0.9")).toBe("reload"); // numeric, not textual
  });

  it("asks for a restart when the card is newer than the integration", () => {
    expect(cardMismatch("1.0.1", "1.0.2")).toBe("restart");
    expect(cardMismatch("1.9.0", "1.10.0")).toBe("restart");
  });

  it("is quiet with the same version", () => {
    expect(cardMismatch("1.0.2", "1.0.2")).toBeNull();
    expect(cardMismatch("v1.0.2", "1.0.2")).toBeNull();
  });

  it("ranks a prerelease below its release", () => {
    expect(cardMismatch("1.0.0", "1.0.0-beta.2")).toBe("reload");
    expect(cardMismatch("1.0.0-beta.2", "1.0.0")).toBe("restart");
    expect(cardMismatch("1.0.0-beta.3", "1.0.0-beta.2")).toBe("reload");
    expect(cardMismatch("1.0.0-beta.2", "1.0.0-beta.10")).toBe("restart");
    expect(cardMismatch("1.0.0-beta.2", "1.0.0-beta.2")).toBeNull();
    expect(cardMismatch("1.0.1-beta.1", "1.0.0")).toBe("reload");
  });

  it("never warns in development builds, without a version or when unclear", () => {
    expect(cardMismatch("1.0.2", "dev")).toBeNull();
    expect(cardMismatch("", "1.0.2")).toBeNull();
    expect(cardMismatch("unknown", "1.0.2")).toBeNull();
    expect(cardMismatch("1.0.2", "1.x")).toBeNull();
  });

  it("compares with the bundle's own version by default", () => {
    expect(CARD_VERSION).toBe("dev"); // tests run unbundled
    expect(cardMismatch("9.9.9")).toBeNull();
  });
});
