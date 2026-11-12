import { expect, test } from "@playwright/test";

test("la page d'accueil se charge en français avec header et footer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tous vos outils");
  await expect(page.getByRole("banner").getByRole("link", { name: "DanaTools" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("la navigation principale est accessible selon la taille d'écran", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const banner = page.getByRole("banner");

  if (isMobile) {
    await banner.getByRole("button", { name: "Ouvrir le menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("link", { name: "Outils" })).toBeVisible();
    // Échap ferme le panneau.
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    return;
  }

  await expect(banner.getByRole("link", { name: "Outils" })).toBeVisible();
});

test("le thème suit la préférence système puis le choix de l'utilisateur", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: /Changer de thème/ }).click();
  await expect(html).toHaveAttribute("data-theme", "light");

  // Le choix explicite l'emporte sur la préférence système après rechargement.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("une URL inconnue renvoie une page 404 en français", async ({ page }) => {
  const response = await page.goto("/cette-page-n-existe-pas");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Voir les outils" })).toBeVisible();
});

test("le lien d'évitement mène au contenu principal", async ({ page, isMobile }) => {
  test.skip(isMobile, "Navigation au clavier testée sur desktop uniquement.");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Aller au contenu" });
  await expect(skipLink).toBeFocused();
  await skipLink.press("Enter");
  await expect(page.locator("#contenu")).toBeFocused();
});
