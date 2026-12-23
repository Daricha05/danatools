import { expect, test } from "@playwright/test";

test.describe("Accueil : recherche et catégories", () => {
  test("affiche les 8 outils avec leur statut honnête", async ({ page }) => {
    await page.goto("/");
    const panel = page.getByRole("region", { name: "Outils" });
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(20);
    // Tous les outils sont livrés : chaque carte est un lien.
    await expect(panel.getByRole("link")).toHaveCount(20);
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
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(20);
  });

  test("filtre par catégorie puis par sous-catégorie", async ({ page }) => {
    await page.goto("/");
    const panel = page.getByRole("region", { name: "Outils" });
    await expect(panel.getByRole("tab")).toHaveText([
      "Tous",
      "Business",
      "Conversion",
      "Informatique",
    ]);

    await panel.getByRole("tab", { name: "Informatique" }).click();
    await expect(panel.getByRole("tab", { name: "Informatique" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(15);

    const subFilter = panel.getByRole("group", { name: "Sous-catégories : Informatique" });
    await subFilter.getByRole("button", { name: "Sécurité" }).click();
    await expect(subFilter.getByRole("button", { name: "Sécurité" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText([
      "Générateur de mots de passe",
      "Générateur d'UUID",
      "Générateur de hash",
      "Décodeur JWT",
    ]);

    // Changer d'onglet principal réinitialise la sous-catégorie.
    await panel.getByRole("tab", { name: "Business" }).click();
    await expect(subFilter).toHaveCount(0);
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(4);
  });
});
