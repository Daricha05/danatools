import { describe, expect, it } from "vitest";
import { formatUuid, generateUuids, inspectUuid, MAX_UUID_COUNT, uuidV4, uuidV7 } from "./uuid";

const CANONICAL = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("uuidV4", () => {
  it("respecte le format, la version 4 et la variante RFC", () => {
    for (let i = 0; i < 200; i++) {
      const uuid = uuidV4();
      expect(uuid).toMatch(CANONICAL);
      expect(uuid[14]).toBe("4");
      expect("89ab").toContain(uuid[19]);
    }
  });

  it("produit des valeurs uniques", () => {
    expect(new Set(Array.from({ length: 1000 }, () => uuidV4())).size).toBe(1000);
  });
});

describe("uuidV7", () => {
  it("encode l'horodatage en tête", () => {
    const now = Date.UTC(2026, 10, 13, 8, 30);
    const uuid = uuidV7(now, (bytes) => bytes.fill(0));
    expect(uuid).toBe(
      `${now
        .toString(16)
        .padStart(12, "0")
        .replace(/^(.{8})/, "$1-")}-7000-8000-000000000000`,
    );
    expect(inspectUuid(uuid)).toMatchObject({ valid: true, version: 7, timestamp: now });
  });

  it("se trie dans l'ordre chronologique", () => {
    const first = uuidV7(1_000);
    const second = uuidV7(2_000);
    expect([second, first].sort()).toEqual([first, second]);
  });
});

describe("format et génération par lot", () => {
  it("met en majuscules et retire les tirets", () => {
    const uuid = "0193b8c2-7f3a-7d2e-9c41-5b6e8f0a1c2d";
    expect(formatUuid(uuid, { uppercase: true, hyphens: false })).toBe(
      "0193B8C27F3A7D2E9C415B6E8F0A1C2D",
    );
  });

  it("borne la quantité demandée", () => {
    expect(generateUuids(4, 0, { uppercase: false, hyphens: true })).toHaveLength(1);
    expect(generateUuids(7, 5000, { uppercase: false, hyphens: true })).toHaveLength(
      MAX_UUID_COUNT,
    );
  });
});

describe("inspectUuid", () => {
  it("reconnaît les écritures courantes", () => {
    for (const input of [
      "550E8400-E29B-41D4-A716-446655440000",
      "{550e8400-e29b-41d4-a716-446655440000}",
      "urn:uuid:550e8400-e29b-41d4-a716-446655440000",
      "550e8400e29b41d4a716446655440000",
    ]) {
      expect(inspectUuid(input)).toMatchObject({
        valid: true,
        canonical: "550e8400-e29b-41d4-a716-446655440000",
        version: 4,
        rfcVariant: true,
      });
    }
  });

  it("signale l'UUID nul et les saisies invalides", () => {
    expect(inspectUuid("00000000-0000-0000-0000-000000000000")).toMatchObject({
      valid: true,
      nil: true,
    });
    expect(inspectUuid("pas-un-uuid")).toEqual({ valid: false });
  });
});
