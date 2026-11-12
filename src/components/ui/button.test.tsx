import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, buttonVariants } from "./button";

// Vérifie les adaptations DanaTools du bouton shadcn/ui.
describe("Button", () => {
  it("est de type button par défaut pour ne pas soumettre de formulaire", () => {
    render(<Button>Calculer</Button>);
    expect(screen.getByRole("button", { name: "Calculer" })).toHaveAttribute("type", "button");
  });

  it("respecte un type explicite", () => {
    render(<Button type="submit">Envoyer</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("utilise la teinte de survol contrastée plutôt qu'une opacité", () => {
    const classes = buttonVariants();
    expect(classes).toContain("hover:bg-primary-hover");
    expect(classes).not.toContain("hover:bg-primary/80");
  });

  it("fusionne les classes personnalisées en résolvant les conflits", () => {
    render(
      <Button size="lg" className="px-10">
        Large
      </Button>,
    );
    const { className } = screen.getByRole("button");
    expect(className).toContain("px-10");
    expect(className).not.toContain("px-2.5");
  });
});
