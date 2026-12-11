import { describe, expect, it, vi } from "vitest";
import { HeizplanApi, errorText } from "../../src/api";
import type { HomeAssistant } from "../../src/hass";

describe("api", () => {
  it("calls actions over the websocket (no extra error toast)", async () => {
    const callWS = vi.fn().mockResolvedValue({ response: { rooms: 2, warnings: [] } });
    const callService = vi.fn();
    const api = new HeizplanApi(() => ({ callWS, callService }) as unknown as HomeAssistant);
    await api.toggle("switch.heizplan_aktiv");
    await api.setOrder(["climate.bad"]);
    expect(await api.importData({ text: "x" }, false)).toEqual({ rooms: 2, warnings: [] });
    expect(callService).not.toHaveBeenCalled();
    expect(callWS.mock.calls.map((c: unknown[]) => c[0])).toEqual([
      {
        type: "call_service",
        domain: "switch",
        service: "toggle",
        service_data: { entity_id: "switch.heizplan_aktiv" },
      },
      {
        type: "call_service",
        domain: "heizplan",
        service: "set_order",
        service_data: { entity_id: ["climate.bad"] },
      },
      {
        type: "call_service",
        domain: "heizplan",
        service: "import",
        service_data: { text: "x", include_settings: false },
        return_response: true,
      },
    ]);
  });

  it("backs up through the action and returns the number of plans", async () => {
    const callWS = vi.fn().mockResolvedValue({ response: { rooms: 3 } });
    const api = new HeizplanApi(() => ({ callWS }) as unknown as HomeAssistant);
    expect(await api.backup()).toBe(3);
    expect(callWS).toHaveBeenCalledWith({
      type: "call_service",
      domain: "heizplan",
      service: "backup",
      service_data: {},
      return_response: true,
    });
  });

  it("reads error messages", () => {
    expect(errorText(new Error("kaputt"))).toBe("kaputt");
    expect(errorText({ message: "m" })).toBe("m");
    expect(errorText({ error: { message: "e" } })).toBe("e");
    expect(errorText({ code: "c" })).toBe("c");
    expect(errorText(3)).toBe("3");
  });
});
