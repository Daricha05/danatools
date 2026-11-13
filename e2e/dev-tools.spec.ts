import { expect, test } from "@playwright/test";

test.describe("Outils développeurs", () => {
  test("Base64 : encode le UTF-8, inverse et signale une entrée invalide", async ({ page }) => {
    await page.goto("/tools/encodeur-base64");
    await page.getByLabel("Texte à encoder").fill("Été à Antsirabe");
    await expect(page.getByLabel("Texte encodé en Base64")).toHaveText("w4l0w6kgw6AgQW50c2lyYWJl");

    await page.getByRole("button", { name: "Inverser" }).click();
    await expect(page.getByLabel("Base64 à décoder")).toHaveValue("w4l0w6kgw6AgQW50c2lyYWJl");
    await expect(page.getByLabel("Texte décodé")).toHaveText("Été à Antsirabe");

    await page.getByLabel("Base64 à décoder").fill("pas du base64 !");
    await expect(page.getByText(/n'est pas du Base64 valide/)).toBeVisible();
  });

  test("URL : encode une valeur et analyse les paramètres", async ({ page }) => {
    await page.goto("/tools/encodeur-url");
    await page.getByLabel("Texte ou URL à encoder").fill("café & thé");
    await expect(page.getByLabel("Texte encodé")).toHaveText("caf%C3%A9%20%26%20th%C3%A9");

    await page
      .getByLabel("Texte ou URL à encoder")
      .fill("https://exemple.mg/recherche?q=caf%C3%A9&devise=MGA");
    await expect(page.getByRole("heading", { name: "Analyse de l'URL" })).toBeVisible();
    const params = page.getByRole("table");
    await expect(params.getByRole("cell", { name: "café", exact: true })).toBeVisible();
    await expect(params.getByRole("cell", { name: "MGA", exact: true })).toBeVisible();
  });

  test("UUID : génère, régénère et analyse", async ({ page }) => {
    await page.goto("/tools/generateur-uuid");
    const list = page.getByLabel("Liste des UUID");
    await expect(list).toHaveText(
      /^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\n?){5}$/,
    );

    await page.getByText("v7 : horodaté").click();
    await expect(list).toHaveText(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);

    await page.getByLabel("UUID à vérifier").fill("550E8400-E29B-41D4-A716-446655440000");
    await expect(page.getByText("UUID valide")).toBeVisible();
    await expect(
      page.getByText("550e8400-e29b-41d4-a716-446655440000", { exact: true }),
    ).toBeVisible();
  });

  test("hash : empreintes officielles et comparaison", async ({ page }) => {
    await page.goto("/tools/generateur-hash");
    await page.getByLabel("Texte (encodé en UTF-8)").fill("abc");
    await expect(
      page.getByText("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"),
    ).toBeVisible();

    const expected = page.getByLabel(/Comparer avec une empreinte attendue/);
    await expected.fill("BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD");
    await expect(page.getByText("L'empreinte attendue correspond (SHA-256).")).toBeVisible();
    await expected.fill("0000");
    await expect(page.getByText(/Aucune empreinte ne correspond/)).toBeVisible();
  });

  test("regex : correspondances, remplacement et protection contre les expressions coûteuses", async ({
    page,
  }) => {
    await page.goto("/tools/testeur-regex");
    // L'exemple par défaut trouve les trois dates.
    await expect(page.getByText("3 correspondances")).toBeVisible();

    await page.getByLabel("Remplacer par (facultatif)").fill("$<annee>-$<mois>-$<jour>");
    await expect(page.getByLabel("Texte après remplacement")).toContainText("émise le 2026-11-13");

    await page.getByLabel("Expression régulière").fill("(abc");
    await expect(page.getByText(/Expression régulière invalide/)).toBeVisible();

    // Retour arrière catastrophique : le test est interrompu, la page reste utilisable.
    await page.getByLabel("Expression régulière").fill("(a+)+$");
    await page.getByLabel("Texte à tester").fill(`${"a".repeat(40)}!`);
    await expect(page.getByText(/Délai dépassé/)).toBeVisible({ timeout: 10_000 });

    await page.getByLabel("Expression régulière").fill("a+");
    await expect(page.getByText("1 correspondance", { exact: true })).toBeVisible();
  });
});
