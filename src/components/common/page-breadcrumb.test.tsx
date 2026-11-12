import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageBreadcrumb } from "./page-breadcrumb";

describe("PageBreadcrumb", () => {
  it("affiche des liens et marque la page courante", () => {
    render(
      <PageBreadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Outils", href: "/tools" },
          { label: "Calculateur de TVA" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Fil d'Ariane" });
    const links = within(nav)
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") !== "page");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/", "/tools"]);
    expect(within(nav).getByText("Calculateur de TVA")).toHaveAttribute("aria-current", "page");
  });
});
