import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileNav } from "./mobile-nav";

const links = [
  { label: "Outils", href: "/tools" },
  { label: "À propos", href: "/about" },
];

describe("MobileNav", () => {
  it("ouvre un panneau nommé « Menu » contenant les liens", async () => {
    render(<MobileNav links={links} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ouvrir le menu" }));

    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(dialog).toContainElement(screen.getByRole("link", { name: "Outils" }));
  });

  it("se ferme quand on choisit un lien", async () => {
    render(<MobileNav links={links} />);
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir le menu" }));
    fireEvent.click(await screen.findByRole("link", { name: "À propos" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
