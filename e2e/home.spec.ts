import { expect, test } from "@playwright/test";

test.describe("Accueil : recherche et catégories", () => {
  test("affiche les 8 outils avec leur statut honnête", async ({ page }) => {
    await page.goto("/");
    const panel = page.getByRole("region", { name: "Outils" });
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(8);
    // Les 8 outils du MVP sont livrés : chaque carte est un lien.
    await expect(panel.getByRole("link")).toHaveCount(8);
    await expect(panel.getByText("Bientôt disponible")).toHaveCount(0);
    await expect(panel.getByRole("link", { name: "Calculateur de TVA" })).toHaveAttribute(
      "href",
      "/tools/calculateur-tva",
    );
    await expect(panel.getByRole("link", { name: "Générateur de factures" })).toHaveAttribute(
      "href",
      "/tools/generateur-facture",
    );
  });

  test("filtre sans tenir compte des accents puis affiche un état vide", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "Rechercher un outil" });
    const panel = page.getByRole("region", { name: "Outils" });

    await search.fill("generateur de factures");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText(["Générateur de factures"]);
    await expect(panel.getByText("1 outil", { exact: true })).toBeVisible();

    await search.fill("photoshop");
    await expect(panel.getByText(/Aucun outil ne correspond/)).toBeVisible();
    await panel.getByRole("button", { name: "Voir tous les outils" }).click();
    await expect(search).toHaveValue("");
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(8);
  });

  test("filtre par catégorie avec les onglets", async ({ page }) => {
    await page.goto("/");
    const panel = page.getByRole("region", { name: "Outils" });
    await panel.getByRole("tab", { name: "Développeurs" }).click();
    await expect(panel.getByRole("tab", { name: "Développeurs" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText([
      "Générateur de QR code",
      "Formateur JSON",
      "Générateur de mots de passe",
    ]);
  });
});
