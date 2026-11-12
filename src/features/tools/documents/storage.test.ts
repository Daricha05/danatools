import { afterEach, describe, expect, it } from "vitest";
import { emptyDocument } from "./model";
import { handOffQuote, loadSeller, saveSeller, takeQuoteHandOff } from "./storage";
import { zodFormResolver } from "./form-resolver";
import { documentSchema } from "./model";

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

const seller = {
  name: "Dana Digit",
  address: "Antananarivo",
  email: "",
  phone: "",
  taxId: "NIF 1",
};

describe("mémorisation du vendeur", () => {
  it("enregistre, relit puis oublie les coordonnées", () => {
    expect(loadSeller()).toBeNull();
    saveSeller(seller);
    expect(loadSeller()).toEqual(seller);
    saveSeller(null);
    expect(loadSeller()).toBeNull();
  });

  it("ignore une valeur corrompue", () => {
    localStorage.setItem("danatools:vendeur", "{pas du json");
    expect(loadSeller()).toBeNull();
    localStorage.setItem("danatools:vendeur", JSON.stringify({ name: 3 }));
    expect(loadSeller()).toBeNull();
  });
});

describe("transfert devis → facture", () => {
  it("transmet le devis une seule fois", () => {
    const quote = { ...emptyDocument("quote"), number: "DEV-1", seller };
    handOffQuote(quote);
    expect(takeQuoteHandOff()).toEqual(quote);
    expect(takeQuoteHandOff()).toBeNull();
  });

  it("refuse un document qui n'est pas un devis", () => {
    handOffQuote(emptyDocument("invoice"));
    expect(takeQuoteHandOff()).toBeNull();
  });
});

describe("zodFormResolver", () => {
  it("convertit les erreurs Zod en erreurs imbriquées de React Hook Form", async () => {
    const resolver = zodFormResolver(documentSchema);
    const result = await resolver(emptyDocument("invoice"), undefined, {
      fields: {},
      shouldUseNativeValidation: false,
    });
    type Message = { message: string };
    const errors = result.errors as unknown as {
      number: Message;
      seller: { name: Message };
      lines: { description: Message }[];
    };
    expect(errors.number.message).toBe("Indiquez le numéro du document.");
    expect(errors.seller.name.message).toBe("Indiquez votre nom ou votre raison sociale.");
    expect(errors.lines[0]!.description.message).toBe("Décrivez la prestation ou le produit.");
  });
});
