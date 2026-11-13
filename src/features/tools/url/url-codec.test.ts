import { describe, expect, it } from "vitest";
import { decodeUrl, encodeUrl, findInvalidPercent, parseUrl } from "./url-codec";

describe("encodeUrl", () => {
  it("encode un composant, réserves comprises", () => {
    expect(encodeUrl("café & thé/2026?", "component")).toBe("caf%C3%A9%20%26%20th%C3%A9%2F2026%3F");
  });

  it("conserve la structure d'une URL complète", () => {
    expect(encodeUrl("https://exemple.mg/prix ariary?q=été", "full")).toBe(
      "https://exemple.mg/prix%20ariary?q=%C3%A9t%C3%A9",
    );
  });
});

describe("decodeUrl", () => {
  it("décode les séquences UTF-8", () => {
    expect(decodeUrl("caf%C3%A9%20%26%20th%C3%A9")).toEqual({ ok: true, value: "café & thé" });
  });

  it("traite « + » comme un espace sur demande", () => {
    expect(decodeUrl("prix+ariary")).toEqual({ ok: true, value: "prix+ariary" });
    expect(decodeUrl("prix+ariary", true)).toEqual({ ok: true, value: "prix ariary" });
  });

  it("localise un « % » invalide", () => {
    expect(findInvalidPercent("100%25 et 50%")).toBe(12);
    expect(decodeUrl("taux 20%z")).toMatchObject({
      ok: false,
      error: expect.stringMatching(/« %z » invalide au caractère 8/),
    });
  });

  it("refuse des octets qui ne forment pas de l'UTF-8", () => {
    expect(decodeUrl("%C3%28")).toMatchObject({ ok: false, error: expect.stringMatching(/UTF-8/) });
  });
});

describe("parseUrl", () => {
  it("découpe l'URL et décode les paramètres", () => {
    expect(
      parseUrl(
        "https://danatools.com:8443/outils/tva?montant=1%20000&devise=MGA&q=caf%C3%A9#resultat",
      ),
    ).toEqual({
      protocol: "https",
      host: "danatools.com",
      port: "8443",
      pathname: "/outils/tva",
      hash: "resultat",
      params: [
        { key: "montant", value: "1 000" },
        { key: "devise", value: "MGA" },
        { key: "q", value: "café" },
      ],
    });
  });

  it("ignore ce qui n'est pas une URL absolue", () => {
    expect(parseUrl("caf%C3%A9")).toBeNull();
    expect(parseUrl("exemple.mg/page")).toBeNull();
  });
});
