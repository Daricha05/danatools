import { describe, expect, it } from "vitest";
import type { BusinessDocument } from "./model";
import { computeLine, computeTotals, currencyDecimals } from "./totals";

const party = { name: "X", address: "", email: "", phone: "", taxId: "" };
const doc = (overrides: Partial<BusinessDocument>): BusinessDocument => ({
  kind: "invoice",
  number: "FAC-2026-001",
  issueDate: "2026-11-12",
  dueDate: "",
  currency: "EUR",
  seller: party,
  client: party,
  lines: [],
  deposit: 0,
  paymentTerms: "",
  notes: "",
  ...overrides,
});

describe("currencyDecimals", () => {
  it("connaît les décimales usuelles", () => {
    expect(currencyDecimals("EUR")).toBe(2);
    expect(currencyDecimals("MGA")).toBe(0);
    expect(currencyDecimals("XOF")).toBe(0);
  });
});

describe("computeLine", () => {
  it("applique quantité, prix, remise puis TVA", () => {
    expect(
      computeLine(
        { description: "", quantity: 3, unitPrice: 19.99, discountPercent: 10, taxRate: 20 },
        2,
      ),
    ).toEqual({ gross: 59.97, discount: 6, net: 53.97, tax: 10.79, total: 64.76 });
  });

  it("arrondit à l'unité pour l'ariary", () => {
    expect(
      computeLine(
        { description: "", quantity: 1, unitPrice: 333_333, discountPercent: 0, taxRate: 20 },
        0,
      ),
    ).toEqual({ gross: 333_333, discount: 0, net: 333_333, tax: 66_667, total: 400_000 });
  });
});

describe("computeTotals", () => {
  it("additionne les lignes et ventile la TVA par taux", () => {
    const totals = computeTotals(
      doc({
        lines: [
          { description: "Site", quantity: 1, unitPrice: 1000, discountPercent: 0, taxRate: 20 },
          { description: "Livre", quantity: 2, unitPrice: 50, discountPercent: 0, taxRate: 5.5 },
          { description: "Formation", quantity: 1, unitPrice: 200, discountPercent: 0, taxRate: 0 },
          {
            description: "Hébergement",
            quantity: 12,
            unitPrice: 10,
            discountPercent: 50,
            taxRate: 20,
          },
        ],
      }),
    );
    expect(totals.subtotal).toBe(1360);
    expect(totals.totalDiscount).toBe(60);
    expect(totals.taxes).toEqual([
      { rate: 5.5, base: 100, amount: 5.5 },
      { rate: 20, base: 1060, amount: 212 },
    ]);
    expect(totals.totalTax).toBe(217.5);
    expect(totals.total).toBe(1577.5);
  });

  it("déduit l'acompte du reste à payer sans passer sous zéro", () => {
    const lines = [
      { description: "A", quantity: 1, unitPrice: 100, discountPercent: 0, taxRate: 20 },
    ];
    expect(computeTotals(doc({ lines, deposit: 50 })).balanceDue).toBe(70);
    expect(computeTotals(doc({ lines, deposit: 500 })).balanceDue).toBe(0);
  });

  it("garantit que le total TTC égale la somme HT + TVA", () => {
    const totals = computeTotals(
      doc({
        currency: "MGA",
        lines: Array.from({ length: 7 }, (_, i) => ({
          description: `Ligne ${i}`,
          quantity: i + 1,
          unitPrice: 12_345.5,
          discountPercent: i,
          taxRate: 20,
        })),
      }),
    );
    expect(totals.total).toBe(totals.subtotal + totals.totalTax);
    expect(Number.isInteger(totals.total)).toBe(true);
  });
});
