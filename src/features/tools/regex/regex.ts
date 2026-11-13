/**
 * Exécution d'une expression régulière JavaScript sur un texte. Fonction pure, appelée dans
 * un Web Worker (voir `regex.worker.ts`) pour qu'une expression coûteuse ne bloque pas la page.
 */

export const REGEX_FLAGS = ["g", "i", "m", "s", "u"] as const;
export type RegexFlag = (typeof REGEX_FLAGS)[number];

export const MAX_MATCHES = 1000;
export const MAX_TEXT_LENGTH = 200_000;

export interface RegexGroup {
  /** Numéro du groupe capturant (1, 2…). */
  index: number;
  name?: string;
  value: string | undefined;
}

export interface RegexMatch {
  start: number;
  end: number;
  text: string;
  groups: RegexGroup[];
}

export interface RegexRequest {
  pattern: string;
  flags: string;
  text: string;
  /** Texte de remplacement ($1, $<nom>…) ; absent pour ne pas calculer de remplacement. */
  replacement?: string;
}

export type RegexResult =
  | { ok: true; matches: RegexMatch[]; truncated: boolean; replaced?: string }
  | { ok: false; error: string };

/** Ne garde que les drapeaux connus, sans doublon, dans un ordre stable. */
export function sanitizeFlags(flags: string): string {
  return REGEX_FLAGS.filter((flag) => flags.includes(flag)).join("");
}

export function runRegex({ pattern, flags, text, replacement }: RegexRequest): RegexResult {
  if (pattern === "") return { ok: true, matches: [], truncated: false };
  if (text.length > MAX_TEXT_LENGTH) {
    return { ok: false, error: "Le texte dépasse 200 000 caractères, la taille maximale testée." };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, sanitizeFlags(flags));
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    return { ok: false, error: `Expression régulière invalide. ${detail}`.trim() };
  }

  // Noms des groupes, dans l'ordre d'apparition des parenthèses capturantes.
  const names = new Map<number, string>();
  if (regex.source.includes("(?<")) {
    let groupIndex = 0;
    const scanner = /\\.|\[(?:\\.|[^\]])*\]|\((\?<([A-Za-z_$][\w$]*)>|\?)?/g;
    for (const token of regex.source.matchAll(scanner)) {
      if (!token[0].startsWith("(")) continue;
      if (token[1] === "?") continue; // groupe non capturant ou assertion
      groupIndex++;
      if (token[2]) names.set(groupIndex, token[2]);
    }
  }

  const toMatch = (match: RegExpExecArray): RegexMatch => ({
    start: match.index,
    end: match.index + match[0].length,
    text: match[0],
    groups: match.slice(1).map((value, i) => {
      const name = names.get(i + 1);
      return name ? { index: i + 1, name, value } : { index: i + 1, value };
    }),
  });

  const matches: RegexMatch[] = [];
  let truncated = false;
  if (regex.global) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (matches.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }
      matches.push(toMatch(match));
      // Correspondance vide : avancer pour éviter une boucle infinie.
      if (match[0] === "")
        regex.lastIndex += regex.unicode
          ? text.codePointAt(regex.lastIndex)! > 0xffff
            ? 2
            : 1
          : 1;
    }
  } else {
    const match = regex.exec(text);
    if (match) matches.push(toMatch(match));
  }

  const result: RegexResult = { ok: true, matches, truncated };
  if (replacement !== undefined) {
    regex.lastIndex = 0;
    result.replaced = text.replace(regex, replacement);
  }
  return result;
}

/** Découpe le texte en segments, correspondances marquées, pour le surlignage. */
export function highlightSegments(
  text: string,
  matches: RegexMatch[],
): { text: string; match: number | null }[] {
  const segments: { text: string; match: number | null }[] = [];
  let cursor = 0;
  matches.forEach((match, index) => {
    if (match.end === match.start) return;
    if (match.start > cursor) segments.push({ text: text.slice(cursor, match.start), match: null });
    segments.push({ text: text.slice(match.start, match.end), match: index });
    cursor = match.end;
  });
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: null });
  return segments;
}
