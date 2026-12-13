import { describe, expect, it } from "vitest";
import { SCHEMES } from "../../src/colors";
import { timelineContext } from "../../src/room-context";
import type { CardState } from "../../src/types";

const ABSENCE = {
  id: "a",
  name: "",
  start: "2026-12-12T08:00",
  end: "2026-12-14T18:00",
  temp: 16,
  temps: {},
};

function state(rooms: Record<string, { enabled: boolean }>): CardState {
  return {
    rooms: Object.fromEntries(
      Object.entries(rooms).map(([id, r]) => [id, { ...r, days: [], exceptions: {} }]),
    ),
    absences: [ABSENCE],
    settings: { holidays: false },
    holidays: {},
  } as unknown as CardState;
}

describe("absences in the timeline of a room", () => {
  const ctx = timelineContext(
    undefined,
    state({ "climate.on": { enabled: true }, "climate.paused": { enabled: false } }),
    SCHEMES.nord as (typeof SCHEMES)[string],
    400,
  );

  it("are drawn for a room that follows its plan", () => {
    expect(ctx.absences("climate.on")).toEqual([ABSENCE]);
  });

  it("are not drawn for a paused room or a room without plan: the integration leaves them alone", () => {
    expect(ctx.absences("climate.paused")).toBeNull();
    expect(ctx.absences("climate.none")).toBeNull();
  });
});
