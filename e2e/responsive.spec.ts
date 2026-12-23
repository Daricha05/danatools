import { expect, test } from "@playwright/test";

const TOOLS = [
  "calculateur-tva",
  "calculateur-marge",
  "formateur-json",
  "generateur-mot-de-passe",
  "generateur-qr-code",
  "convertisseur-devises",
  "generateur-facture",
  "generateur-devis",
  "encodeur-base64",
  "convertisseur-glb-base64",
  "encodeur-url",
  "generateur-uuid",
  "generateur-hash",
  "testeur-regex",
  "decodeur-jwt",
  "convertisseur-timestamp",
  "calculateur-chmod",
  "calculateur-cidr",
  "codes-http",
  "convertisseur-couleurs",
];

const PAGES = [
  "/",
  "/tools",
  "/categories/business-finance",
  ...TOOLS.map((slug) => `/tools/${slug}`),
];

/** Aucune page ne doit défiler horizontalement, en particulier sur mobile. */
for (const path of PAGES) {
  test(`pas de défilement horizontal : ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
