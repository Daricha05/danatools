import { describe, expect, it } from "vitest";
import { base64ToBytes, bytesToBase64, decodeBase64, encodeBase64 } from "./base64";

describe("encodeBase64", () => {
  it("encode de l'ASCII comme btoa", () => {
    expect(encodeBase64("Hello")).toBe("SGVsbG8=");
  });

  it("encode les accents et emoji en UTF-8", () => {
    expect(encodeBase64("Été à Antsirabe")).toBe("w4l0w6kgw6AgQW50c2lyYWJl");
    expect(encodeBase64("😀")).toBe("8J+YgA==");
  });

  it("produit la variante URL sans remplissage", () => {
    expect(encodeBase64("??>", true)).toBe("Pz8-");
    expect(encodeBase64("😀", true)).toBe("8J-YgA");
  });
});

describe("decodeBase64", () => {
  it("décode le UTF-8, y compris la variante URL et sans « = »", () => {
    expect(decodeBase64("w4l0w6kgw6AgQW50c2lyYWJl")).toEqual({
      ok: true,
      value: "Été à Antsirabe",
    });
    expect(decodeBase64("8J-YgA")).toEqual({ ok: true, value: "😀" });
    expect(decodeBase64("SGVs\nbG8=")).toEqual({ ok: true, value: "Hello" });
  });

  it("refuse ce qui n'est pas du Base64", () => {
    const result = decodeBase64("pas du base64 !");
    expect(result.ok).toBe(false);
    expect(base64ToBytes("abcde")).toBeNull(); // longueur impossible
  });

  it("signale un contenu binaire", () => {
    const binary = bytesToBase64(new Uint8Array([0xff, 0xfe, 0x00, 0x80]));
    const result = decodeBase64(binary);
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(/binaire/) });
  });

  it("fait l'aller-retour sur un long texte", () => {
    const text = "Ariary – Ŕ ✓ ".repeat(10_000);
    expect(decodeBase64(encodeBase64(text))).toEqual({ ok: true, value: text });
  });
});
