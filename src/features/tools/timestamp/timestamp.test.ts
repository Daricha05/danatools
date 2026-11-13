import { describe, expect, it } from "vitest";
import {
  formatInTimeZone,
  formatRelative,
  parseTimestamp,
  parseWallTime,
  timeZoneOffsetMs,
  zonedTimeToEpoch,
} from "./timestamp";

describe("parseTimestamp", () => {
  it("détecte secondes et millisecondes", () => {
    expect(parseTimestamp("1763021400")).toEqual({ ok: true, ms: 1_763_021_400_000, unit: "s" });
    expect(parseTimestamp("1763021400123")).toEqual({
      ok: true,
      ms: 1_763_021_400_123,
      unit: "ms",
    });
    expect(parseTimestamp("1 763 021 400")).toMatchObject({ ok: true, unit: "s" });
  });

  it("respecte une unité imposée et les dates avant 1970", () => {
    expect(parseTimestamp("1000", "ms")).toEqual({ ok: true, ms: 1000, unit: "ms" });
    expect(parseTimestamp("-86400")).toEqual({ ok: true, ms: -86_400_000, unit: "s" });
  });

  it("refuse les saisies invalides", () => {
    expect(parseTimestamp("")).toMatchObject({ ok: false });
    expect(parseTimestamp("13/11/2026")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/chiffres/),
    });
    expect(parseTimestamp("9".repeat(20))).toMatchObject({
      ok: false,
      error: expect.stringMatching(/hors/),
    });
  });
});

describe("fuseaux horaires", () => {
  it("connaît le décalage de Madagascar (UTC+3, sans heure d'été)", () => {
    expect(timeZoneOffsetMs(Date.UTC(2026, 0, 1), "Indian/Antananarivo")).toBe(3 * 3_600_000);
    expect(timeZoneOffsetMs(Date.UTC(2026, 6, 1), "Indian/Antananarivo")).toBe(3 * 3_600_000);
  });

  it("gère l'heure d'été de Paris", () => {
    expect(timeZoneOffsetMs(Date.UTC(2026, 0, 15), "Europe/Paris")).toBe(3_600_000);
    expect(timeZoneOffsetMs(Date.UTC(2026, 6, 15), "Europe/Paris")).toBe(7_200_000);
  });

  it("convertit une heure locale d'un fuseau en horodatage", () => {
    const wall = { year: 2026, month: 11, day: 13, hour: 8, minute: 30, second: 0 };
    expect(zonedTimeToEpoch(wall, "UTC")).toBe(Date.UTC(2026, 10, 13, 8, 30));
    expect(zonedTimeToEpoch(wall, "Indian/Antananarivo")).toBe(Date.UTC(2026, 10, 13, 5, 30));
    expect(zonedTimeToEpoch({ ...wall, month: 7 }, "Europe/Paris")).toBe(
      Date.UTC(2026, 6, 13, 6, 30),
    );
  });

  it("formate dans le fuseau demandé", () => {
    expect(formatInTimeZone(Date.UTC(2026, 10, 13, 5, 30), "Indian/Antananarivo")).toBe(
      "vendredi 13 novembre 2026 à 08:30:00",
    );
  });
});

describe("utilitaires", () => {
  it("lit la valeur d'un champ datetime-local", () => {
    expect(parseWallTime("2026-11-13T08:30")).toEqual({
      year: 2026,
      month: 11,
      day: 13,
      hour: 8,
      minute: 30,
      second: 0,
    });
    expect(parseWallTime("13/11/2026")).toBeNull();
  });

  it("exprime une durée relative", () => {
    const now = Date.UTC(2026, 10, 13);
    expect(formatRelative(now - 3 * 86_400_000, now)).toBe("il y a 3 jours");
    expect(formatRelative(now + 2 * 3_600_000, now)).toBe("dans 2 heures");
  });
});
