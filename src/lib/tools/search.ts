import type { ToolCategory, ToolDefinition } from "./types";

/** Minuscules sans accents ni signes diacritiques : « Générateur » → « generateur ». */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * Filtre les outils dont le nom, la description, les mots-clés ou la catégorie contiennent
 * tous les termes de la requête (insensible à la casse et aux accents).
 * Les outils dont le nom correspond passent en premier ; sinon l'ordre du registre est conservé.
 */
export function searchTools(
  tools: readonly ToolDefinition[],
  query: string,
  categories: readonly ToolCategory[] = [],
): ToolDefinition[] {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...tools];

  // Nom de la catégorie suivi de celui de sa parente : « informatique » trouve aussi les outils DevOps.
  const names = new Map(categories.map((c) => [c.slug, c.name]));
  const categoryNames = new Map(
    categories.map((c) => [
      c.slug,
      [c.name, c.parent ? (names.get(c.parent) ?? "") : ""].join(" "),
    ]),
  );
  const matches: { tool: ToolDefinition; nameHit: boolean }[] = [];

  for (const tool of tools) {
    const name = normalizeText(tool.name);
    const haystack = [
      name,
      normalizeText(tool.description),
      ...tool.keywords.map(normalizeText),
      normalizeText(categoryNames.get(tool.category) ?? ""),
    ].join(" ");

    if (terms.every((term) => haystack.includes(term))) {
      matches.push({ tool, nameHit: terms.every((term) => name.includes(term)) });
    }
  }

  return matches.sort((a, b) => Number(b.nameHit) - Number(a.nameHit)).map((match) => match.tool);
}
