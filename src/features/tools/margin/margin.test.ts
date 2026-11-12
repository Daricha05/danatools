import { describe, expect, it } from "vitest";
import { computeMargin, validateMarginInput } from "./margin";

const base = { cost: 80, fees: 0, price: 100, quantity: 1 };

describe("computeMargin", () => {
  it("distingue taux de marge et taux de marque", () => {
    const result = computeMargin(base);
    expect(result.unitMargin).toBe(20);
    expect(result.markupRate).toBe(25); // 20 / 80
    expect(result.marginRate).toBe(20); // 20 / 100
  });

  it("intègre les frais au coût et multiplie par la quantité", () => {
    const result = computeMargin({ cost: 50, fees: 5.5, price: 79.9, quantity: 12 });
    expect(result.unitCost).toBe(55.5);
    expect(result.unitMargin).toBe(24.4);
    expect(result.totalCost).toBe(666);
    expect(result.revenue).toBe(958.8);
    expect(result.totalMargin).toBe(292.8);
    expect(result.markupRate).toBe(43.96);
    expect(result.marginRate).toBe(30.54);
  });

  it("signale une perte par une marge négative", () => {
    const result = computeMargin({ ...base, price: 60 });
    expect(result.unitMargin).toBe(-20);
    expect(result.markupRate).toBe(-25);
  });

  it("évite les divisions par zéro", () => {
    expect(computeMargin({ ...base, cost: 0 }).markupRate).toBeNull();
    expect(computeMargin({ ...base, price: 0 }).marginRate).toBeNull();
  });
});

describe("validateMarginInput", () => {
  const raw = { cost: "80", fees: "", price: "100", quantity: "" };

  it("applique les valeurs par défaut des champs facultatifs", () => {
    expect(validateMarginInput(raw)).toMatchObject({
      status: "valid",
      input: { cost: 80, fees: 0, price: 100, quantity: 1 },
    });
  });

  it("reste vide tant que coût ou prix manquent", () => {
    expect(validateMarginInput({ ...raw, price: "" }).status).toBe("empty");
  });

  it("refuse les valeurs négatives, invalides et les quantités non entières", () => {
    expect(validateMarginInput({ ...raw, cost: "-1" }).errors.cost).toMatch(/négatif/);
    expect(validateMarginInput({ ...raw, price: "x" }).errors.price).toMatch(/prix de vente/);
    expect(validateMarginInput({ ...raw, quantity: "2,5" }).errors.quantity).toMatch(/entier/);
    expect(validateMarginInput({ ...raw, quantity: "0" }).errors.quantity).toMatch(/entier/);
  });
});
