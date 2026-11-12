import { describe, expect, it } from "vitest";
import { findJsonError, formatJson, lineAndColumn, minifyJson, parseJson } from "./json";

describe("parseJson", () => {
  it("accepte un JSON valide", () => {
    expect(parseJson('{"a": [1, 2, {"b": null}]}')).toEqual({
      ok: true,
      value: { a: [1, 2, { b: null }] },
    });
  });

  it("refuse un texte vide", () => {
    expect(parseJson("   ")).toEqual({ ok: false, error: { message: "Le JSON est vide." } });
  });

  it("localise l'erreur avec ligne et colonne", () => {
    const result = parseJson('{\n  "a": 1,\n  "b": 2,\n}');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.message).toBe("Virgule en trop avant « } ».");
      expect(result.error.line).toBe(3);
      expect(result.error.column).toBe(9);
    }
  });
});

describe("findJsonError", () => {
  it.each([
    ['{"a":1}', null],
    ["[1, 2, 3]", null],
    ['"texte"', null],
    ["-0.5e10", null],
    ["{'a': 1}", "Les clés doivent être entre guillemets doubles"],
    ["{\"a\": 'b'}", "Les chaînes doivent être entre guillemets doubles"],
    ['{"a" 1}', "Deux-points « : » attendu"],
    ['{"a": 1 "b": 2}', "Virgule « , » ou accolade fermante « } » attendue"],
    ["[1, 2,]", "Virgule en trop avant « ] »"],
    ['{"a": 1', "Fin du texte inattendue"],
    ['{"a": "x', "guillemet fermant manquant"],
    ['{"a": tru}', "Valeur inattendue"],
    ['{"a": 01}', "Nombre invalide"],
    ['{"a": 1} x', "Contenu inattendu après la fin du JSON"],
    ['{"a": "\\x"}', "Séquence d'échappement invalide"],
    ['{"a": "ligne\nsuivante"}', "Retour à la ligne dans une chaîne"],
  ])("analyse %j", (text, expected) => {
    const error = findJsonError(text);
    if (expected === null) expect(error).toBeNull();
    else expect(error?.message).toContain(expected);
  });

  it("donne la position du problème", () => {
    expect(findJsonError('{"a" 1}')?.position).toBe(5);
  });

  it("concorde avec JSON.parse sur la validité", () => {
    const samples = ['{"a":[1,{"b":"c"}]}', "[]", "{}", "1", '"\\u00e9"', "[1,]", "{,}", "nul"];
    for (const sample of samples) {
      let native = true;
      try {
        JSON.parse(sample);
      } catch {
        native = false;
      }
      expect(findJsonError(sample) === null, sample).toBe(native);
    }
  });
});

describe("formatJson et minifyJson", () => {
  const value = { a: [1, 2], b: { c: "d" } };

  it("indente avec 2 espaces, 4 espaces ou une tabulation", () => {
    expect(formatJson(value, "2")).toBe(
      '{\n  "a": [\n    1,\n    2\n  ],\n  "b": {\n    "c": "d"\n  }\n}',
    );
    expect(formatJson({ a: 1 }, "4")).toBe('{\n    "a": 1\n}');
    expect(formatJson({ a: 1 }, "tab")).toBe('{\n\t"a": 1\n}');
  });

  it("minifie sur une seule ligne", () => {
    expect(minifyJson(value)).toBe('{"a":[1,2],"b":{"c":"d"}}');
  });
});

describe("lineAndColumn", () => {
  it("compte à partir de 1", () => {
    expect(lineAndColumn("ab\ncd", 0)).toEqual({ line: 1, column: 1 });
    expect(lineAndColumn("ab\ncd", 4)).toEqual({ line: 2, column: 2 });
  });
});
