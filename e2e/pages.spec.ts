import { expect, test } from "@playwright/test";

test.describe("Catalogue, catégories et pages outils", () => {
  test("le catalogue liste les outils et se trie de A à Z", async ({ page }) => {
    await page.goto("/tools");
    await expect(page.getByRole("heading", { level: 1, name: "Tous les outils" })).toBeVisible();
    const panel = page.getByRole("region", { name: "Catalogue" });
    await expect(panel.getByRole("heading", { level: 3 })).toHaveCount(8);

    await panel.getByLabel("Trier les outils").selectOption("alpha");
    await expect(panel.getByRole("heading", { level: 3 }).first()).toHaveText(
      "Calculateur de marge",
    );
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
    await page.goto("/categories/developpeurs");
    await expect(page.getByRole("heading", { level: 1, name: "Développeurs" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3 })).toHaveText([
      "Générateur de QR code",
      "Formateur JSON",
      "Générateur de mots de passe",
    ]);
    await page
      .getByRole("navigation", { name: "Autres catégories" })
      .getByRole("link")
      .first()
      .click();
    await expect(page).toHaveURL(/\/categories\/business-finance$/, { timeout: 15_000 });
  });

  test("une page d'outil à venir l'annonce honnêtement et n'est pas indexée", async ({ page }) => {
    await page.goto("/tools/generateur-facture");
    await expect(
      page.getByRole("heading", { level: 1, name: "Générateur de factures" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cet outil arrive bientôt" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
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

  test("le sitemap liste les outils livrés, pas les autres, et robots le référence", async ({
    request,
  }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/tools</loc>");
    expect(sitemap).toContain("/categories/developpeurs</loc>");
    expect(sitemap).toContain("/tools/calculateur-tva</loc>");
    expect(sitemap).not.toContain("/tools/generateur-facture");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });
});
