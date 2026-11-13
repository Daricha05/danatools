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
    expect(slugs("devops")).toEqual([
      "convertisseur-timestamp",
      "calculateur-chmod",
      "calculateur-cidr",
    ]);
    expect(slugs("sécurité")).toEqual(
      expect.arrayContaining([
        "generateur-mot-de-passe",
        "generateur-hash",
        "generateur-uuid",
        "decodeur-jwt",
      ]),
    );
    expect(slugs("bearer")).toEqual(["decodeur-jwt"]);
    expect(slugs("404")).toEqual(["codes-http"]);
    expect(slugs("sha256")).toEqual(["generateur-hash"]);
    expect(slugs("guid")).toEqual(["generateur-uuid"]);
    expect(slugs("expression reguliere")).toEqual(["testeur-regex"]);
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

  it("trouve les outils d'une sous-catégorie par le nom de la catégorie parente", () => {
    const found = slugs("informatique");
    expect(found).toContain("calculateur-cidr");
    expect(found).toContain("decodeur-jwt");
    expect(found).not.toContain("calculateur-tva");
  });
});
