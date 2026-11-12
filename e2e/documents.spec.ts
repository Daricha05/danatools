import { expect, test, type Page } from "@playwright/test";

/** Remplit le minimum requis d'une facture ou d'un devis. */
async function fillDocument(page: Page) {
  await page.getByLabel(/^Nom ou raison sociale/).fill("Dana Digit");
  await page.getByLabel(/^Nom du client/).fill("Boutique Exemple");
  await page.getByLabel(/^Désignation/).fill("Création d'un site vitrine");
  await page.getByLabel(/^Prix unit\. HT/).fill("2 500 000");
}

const preview = (page: Page) => page.getByRole("article", { name: /Aperçu/ });

test.describe("Factures et devis", () => {
  test("facture : validation, aperçu en direct et téléchargement du PDF", async ({ page }) => {
    await page.goto("/tools/generateur-facture");
    await expect(page.getByLabel(/^Numéro de facture/)).toHaveValue(/^FAC-\d{4}-001$/);

    // Sans les champs obligatoires, le PDF n'est pas généré et les erreurs sont signalées.
    await page.getByRole("button", { name: "Télécharger le PDF" }).click();
    await expect(page.getByText(/champs à corriger/)).toBeVisible();
    await expect(page.getByText("Indiquez le nom du client.")).toBeVisible();

    await fillDocument(page);
    await page.getByLabel(/^Acompte déjà versé/).fill("1 000 000");
    await expect(preview(page)).toContainText("Boutique Exemple");
    await expect
      .poll(async () => (await preview(page).innerText()).replace(/[  ]/g, " "))
      .toContain("Reste à payer\n2 000 000 MGA");

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Télécharger le PDF" }).click();
    expect((await download).suggestedFilename()).toMatch(/^facture-FAC-\d{4}-001\.pdf$/);
  });

  test("devis : lignes multiples puis conversion en facture sans ressaisie", async ({ page }) => {
    await page.goto("/tools/generateur-devis");
    await expect(page.getByLabel(/^Numéro de devis/)).toHaveValue(/^DEV-\d{4}-001$/);
    await fillDocument(page);

    await page.getByRole("button", { name: "Ajouter une ligne" }).click();
    await page
      .getByLabel(/^Désignation/)
      .nth(1)
      .fill("Maintenance mensuelle");
    await page
      .getByLabel(/^Quantité/)
      .nth(1)
      .fill("3");
    await page
      .getByLabel(/^Prix unit\. HT/)
      .nth(1)
      .fill("150 000");
    await expect
      .poll(async () => (await preview(page).innerText()).replace(/[  ]/g, " "))
      .toContain("Total estimatif TTC\n3 540 000 MGA");
    await expect(preview(page)).toContainText("Bon pour accord");

    await page.getByRole("button", { name: "Convertir en facture" }).click();
    await expect(page).toHaveURL(/\/tools\/generateur-facture$/, { timeout: 15_000 });
    await expect(page.getByText(/Facture préremplie à partir du devis DEV-/)).toBeVisible();
    // La page du devis reste en mémoire (masquée) pour le retour arrière : on cible les champs visibles.
    const invoiceForm = page.getByRole("form", { name: "Informations de la facture" });
    await expect(invoiceForm.getByRole("textbox", { name: /^Nom du client/ })).toHaveValue(
      "Boutique Exemple",
    );
    await expect(invoiceForm.getByRole("textbox", { name: /^Désignation/ })).toHaveCount(2);
    await expect(invoiceForm.getByRole("textbox", { name: /^Numéro de facture/ })).toHaveValue(
      /^FAC-/,
    );
  });

  test("les coordonnées du vendeur ne sont mémorisées que sur demande", async ({ page }) => {
    await page.goto("/tools/generateur-facture");
    await page.getByLabel(/^Nom ou raison sociale/).fill("Dana Digit");
    await page.getByLabel("Mémoriser mes coordonnées sur cet appareil").check();
    await page.reload();
    await expect(page.getByLabel(/^Nom ou raison sociale/)).toHaveValue("Dana Digit");

    await page.getByLabel("Mémoriser mes coordonnées sur cet appareil").uncheck();
    await page.reload();
    await expect(page.getByLabel(/^Nom ou raison sociale/)).toHaveValue("");
  });
});
