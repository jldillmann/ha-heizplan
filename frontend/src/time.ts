/**
 * Wall-clock time in the Home Assistant time zone, German 24 h formatting.
 *
 * All "today", "now" and weekday calculations use the time zone of Home
 * Assistant (`hass.config.time_zone`), also when the phone or browser is in
 * another one. Wall-clock times are represented as `Date` objects whose
 * *local* fields (getHours(), getDate() …) hold the time in that zone.
 */

export const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] as const;
export const DAYS_LONG = [
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
  "Sonntag",
] as const;

let haTimeZone: string | null = null;
let formatter: Intl.DateTimeFormat | null = null;
let formatterZone: string | null = null;

/** Set the Home Assistant time zone (from `hass.config.time_zone`). */
export function setTimeZone(zone: string | null | undefined): void {
  haTimeZone = zone ?? null;
}

export function timeZone(): string | null {
  return haTimeZone;
}

/** Wall-clock time of the instant `instant` in the Home Assistant time zone. */
export function toHA(instant: Date | string | number, zone: string | null = haTimeZone): Date {
  const d = instant instanceof Date ? instant : new Date(instant);
  if (!zone || Number.isNaN(d.getTime())) return new Date(d.getTime());
  try {
    if (formatterZone !== zone || !formatter) {
      formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      });
      formatterZone = zone;
    }
    const parts: Record<string, number> = {};
    for (const part of formatter.formatToParts(d)) parts[part.type] = Number(part.value);
    return new Date(
      parts.year ?? 1970,
      (parts.month ?? 1) - 1,
      parts.day ?? 1,
      (parts.hour ?? 0) % 24,
      parts.minute ?? 0,
      parts.second ?? 0,
    );
  } catch {
    return new Date(d.getTime());
  }
}

/** Current wall-clock time in the Home Assistant time zone. */
export const nowHA = (): Date => toHA(new Date(Date.now()));

export const pad = (n: number): string => String(n).padStart(2, "0");

/** Minutes since midnight of "HH:MM". */
export function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0) || 0;
}

/** "HH:MM" of minutes since midnight (clamped to the day). */
export function fromMin(minutes: number): string {
  const m = Math.max(0, Math.min(1439, Math.round(minutes)));
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export const minutesOf = (d: Date): number => d.getHours() * 60 + d.getMinutes();

export const isoDate = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromIso(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Weekday with Monday = 0 (like Python). */
export const weekday = (d: Date): number => (d.getDay() + 6) % 7;

export function addDays(d: Date, n: number): Date {
  const x = new Date(d.getTime());
  x.setDate(x.getDate() + n);
  return x;
}

/** Date of weekday `w` in the current week (today or the next 6 days). */
export const dateForWeekday = (w: number, today: Date): Date =>
  addDays(today, (w - weekday(today) + 7) % 7);

/** "24.12." */
export const dShort = (d: Date): string => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;

/** Whole days from `today` to `d` (calendar days, DST-safe). */
export const dayDiff = (d: Date, today: Date): number =>
  Math.round((fromIso(isoDate(d)).getTime() - fromIso(isoDate(today)).getTime()) / 86400000);

/** "heute, 24.12." / "morgen, 25.12." / "Mi, 27.12." */
export function dLabel(d: Date, today: Date): string {
  const diff = dayDiff(d, today);
  const rel = diff === 0 ? "heute" : diff === 1 ? "morgen" : DAYS[weekday(d)];
  return `${rel}, ${dShort(d)}`;
}

/** Local stamp "YYYY-MM-DDTHH:MM" (absences). */
export const localStamp = (d: Date): string =>
  `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function parseStamp(s: string): Date {
  const [day = "1970-01-01", t = "00:00"] = s.split("T");
  const x = fromIso(day);
  const [h, m] = t.split(":").map(Number);
  x.setHours(h ?? 0, m ?? 0, 0, 0);
  return x;
}

/** "Mo 01.02. 08:00" */
export function stampLabel(s: string): string {
  const d = parseStamp(s);
  return `${DAYS[weekday(d)]} ${dShort(d)} ${s.slice(11, 16)}`;
}

/** "Mo 01.02. 08:00" of an aware ISO timestamp in the Home Assistant time zone. */
export function instantLabel(iso: string): string {
  const d = toHA(new Date(iso));
  return Number.isNaN(d.getTime()) ? "" : `${DAYS[weekday(d)]} ${dShort(d)} ${hhmmOf(iso)}`;
}

/** "HH:MM" of an aware ISO timestamp in the Home Assistant time zone. */
export function hhmmOf(iso: string): string {
  const d = toHA(new Date(iso));
  return Number.isNaN(d.getTime()) ? "" : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "08:30" today, otherwise "Mi 09.12. 08:30". */
export function sinceLabel(iso: string, today: Date): string {
  const d = toHA(new Date(iso));
  if (Number.isNaN(d.getTime())) return "";
  return isoDate(d) === isoDate(today)
    ? hhmmOf(iso)
    : `${DAYS[weekday(d)]} ${dShort(d)} ${hhmmOf(iso)}`;
}

/** Duration as "H:MM h". */
export function fmtDur(ms: number): string {
  const m = Math.round(ms / 60000);
  return `${Math.floor(m / 60)}:${pad(m % 60)} h`;
}

/** Call `callback` at every full minute (the now line moves exactly when the clock does). Returns the stop function. */
export function everyMinute(callback: () => void): () => void {
  let interval: ReturnType<typeof setInterval> | undefined;
  const first = setTimeout(
    () => {
      callback();
      interval = setInterval(callback, 60000);
    },
    60000 - (Date.now() % 60000),
  );
  return () => {
    clearTimeout(first);
    clearInterval(interval);
  };
}
