import { describe, expect, it } from "vitest";
import { toolWorkspaces } from "@/features/tools/workspaces";
import {
  categories,
  getCategoriesWithTools,
  getRelatedTools,
  getToolBySlug,
  tools,
} from "./registry";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe("registre des outils", () => {
  it("a des slugs uniques, stables et sans accent", () => {
    const slugs = tools.map((tool) => tool.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of [...slugs, ...categories.map((c) => c.slug)]) {
      expect(slug).toMatch(SLUG);
    }
  });

  it("rattache chaque outil à une catégorie existante", () => {
    const known = new Set(categories.map((c) => c.slug));
    for (const tool of tools) expect(known.has(tool.category)).toBe(true);
  });

  it("ne met un ruban que sur des outils mis en avant", () => {
    for (const tool of tools.filter((t) => t.ribbon)) expect(tool.featured).toBe(true);
  });

  it("contient les 8 outils du MVP", () => {
    expect(tools).toHaveLength(8);
    expect(getToolBySlug("calculateur-tva")?.name).toBe("Calculateur de TVA");
    expect(getToolBySlug("inconnu")).toBeUndefined();
  });

  it("ne marque « disponible » que des outils dont l'interface existe", () => {
    for (const tool of tools.filter((t) => t.status === "available")) {
      expect(toolWorkspaces[tool.slug], `interface manquante pour ${tool.slug}`).toBeDefined();
    }
  });

  it("propose des outils connexes de la même catégorie en priorité, sans l'outil lui-même", () => {
    const tva = getToolBySlug("calculateur-tva");
    expect(tva).toBeDefined();
    const related = getRelatedTools(tva!, 3);
    expect(related).toHaveLength(3);
    expect(related.map((t) => t.slug)).not.toContain("calculateur-tva");
    expect(related.every((t) => t.category === "business-finance")).toBe(true);
  });

  it("ne liste que les catégories non vides", () => {
    const listed = getCategoriesWithTools().map((c) => c.slug);
    for (const slug of listed) expect(tools.some((t) => t.category === slug)).toBe(true);
  });
});
