import { describe, expect, it } from "vitest";
import { parseImport } from "../../src/backup";

describe("import preview", () => {
  it("reads an export of the integration", () => {
    const data = { version: 1, minor_version: 4, data: { rooms: { "climate.bad": {} } } };
    expect(parseImport(JSON.stringify(data))).toEqual({
      kind: "export",
      rooms: ["climate.bad"],
      time: null,
      payload: { data },
    });
  });

  it("reads a backup of the YAML package and the newest line of its log file", () => {
    const backup = {
      heizplan_backup: 5,
      zeit: "2026-12-01T10:00:00Z",
      plans: { "climate.bad": {}, x: {} },
    };
    expect(parseImport(JSON.stringify(backup))).toMatchObject({
      kind: "legacy",
      rooms: ["climate.bad"],
    });
    const older = { ...backup, plans: {} };
    const text = `2026-11-01 ${JSON.stringify(older)}\n2026-12-01 ${JSON.stringify(backup)}\nkaputt {`;
    expect(parseImport(text)).toMatchObject({
      kind: "legacy",
      rooms: ["climate.bad"],
      payload: { text },
    });
  });

  it("rejects anything else", () => {
    expect(parseImport("{}")).toBeNull();
    expect(parseImport("[1]")).toBeNull();
    expect(parseImport("hallo")).toBeNull();
  });
});
