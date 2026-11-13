/**
 * Conversion entre horodatage Unix et date, dans n'importe quel fuseau horaire (API Intl).
 */

export type TimestampUnit = "s" | "ms";

export type ParsedTimestamp =
  { ok: true; ms: number; unit: TimestampUnit } | { ok: false; error: string };

/** Limite des dates JavaScript : ±100 millions de jours autour de 1970. */
const MAX_MS = 8.64e15;

/**
 * Lit un horodatage. Sans unité imposée, une valeur de plus de 11 chiffres est comprise en
 * millisecondes (10¹¹ secondes correspondrait à l'an 5138).
 */
export function parseTimestamp(
  raw: string,
  unit: TimestampUnit | "auto" = "auto",
): ParsedTimestamp {
  const text = raw.trim().replace(/[\s  _]/g, "");
  if (text === "") return { ok: false, error: "Saisissez un horodatage." };
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return {
      ok: false,
      error: "Un horodatage Unix ne contient que des chiffres, par exemple 1763021400.",
    };
  }
  const value = Number(text);
  const detected: TimestampUnit = unit === "auto" ? (Math.abs(value) >= 1e11 ? "ms" : "s") : unit;
  const ms = detected === "s" ? value * 1000 : value;
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) {
    return { ok: false, error: "Cet horodatage est hors des dates représentables." };
  }
  return { ok: true, ms: Math.round(ms), unit: detected };
}

/** Décalage du fuseau par rapport à UTC à l'instant `ms`, en millisecondes (heure d'été comprise). */
export function timeZoneOffsetMs(ms: number, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(ms))
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  ) as Record<string, number>;
  const asUtc = Date.UTC(
    parts.year!,
    parts.month! - 1,
    parts.day!,
    parts.hour!,
    parts.minute!,
    parts.second!,
  );
  return asUtc - Math.floor(ms / 1000) * 1000;
}

export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Instant (millisecondes Unix) correspondant à une heure « murale » dans un fuseau donné. */
export function zonedTimeToEpoch(wall: WallTime, timeZone: string): number {
  const guess = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second);
  const first = guess - timeZoneOffsetMs(guess, timeZone);
  // Second passage : corrige les changements d'heure (heure d'été).
  return guess - timeZoneOffsetMs(first, timeZone);
}

/** Lit la valeur d'un champ `datetime-local` (« 2026-11-13T08:30[:00] »). */
export function parseWallTime(value: string): WallTime | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second] = match;
  return {
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(hour),
    minute: Number(minute),
    second: Number(second ?? 0),
  };
}

export function formatInTimeZone(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(ms));
}

/** Durée relative lisible : « il y a 3 jours », « dans 2 heures ». */
export function formatRelative(ms: number, now: number): string {
  const formatter = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  const seconds = Math.round((ms - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.trunc(seconds / size), unit);
  }
  return formatter.format(seconds, "second");
}
