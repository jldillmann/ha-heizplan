import { describe, expect, it } from "vitest";
import { parseImport } from "../../src/backup";

describe("import preview", () => {
  it("reads an export of the integration", () => {
    const data = { version: 1, minor_version: 1, data: { rooms: { "climate.bad": {} } } };
    expect(parseImport(JSON.stringify(data))).toEqual({ rooms: ["climate.bad"], data });
  });

  it("reads the bare data of an export", () => {
    const data = { rooms: { "climate.bad": {}, "climate.kueche": {} } };
    expect(parseImport(JSON.stringify(data))).toEqual({
      rooms: ["climate.bad", "climate.kueche"],
      data,
    });
  });

  it("reads the newest line of the backup file", () => {
    const backup = (room: string) => ({
      version: 1,
      minor_version: 1,
      data: { rooms: { [room]: {} } },
    });
    const line = (room: string) => JSON.stringify(backup(room));
    const text = `2026-11-01 ${line("climate.alt")}\n2026-12-01 ${line("climate.neu")}\nkaputt {`;
    expect(parseImport(text)).toEqual({ rooms: ["climate.neu"], data: backup("climate.neu") });
  });

  it("rejects anything else", () => {
    expect(parseImport("{}")).toBeNull();
    expect(parseImport("[1]")).toBeNull();
    expect(parseImport("hallo")).toBeNull();
    // a backup of the old YAML package is not readable any more
    expect(parseImport('{"heizplan_backup":5,"plans":{"climate.bad":{}}}')).toBeNull();
  });
});
