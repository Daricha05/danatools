import { describe, expect, it } from "vitest";
import { toPdfText } from "./pdf-text";

describe("toPdfText", () => {
  it("conserve les accents et les guillemets français", () => {
    expect(toPdfText("Désignation « Façade » à Antsirabe")).toBe(
      "Désignation « Façade » à Antsirabe",
    );
  });

  it("remplace la typographie hors Latin-1", () => {
    expect(toPdfText("l’été – voir…")).toBe("l'été - voir...");
    expect(toPdfText("100 €")).toBe("100 EUR");
  });

  it("remplace les espaces insécables produits par Intl", () => {
    expect(toPdfText("1 234,50 MGA")).toBe("1 234,50 MGA");
  });

  it("remplace les caractères impossibles à encoder", () => {
    expect(toPdfText("ok 😀 Привет")).toBe("ok ? ??????");
  });

  it("conserve les retours à la ligne", () => {
    expect(toPdfText("Lot II\nAntananarivo")).toBe("Lot II\nAntananarivo");
  });
});
