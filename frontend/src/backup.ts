/**
 * Reading a backup for the import preview. Accepted: an export of the
 * integration (`heizplan.export`), a backup of the YAML package (JSON with
 * `heizplan_backup`) or the content of its backup log file (one JSON line
 * per backup, the newest last). The integration validates again.
 */

export interface ImportPreview {
  kind: "export" | "legacy";
  rooms: string[];
  /** time of the backup, if known (ISO) */
  time: string | null;
  payload: { data: Record<string, unknown> } | { text: string };
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function fromObject(o: Record<string, unknown>): Omit<ImportPreview, "payload"> | null {
  if ("heizplan_backup" in o && isObject(o.plans)) {
    return {
      kind: "legacy",
      rooms: Object.keys(o.plans).filter((e) => e.startsWith("climate.")),
      time: typeof o.zeit === "string" ? o.zeit : null,
    };
  }
  const inner = "version" in o && isObject(o.data) ? o.data : o;
  if (isObject(inner.rooms)) return { kind: "export", rooms: Object.keys(inner.rooms), time: null };
  return null;
}

function tryParse(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}

export function parseImport(text: string): ImportPreview | null {
  const whole = tryParse(text.trim());
  if (whole) {
    const preview = fromObject(whole);
    return preview ? { ...preview, payload: { data: whole } } : null;
  }
  // log file: newest valid line wins (the integration does the same)
  for (const line of text.split(/\r?\n/).reverse()) {
    const start = line.indexOf("{");
    if (start < 0) continue;
    const o = tryParse(line.slice(start));
    const preview = o ? fromObject(o) : null;
    if (preview) return { ...preview, payload: { text } };
  }
  return null;
}
