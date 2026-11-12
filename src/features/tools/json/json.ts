/**
 * Validation, formatage et minification de JSON, entièrement locales.
 * `JSON.parse` fait le travail ; en cas d'erreur, un analyseur dédié localise le problème
 * (ligne, colonne) et l'explique en français, de façon identique dans tous les navigateurs.
 */

export type JsonIndent = "2" | "4" | "tab";

export interface JsonError {
  message: string;
  /** Position (index de caractère) de l'erreur, quand elle est connue. */
  position?: number;
  line?: number;
  column?: number;
}

export type JsonParseResult = { ok: true; value: unknown } | { ok: false; error: JsonError };

/** Taille maximale traitée, pour ne pas figer le navigateur (5 Mo). */
export const MAX_JSON_LENGTH = 5_000_000;

export function parseJson(text: string): JsonParseResult {
  if (text.trim() === "") return { ok: false, error: { message: "Le JSON est vide." } };
  if (text.length > MAX_JSON_LENGTH) {
    return { ok: false, error: { message: "Le texte dépasse 5 Mo, la taille maximale traitée." } };
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    const located = findJsonError(text);
    if (!located) return { ok: false, error: { message: "JSON invalide." } };
    return { ok: false, error: { ...located, ...lineAndColumn(text, located.position) } };
  }
}

export function formatJson(value: unknown, indent: JsonIndent): string {
  return JSON.stringify(value, null, indent === "tab" ? "\t" : Number(indent));
}

export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}

/** Ligne et colonne (à partir de 1) d'une position dans le texte. */
export function lineAndColumn(text: string, position: number): { line: number; column: number } {
  const before = text.slice(0, position);
  const line = before.split("\n").length;
  const column = position - before.lastIndexOf("\n");
  return { line, column };
}

class JsonSyntaxError extends Error {
  constructor(
    message: string,
    readonly position: number,
  ) {
    super(message);
  }
}

const quote = (char: string) => `« ${char} »`;

/** Analyse le texte et renvoie la première erreur, ou `null` si le JSON est valide. */
export function findJsonError(text: string): { message: string; position: number } | null {
  let i = 0;

  const fail = (message: string, at = i): never => {
    throw new JsonSyntaxError(message, at);
  };

  const skipWhitespace = () => {
    while (i < text.length && " \t\n\r".includes(text[i]!)) i++;
  };

  const expectEnd = (what: string) => {
    if (i >= text.length) fail(`Fin du texte inattendue : ${what} manquant.`);
  };

  const parseString = () => {
    i++; // guillemet ouvrant
    while (true) {
      expectEnd("guillemet fermant");
      const char = text[i]!;
      if (char === '"') {
        i++;
        return;
      }
      if (char === "\\") {
        const next = text[i + 1];
        if (next === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
            fail("Séquence \\u invalide : 4 chiffres hexadécimaux attendus.");
          }
          i += 6;
        } else if (next !== undefined && '"\\/bfnrt'.includes(next)) {
          i += 2;
        } else {
          fail("Séquence d'échappement invalide dans une chaîne.");
        }
        continue;
      }
      if (char.charCodeAt(0) < 0x20) {
        fail(
          char === "\n"
            ? "Retour à la ligne dans une chaîne : utilisez \\n ou fermez le guillemet."
            : "Caractère de contrôle non échappé dans une chaîne.",
        );
      }
      i++;
    }
  };

  const parseNumber = () => {
    const match = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if (!match || match[0] === "-") fail("Nombre invalide.");
    i += match![0].length;
    if (i < text.length && /[0-9.]/.test(text[i]!)) {
      fail("Nombre invalide (zéro initial ou point mal placé).");
    }
  };

  const parseValue = (): void => {
    skipWhitespace();
    expectEnd("valeur");
    const char = text[i]!;
    if (char === "{") return parseObject();
    if (char === "[") return parseArray();
    if (char === '"') return parseString();
    if (char === "-" || (char >= "0" && char <= "9")) return parseNumber();
    for (const literal of ["true", "false", "null"]) {
      if (text.startsWith(literal, i)) {
        i += literal.length;
        return;
      }
    }
    if (char === "'") fail('Les chaînes doivent être entre guillemets doubles ("), pas simples.');
    if (char === "}" || char === "]") fail(`Valeur attendue avant ${quote(char)}.`);
    fail(
      "Valeur inattendue : utilisez une chaîne, un nombre, un objet, un tableau, true, false ou null.",
    );
  };

  const parseObject = () => {
    i++; // {
    skipWhitespace();
    if (text[i] === "}") {
      i++;
      return;
    }
    while (true) {
      skipWhitespace();
      expectEnd("accolade fermante « } »");
      if (text[i] === "'") fail('Les clés doivent être entre guillemets doubles ("), pas simples.');
      if (text[i] !== '"') fail("Clé entre guillemets doubles attendue.");
      parseString();
      skipWhitespace();
      if (text[i] !== ":") fail("Deux-points « : » attendu après la clé.");
      i++;
      parseValue();
      skipWhitespace();
      expectEnd("accolade fermante « } »");
      if (text[i] === "}") {
        i++;
        return;
      }
      if (text[i] !== ",") fail("Virgule « , » ou accolade fermante « } » attendue.");
      const commaAt = i;
      i++;
      skipWhitespace();
      if (text[i] === "}") fail("Virgule en trop avant « } ».", commaAt);
    }
  };

  const parseArray = () => {
    i++; // [
    skipWhitespace();
    if (text[i] === "]") {
      i++;
      return;
    }
    while (true) {
      parseValue();
      skipWhitespace();
      expectEnd("crochet fermant « ] »");
      if (text[i] === "]") {
        i++;
        return;
      }
      if (text[i] !== ",") fail("Virgule « , » ou crochet fermant « ] » attendu.");
      const commaAt = i;
      i++;
      skipWhitespace();
      if (text[i] === "]") fail("Virgule en trop avant « ] ».", commaAt);
    }
  };

  try {
    parseValue();
    skipWhitespace();
    if (i < text.length) fail("Contenu inattendu après la fin du JSON.");
    return null;
  } catch (error) {
    if (error instanceof JsonSyntaxError)
      return { message: error.message, position: error.position };
    // Imbrication trop profonde pour l'analyseur (débordement de pile).
    return {
      message: "JSON invalide (structure trop profonde pour localiser l'erreur).",
      position: 0,
    };
  }
}
