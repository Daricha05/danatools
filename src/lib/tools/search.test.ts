import { describe, expect, it } from "vitest";
import { categories, tools } from "./registry";
import { normalizeText, searchTools } from "./search";

const slugs = (query: string) => searchTools(tools, query, categories).map((tool) => tool.slug);

describe("normalizeText", () => {
  it("retire accents et majuscules", () => {
    expect(normalizeText("  Générateur de DEVIS ")).toBe("generateur de devis");
  });
});

describe("searchTools", () => {
  it("renvoie tous les outils pour une requête vide", () => {
    expect(slugs("")).toHaveLength(tools.length);
    expect(slugs("   ")).toHaveLength(tools.length);
  });

  it("ignore la casse et les accents", () => {
    expect(slugs("TVA")).toEqual(["calculateur-tva"]);
    expect(slugs("generateur de factures")).toEqual(["generateur-facture"]);
    expect(slugs("sécurité")).toContain("generateur-mot-de-passe");
  });

  it("cherche aussi dans les mots-clés et la catégorie", () => {
    expect(slugs("invoice")).toEqual(["generateur-facture"]);
    expect(slugs("développeurs")).toEqual([
      "generateur-qr-code",
      "formateur-json",
      "generateur-mot-de-passe",
    ]);
  });

  it("exige tous les termes et place les correspondances de nom en premier", () => {
    expect(slugs("ariary pdf")).toEqual(["generateur-facture"]);
    const results = slugs("ariary");
    expect(results).toContain("convertisseur-devises");
    expect(results).toContain("generateur-facture");
  });

  it("renvoie une liste vide quand rien ne correspond", () => {
    expect(slugs("photoshop")).toEqual([]);
  });
});
