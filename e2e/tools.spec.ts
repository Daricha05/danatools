import { expect, test } from "@playwright/test";

/** Lit le contenu d'une ligne de résultat (<dt>libellé</dt><dd>valeur</dd>) sans espaces insécables. */
async function resultValue(page: import("@playwright/test").Page, label: string | RegExp) {
  const row = page.locator("dl > div").filter({ has: page.locator("dt", { hasText: label }) });
  return (await row.locator("dd").innerText()).replace(/[  ]/g, " ");
}

test.describe("Outils livrés", () => {
  test("calculateur de TVA : HT → TTC puis TTC → HT, avec erreurs explicites", async ({ page }) => {
    await page.goto("/tools/calculateur-tva");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    const amount = page.getByLabel("Montant hors taxes");
    await amount.fill("1 000");
    await expect.poll(() => resultValue(page, "Montant TTC")).toBe("1 200,00");
    expect(await resultValue(page, /TVA/)).toBe("200,00");

    await page.getByText("Toutes taxes (TTC)").click();
    await page.getByLabel("Montant toutes taxes comprises").fill("100");
    await page.getByRole("button", { name: "5,5 %" }).click();
    await expect.poll(() => resultValue(page, "Montant HT")).toBe("94,79");

    await page.getByLabel("Montant toutes taxes comprises").fill("-5");
    await expect(page.getByText("Le montant ne peut pas être négatif.")).toBeVisible();

    // Le contenu éditorial et la FAQ sont présents.
    await expect(page.getByRole("heading", { name: "Questions fréquentes" })).toBeVisible();
  });

  test("calculateur de marge : taux de marge, taux de marque et perte", async ({ page }) => {
    await page.goto("/tools/calculateur-marge");
    await page.getByLabel("Prix d'achat ou coût de revient (par unité)").fill("80");
    await page.getByLabel("Prix de vente (par unité)").fill("100");
    await expect.poll(() => resultValue(page, "Taux de marge")).toBe("25 %");
    expect(await resultValue(page, "Taux de marque")).toBe("20 %");

    await page.getByLabel("Quantité vendue (facultatif)").fill("10");
    await expect.poll(() => resultValue(page, "Marge totale")).toBe("200,00");

    await page.getByLabel("Prix de vente (par unité)").fill("60");
    await expect(page.getByText("Vente à perte")).toBeVisible();
  });

  test("formateur JSON : erreur localisée puis formatage et minification", async ({ page }) => {
    await page.goto("/tools/formateur-json");
    const input = page.getByLabel("JSON à valider");

    await input.fill('{\n  "a": 1,\n}');
    await expect(
      page.getByText("Erreur ligne 2, colonne 9 : Virgule en trop avant « } »."),
    ).toBeVisible();

    await input.fill('{"nom":"DanaTools","outils":[1,2]}');
    await expect(page.getByText("JSON valide", { exact: true })).toBeVisible();
    await expect(page.getByLabel("JSON obtenu")).toContainText('"nom": "DanaTools"');

    await page.getByText("Minifier", { exact: true }).click();
    await expect(page.getByRole("radio", { name: "Minifier" })).toBeChecked();
    await expect(page.getByLabel("JSON obtenu")).toHaveText('{"nom":"DanaTools","outils":[1,2]}');
    await expect(page.getByRole("button", { name: "Télécharger" })).toBeVisible();
  });

  test("générateur de mots de passe : génération locale et options", async ({ page }) => {
    await page.goto("/tools/generateur-mot-de-passe");
    const output = page.locator("output");
    await expect(output).toHaveText(/^.{16}$/);
    const first = await output.innerText();

    await page.getByRole("button", { name: "Générer un autre" }).click();
    await expect(output).not.toHaveText(first);

    await page.getByLabel("Longueur", { exact: true }).fill("32");
    await expect(output).toHaveText(/^.{32}$/);

    for (const label of ["Minuscules (a-z)", "Majuscules (A-Z)", "Symboles (!#$%…)"]) {
      await page.getByLabel(label).uncheck();
    }
    await expect(output).toHaveText(/^\d{32}$/);

    await page.getByLabel("Chiffres (0-9)").uncheck();
    await expect(page.getByText("Cochez au moins un type de caractères.")).toBeVisible();
  });

  test("générateur de QR code : aperçu, téléchargement et contrôles", async ({ page }) => {
    await page.goto("/tools/generateur-qr-code");
    await page.getByLabel("Adresse du site").fill("danatools.com");
    await expect(page.getByRole("img", { name: "Aperçu du QR code" })).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Télécharger en PNG" }).click();
    expect((await downloadPromise).suggestedFilename()).toBe("qr-code.png");

    await page.getByText("Wi-Fi", { exact: true }).click();
    await page.getByLabel("Nom du réseau (SSID)").fill("Boutique");
    await expect(page.getByText(/Saisissez le mot de passe du réseau/)).toBeVisible();

    await page.getByText("Apparence et export").click();
    await page.getByLabel("Couleur du code").fill("#eeeeee");
    await expect(page.getByText(/Contraste insuffisant/)).toBeVisible();
  });

  test("convertisseur de devises : taux affiché et taux manuel", async ({ page }) => {
    await page.goto("/tools/convertisseur-devises");
    const live = page.getByRole("link", { name: "Rates By Exchange Rate API" });

    // Les taux viennent d'une source externe : on vérifie le mode réel s'il est disponible.
    if (await live.isVisible()) {
      await expect(page.getByText(/1 EUR = [\d\s,]+ MGA/)).toBeVisible();
      await expect(page.getByText(/Taux du \d+ \w+ \d{4}/)).toBeVisible();
      await page.getByLabel("Utiliser mon propre taux").check();
    } else {
      await expect(page.getByText("Taux du marché momentanément indisponibles")).toBeVisible();
    }

    await page.getByLabel("Montant", { exact: true }).fill("100");
    await page.getByLabel("Taux : 1 EUR vaut combien de MGA ?").fill("5 000");
    await expect(
      page.getByText("Conversion calculée avec le taux que vous avez saisi."),
    ).toBeVisible();
    await expect
      .poll(async () => (await page.locator("p.text-3xl").innerText()).replace(/[  ]/g, " "))
      .toBe("500 000 MGA");

    await page.getByRole("button", { name: "Inverser les devises" }).click();
    await expect(page.getByLabel("Taux : 1 MGA vaut combien de EUR ?")).toHaveValue("0,0002");
  });
});
