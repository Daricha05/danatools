import { describe, expect, it } from "vitest";
import type { BusinessDocument } from "./model";
import { documentFilename, formatDocumentDate } from "./format";
import { buildDocumentPdf } from "./pdf";

const base: BusinessDocument = {
  kind: "invoice",
  number: "FAC-2026-001",
  issueDate: "2026-11-12",
  dueDate: "2026-12-12",
  currency: "MGA",
  seller: {
    name: "Dana Digit",
    address: "Lot II A 12\nAntananarivo",
    email: "contact@exemple.mg",
    phone: "+261 34 00 000 00",
    taxId: "NIF 0000000000",
  },
  client: { name: "Boutique Exemple", address: "Antsirabe", email: "", phone: "", taxId: "" },
  lines: [
    {
      description: "Création d’un site vitrine",
      quantity: 1,
      unitPrice: 2_500_000,
      discountPercent: 10,
      taxRate: 20,
    },
    {
      description: "Maintenance mensuelle",
      quantity: 3,
      unitPrice: 150_000,
      discountPercent: 0,
      taxRate: 20,
    },
  ],
  deposit: 1_000_000,
  paymentTerms: "Paiement à 30 jours par virement.",
  notes: "Merci pour votre confiance.",
};

/** Texte brut du PDF non compressé, pour vérifier son contenu. */
function pdfSource(doc: BusinessDocument) {
  const pdf = buildDocumentPdf(doc);
  return { pdf, source: pdf.output() };
}

describe("buildDocumentPdf", () => {
  it("produit un PDF valide d'une page pour une facture courte", () => {
    const { pdf } = pdfSource(base);
    expect(pdf.getNumberOfPages()).toBe(1);
    const bytes = new Uint8Array(pdf.output("arraybuffer")).slice(0, 5);
    expect(new TextDecoder().decode(bytes)).toBe("%PDF-");
  });

  it("pagine les longues factures", () => {
    const lines = Array.from({ length: 60 }, (_, i) => ({
      description: `Prestation numéro ${i + 1} avec une description assez longue pour tenir sur deux lignes du tableau`,
      quantity: 1,
      unitPrice: 10_000,
      discountPercent: 0,
      taxRate: 20,
    }));
    expect(buildDocumentPdf({ ...base, lines }).getNumberOfPages()).toBeGreaterThan(2);
  });

  it("génère aussi un devis, avec la même mise en page", () => {
    expect(buildDocumentPdf({ ...base, kind: "quote", deposit: 0 }).getNumberOfPages()).toBe(1);
  });

  it("supporte les logos illisibles sans échouer", () => {
    expect(() => buildDocumentPdf({ ...base, logo: "data:image/png;base64,AAAA" })).not.toThrow();
  });
});

describe("utilitaires", () => {
  it("formate la date et le nom du fichier", () => {
    expect(formatDocumentDate("2026-11-12")).toBe("12/11/2026");
    expect(documentFilename({ kind: "invoice", number: "FAC 2026/001" })).toBe(
      "facture-FAC-2026-001.pdf",
    );
    expect(documentFilename({ kind: "quote", number: "Dév n°3" })).toBe("devis-Dev-n-3.pdf");
    expect(documentFilename({ kind: "quote", number: "" })).toBe("devis.pdf");
  });
});
