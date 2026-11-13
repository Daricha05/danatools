import { expect, test } from "@playwright/test";

test.describe("Catalogue, catégories et pages outils", () => {
  test("le catalogue liste les outils et se trie de A à Z", async ({ page }) => {
    await page.goto("/tools");
    await expect(page.getByRole("heading", { level: 1, name: "Tous les outils" })).toBeVisible();
    const panel = page.getByRole("region", { name: "Catalogue" });
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(19);

    await panel.getByLabel("Trier les outils").selectOption("alpha");
    await expect(panel.getByRole("heading", { level: 3 }).first()).toHaveText("Calculateur chmod");
  });

  test("la navigation « Outils » mène au catalogue", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) {
      await page.getByRole("button", { name: "Ouvrir le menu" }).click();
      await page
        .getByRole("dialog", { name: "Menu" })
        .getByRole("link", { name: "Outils" })
        .click();
    } else {
      await page.getByRole("banner").getByRole("link", { name: "Outils" }).click();
    }
    await expect(page).toHaveURL(/\/tools$/, { timeout: 15_000 });
  });

  test("une page catégorie affiche ses outils et les autres catégories", async ({ page }) => {
    await page.goto("/categories/devops-systeme");
    await expect(page.getByRole("heading", { level: 1, name: "DevOps & système" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3 })).toHaveText([
      "Convertisseur de timestamp Unix",
      "Calculateur chmod",
      "Calculateur CIDR et sous-réseau",
    ]);
    await expect(page.getByRole("navigation", { name: "Fil d'Ariane" })).toContainText(
      "Informatique",
    );
    await page
      .getByRole("navigation", { name: "Autres catégories" })
      .getByRole("link", { name: "Informatique", exact: true })
      .click();
    await expect(page).toHaveURL(/\/categories\/informatique$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Informatique" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "DevOps & système" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(14);
  });

  test("une page d'outil est indexable, avec fil d'Ariane et outils connexes", async ({ page }) => {
    await page.goto("/tools/generateur-facture");
    await expect(
      page.getByRole("heading", { level: 1, name: "Générateur de factures" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const breadcrumb = page.getByRole("navigation", { name: "Fil d'Ariane" });
    await expect(breadcrumb.getByRole("link", { name: "Business & Finance" })).toHaveAttribute(
      "href",
      "/categories/business-finance",
    );
    await expect(
      page.getByRole("region", { name: "Outils connexes" }).getByRole("heading", { level: 3 }),
    ).toHaveCount(3);
  });

  // Avec Cache Components, un slug non prérendu est servi en streaming : l'en-tête 200 part avant
  // notFound(). Next.js affiche alors la page 404 et injecte `noindex` (comportement documenté).
  for (const path of ["/tools/outil-inexistant", "/categories/inexistante"]) {
    test(`un slug inconnu affiche la page introuvable non indexable (${path})`, async ({
      page,
    }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
      await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    });
  }

  test("le sitemap liste les pages et les outils livrés, et robots le référence", async ({
    request,
  }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/tools</loc>");
    expect(sitemap).toContain("/categories/devops-systeme</loc>");
    expect(sitemap).toContain("/tools/calculateur-tva</loc>");
    expect(sitemap).toContain("/tools/generateur-facture</loc>");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });
});
