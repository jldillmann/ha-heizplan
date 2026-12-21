import { nothing } from "lit";
import { describe, expect, it } from "vitest";

import { HeizplanTimelineFeature } from "../../src/tile-feature";
import { API_VERSION } from "../../src/types";

describe("HeizplanTimelineFeature", () => {
  it("renders nothing for another interface version", () => {
    // without a DOM the element cannot be constructed: only what render() reads
    const feature = Object.create(HeizplanTimelineFeature.prototype) as object;
    Object.assign(feature, {
      context: { entity_id: "climate.bad" },
      data: { api_version: API_VERSION + 1, rooms: { "climate.bad": {} } },
      hass: { states: { "climate.bad": {} } },
    });
    expect((feature as { render(): unknown }).render()).toBe(nothing);
  });
});
