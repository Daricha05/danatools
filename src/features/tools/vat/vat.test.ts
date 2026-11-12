import { describe, expect, it } from "vitest";
import { computeVat, validateVatInput } from "./vat";

describe("computeVat", () => {
  it("calcule le TTC à partir du HT", () => {
    expect(computeVat(100, 20, "ht-to-ttc")).toEqual({ ht: 100, vat: 20, ttc: 120 });
    expect(computeVat(1234.56, 5.5, "ht-to-ttc")).toEqual({ ht: 1234.56, vat: 67.9, ttc: 1302.46 });
  });

  it("calcule le HT à partir du TTC", () => {
    expect(computeVat(120, 20, "ttc-to-ht")).toEqual({ ht: 100, vat: 20, ttc: 120 });
    expect(computeVat(100, 20, "ttc-to-ht")).toEqual({ ht: 83.33, vat: 16.67, ttc: 100 });
  });

  it("garantit HT + TVA = TTC après arrondi", () => {
    for (const amount of [0.01, 9.99, 100, 333.33, 99999.99]) {
      for (const rate of [2.1, 5.5, 10, 20]) {
        const { ht, vat, ttc } = computeVat(amount, rate, "ttc-to-ht");
        expect(Math.round((ht + vat) * 100)).toBe(Math.round(ttc * 100));
      }
    }
  });

  it("gère un taux nul et un montant nul", () => {
    expect(computeVat(50, 0, "ht-to-ttc")).toEqual({ ht: 50, vat: 0, ttc: 50 });
    expect(computeVat(0, 20, "ttc-to-ht")).toEqual({ ht: 0, vat: 0, ttc: 0 });
  });
});

describe("validateVatInput", () => {
  it("accepte une saisie française", () => {
    expect(validateVatInput("1 250,50", "20")).toMatchObject({
      status: "valid",
      amount: 1250.5,
      rate: 20,
    });
  });

  it("laisse le résultat vide sans erreur quand le montant est vide", () => {
    expect(validateVatInput("", "20")).toEqual({ status: "empty", errors: {} });
  });

  it("refuse les montants négatifs, invalides ou démesurés", () => {
    expect(validateVatInput("-5", "20").errors.amount).toMatch(/négatif/);
    expect(validateVatInput("abc", "20").errors.amount).toMatch(/nombre/);
    expect(validateVatInput("2000000000000", "20").errors.amount).toMatch(/trop élevé/);
  });

  it("refuse un taux hors de 0 à 100 % ou vide", () => {
    expect(validateVatInput("100", "150").errors.rate).toMatch(/entre 0 et 100/);
    expect(validateVatInput("100", "-1").errors.rate).toMatch(/entre 0 et 100/);
    expect(validateVatInput("100", "").errors.rate).toMatch(/pourcentage/);
  });
});
