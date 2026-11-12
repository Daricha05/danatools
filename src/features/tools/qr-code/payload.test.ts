import { describe, expect, it } from "vitest";
import {
  buildQrPayload,
  EMPTY_QR_FIELDS,
  escapeWifiValue,
  normalizePhone,
  normalizeUrl,
  type QrFields,
} from "./payload";

const fields = (overrides: Partial<QrFields>): QrFields => ({ ...EMPTY_QR_FIELDS, ...overrides });

describe("normalizeUrl", () => {
  it("ajoute https:// si besoin et conserve les adresses complètes", () => {
    expect(normalizeUrl("danatools.com/tools")).toBe("https://danatools.com/tools");
    expect(normalizeUrl("http://exemple.mg")).toBe("http://exemple.mg/");
  });

  it("refuse les adresses invalides ou les protocoles non web", () => {
    expect(normalizeUrl("pas une adresse")).toBeNull();
    expect(normalizeUrl("javascript://alert(1)")).toBeNull();
    expect(normalizeUrl("motseul")).toBeNull();
  });
});

describe("normalizePhone", () => {
  it("compacte un numéro international", () => {
    expect(normalizePhone("+261 34 12 345 67")).toBe("+261341234567");
    expect(normalizePhone("(01) 23.45-67")).toBe("01234567");
  });

  it("refuse les numéros invalides", () => {
    expect(normalizePhone("abc")).toBeNull();
    expect(normalizePhone("12")).toBeNull();
  });
});

describe("buildQrPayload", () => {
  it("reste vide tant que le champ principal est vide", () => {
    for (const type of ["url", "text", "phone", "email", "wifi"] as const) {
      expect(buildQrPayload(type, EMPTY_QR_FIELDS)).toEqual({ status: "empty" });
    }
  });

  it("construit un lien téléphone et un mailto encodé", () => {
    expect(buildQrPayload("phone", fields({ phone: "+261 34 00 000 00" }))).toEqual({
      status: "valid",
      payload: "tel:+261340000000",
    });
    expect(
      buildQrPayload(
        "email",
        fields({
          email: "contact@exemple.mg",
          emailSubject: "Devis n°12",
          emailBody: "Bonjour & merci",
        }),
      ),
    ).toEqual({
      status: "valid",
      payload: "mailto:contact@exemple.mg?subject=Devis%20n%C2%B012&body=Bonjour%20%26%20merci",
    });
  });

  it("construit un QR Wi-Fi avec échappement", () => {
    expect(
      buildQrPayload(
        "wifi",
        fields({ wifiSsid: "Café;Dana", wifiPassword: 'pa"ss:1', wifiHidden: true }),
      ),
    ).toEqual({ status: "valid", payload: 'WIFI:T:WPA;S:Café\\;Dana;P:pa\\"ss\\:1;H:true;;' });
    expect(buildQrPayload("wifi", fields({ wifiSsid: "Libre", wifiSecurity: "nopass" }))).toEqual({
      status: "valid",
      payload: "WIFI:T:nopass;S:Libre;;",
    });
  });

  it("explique les erreurs de saisie", () => {
    expect(buildQrPayload("email", fields({ email: "pasunmail" }))).toMatchObject({
      status: "invalid",
      errors: { email: expect.stringMatching(/e-mail valide/) },
    });
    expect(buildQrPayload("wifi", fields({ wifiSsid: "Maison" }))).toMatchObject({
      status: "invalid",
      errors: { wifiPassword: expect.stringMatching(/mot de passe/) },
    });
  });

  it("conserve le texte tel quel", () => {
    expect(buildQrPayload("text", fields({ text: "  Bonjour  " }))).toEqual({
      status: "valid",
      payload: "  Bonjour  ",
    });
  });

  it("échappe les caractères spéciaux Wi-Fi", () => {
    expect(escapeWifiValue("a\\b;c,d:e")).toBe("a\\\\b\\;c\\,d\\:e");
  });
});
