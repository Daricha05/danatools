import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToolContentSections } from "./tool-content";

const content = {
  intro: "Calcule le HT et le TTC.",
  steps: ["Saisissez le montant.", "Choisissez le taux."],
  example: { title: "100 € HT à 20 %", body: "Donne 120 € TTC." },
  faq: [{ question: "Le taux est-il modifiable ?", answer: "Oui, librement." }],
};

describe("ToolContentSections", () => {
  it("affiche le mode d'emploi, l'exemple et la FAQ", () => {
    render(<ToolContentSections content={content} />);
    expect(screen.getByRole("heading", { name: "Comment ça marche" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Exemple" })).toBeInTheDocument();
    expect(screen.getByText("Le taux est-il modifiable ?")).toBeInTheDocument();
  });

  it("omet l'exemple et la FAQ quand ils sont absents", () => {
    render(<ToolContentSections content={{ ...content, example: undefined, faq: [] }} />);
    expect(screen.queryByRole("heading", { name: "Exemple" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Questions fréquentes" })).not.toBeInTheDocument();
  });
});
