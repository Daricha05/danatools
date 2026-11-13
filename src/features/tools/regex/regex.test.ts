import { describe, expect, it } from "vitest";
import { highlightSegments, MAX_MATCHES, runRegex, sanitizeFlags } from "./regex";

describe("runRegex", () => {
  it("trouve toutes les correspondances avec le drapeau g", () => {
    const result = runRegex({ pattern: "\\d+", flags: "g", text: "Lot 12, porte 345" });
    expect(result).toMatchObject({
      ok: true,
      matches: [
        { start: 4, end: 6, text: "12" },
        { start: 14, end: 17, text: "345" },
      ],
    });
  });

  it("ne garde que la première correspondance sans g", () => {
    const result = runRegex({ pattern: "\\d+", flags: "", text: "12 et 34" });
    expect(result.ok && result.matches.map((m) => m.text)).toEqual(["12"]);
  });

  it("restitue les groupes numérotés et nommés", () => {
    const result = runRegex({
      pattern: "(?<jour>\\d{2})/(\\d{2})/(?<annee>\\d{4})",
      flags: "g",
      text: "Facture du 13/11/2026",
    });
    expect(result.ok && result.matches[0]!.groups).toEqual([
      { index: 1, name: "jour", value: "13" },
      { index: 2, value: "11" },
      { index: 3, name: "annee", value: "2026" },
    ]);
  });

  it("ne boucle pas sur les correspondances vides", () => {
    const result = runRegex({ pattern: "a*", flags: "g", text: "baaab" });
    expect(result.ok && result.matches.map((m) => m.text)).toEqual(["", "aaa", "", ""]);
  });

  it("applique un remplacement avec références", () => {
    const result = runRegex({
      pattern: "(\\w+)@(\\w+)",
      flags: "g",
      text: "contact@danatools et info@exemple",
      replacement: "$2 ← $1",
    });
    expect(result.ok && result.replaced).toBe("danatools ← contact et exemple ← info");
  });

  it("explique une expression invalide", () => {
    expect(runRegex({ pattern: "(abc", flags: "g", text: "abc" })).toMatchObject({
      ok: false,
      error: expect.stringMatching(/^Expression régulière invalide/),
    });
  });

  it("limite le nombre de correspondances", () => {
    const result = runRegex({ pattern: "a", flags: "g", text: "a".repeat(MAX_MATCHES + 50) });
    expect(result).toMatchObject({ ok: true, truncated: true });
    expect(result.ok && result.matches).toHaveLength(MAX_MATCHES);
  });

  it("ignore les drapeaux inconnus", () => {
    expect(sanitizeFlags("gixgg")).toBe("gi");
  });
});

describe("highlightSegments", () => {
  it("alterne texte et correspondances", () => {
    const result = runRegex({ pattern: "\\d+", flags: "g", text: "a1b22c" });
    expect(result.ok && highlightSegments("a1b22c", result.matches)).toEqual([
      { text: "a", match: null },
      { text: "1", match: 0 },
      { text: "b", match: null },
      { text: "22", match: 1 },
      { text: "c", match: null },
    ]);
  });
});
