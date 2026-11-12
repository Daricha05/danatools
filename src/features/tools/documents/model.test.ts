import { describe, expect, it } from "vitest";
import {
  addDays,
  dateDefaults,
  documentSchema,
  emptyDocument,
  toBusinessDocument,
  type DocumentFormValues,
} from "./model";

const valid = (): DocumentFormValues => ({
  ...emptyDocument("invoice"),
  number: "FAC-2026-001",
  issueDate: "2026-11-12",
  dueDate: "2026-12-12",
  seller: { name: "Dana Digit", address: "Antananarivo", email: "", phone: "", taxId: "NIF 123" },
  client: { name: "Client SARL", address: "", email: "client@exemple.mg", phone: "", taxId: "" },
  lines: [
    {
      description: "Site vitrine",
      quantity: "1",
      unitPrice: "2 500 000",
      discountPercent: "",
      taxRate: "20",
    },
  ],
});

describe("documentSchema", () => {
  it("accepte un document complet en saisie française", () => {
    expect(documentSchema.safeParse(valid()).success).toBe(true);
  });

  it("exige vendeur, client, numéro et une ligne décrite", () => {
    const result = documentSchema.safeParse({
      ...valid(),
      number: " ",
      seller: { ...valid().seller, name: "" },
      lines: [{ ...valid().lines[0]!, description: "" }],
    });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["number", "seller.name", "lines.0.description"]));
  });

  it("refuse quantité nulle, prix négatif, remise hors bornes et e-mail invalide", () => {
    const result = documentSchema.safeParse({
      ...valid(),
      client: { ...valid().client, email: "pasunmail" },
      lines: [
        {
          description: "x",
          quantity: "0",
          unitPrice: "-5",
          discountPercent: "120",
          taxRate: "abc",
        },
      ],
    });
    const messages = result.error!.issues.map((issue) => issue.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        "Adresse e-mail invalide.",
        "La quantité doit être supérieure à 0.",
        "Le prix doit être positif ou nul.",
        "Remise entre 0 et 100 %.",
        "Le taux de TVA doit être un nombre.",
      ]),
    );
  });

  it("refuse une échéance antérieure à la date d'émission", () => {
    const result = documentSchema.safeParse({ ...valid(), dueDate: "2026-11-01" });
    expect(result.error!.issues[0]!.path).toEqual(["dueDate"]);
  });
});

describe("toBusinessDocument", () => {
  it("convertit les saisies en nombres et ignore l'acompte d'un devis", () => {
    const invoice = toBusinessDocument({ ...valid(), deposit: "500 000" });
    expect(invoice.lines[0]!.unitPrice).toBe(2_500_000);
    expect(invoice.deposit).toBe(500_000);
    expect(toBusinessDocument({ ...valid(), kind: "quote", deposit: "500 000" }).deposit).toBe(0);
  });
});

describe("dates", () => {
  it("propose numéro, date du jour et échéance à 30 jours", () => {
    expect(dateDefaults("quote", new Date(2026, 10, 12))).toEqual({
      issueDate: "2026-11-12",
      dueDate: "2026-12-12",
      number: "DEV-2026-001",
    });
    expect(addDays("2026-12-20", 15)).toBe("2027-01-04");
  });
});
