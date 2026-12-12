/** Flatten a Lit template (without a DOM) into one string for assertions. */

interface TemplateLike {
  strings: readonly string[];
  values: readonly unknown[];
}

const isTemplate = (v: unknown): v is TemplateLike =>
  typeof v === "object" && v !== null && "strings" in v && "values" in v;

export function flatten(value: unknown): string {
  if (value === null || value === undefined || typeof value === "symbol") return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(flatten).join("");
  if (isTemplate(value)) {
    return value.strings.reduce(
      (out, str, i) => out + str + (i < value.values.length ? flatten(value.values[i]) : ""),
      "",
    );
  }
  if (typeof value === "object" && "values" in value && Array.isArray(value.values)) {
    // directive result (e.g. styleMap): its arguments
    return value.values.map(flatten).join("");
  }
  return JSON.stringify(value);
}
