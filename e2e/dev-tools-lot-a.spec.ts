import { expect, test } from "@playwright/test";

// Jeton d'exemple de jwt.io (HS256), émis le 18/01/2018, sans expiration.
const JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

test.describe("Outils développeurs, lot A", () => {
  test("JWT : décode, explique les champs et signale les erreurs", async ({ page }) => {
    await page.goto("/tools/decodeur-jwt");
    await page.getByLabel("Jeton JWT").fill(`Bearer ${JWT}`);
    await expect(page.getByText("Pas de date d'expiration")).toBeVisible();
    await expect(page.getByLabel("Contenu (payload)", { exact: true })).toContainText(
      '"name": "John Doe"',
    );
    await expect(page.getByText("18 janvier 2018", { exact: false })).toBeVisible();

    await page.getByLabel("Jeton JWT").fill("abc.def");
    await expect(page.getByText(/celui-ci en a 2/)).toBeVisible();
  });

  test("timestamp : horodatage → date à Madagascar, et date → horodatage", async ({ page }) => {
    await page.goto("/tools/convertisseur-timestamp");
    await expect(page.getByText("Horodatage Unix actuel")).toBeVisible();
    await expect(page.locator("p.font-mono").first()).toHaveText(/^\d{10}$/);

    await page.getByLabel("Horodatage Unix").fill("1763021400");
    await expect(page.getByText("Interprété en secondes.")).toBeVisible();
    // La ligne « Votre fuseau » peut afficher la même valeur que Madagascar : on vise la première.
    await expect(page.getByText("jeudi 13 novembre 2025 à 11:10:00").first()).toBeVisible();

    await page.getByLabel("Date et heure").fill("2026-11-13T08:30");
    await page.getByLabel("Fuseau horaire").selectOption("Indian/Antananarivo");
    await expect(page.getByText("1794547800", { exact: true })).toBeVisible();
  });

  test("chmod : cases, notation et commande synchronisées", async ({ page }) => {
    await page.goto("/tools/calculateur-chmod");
    const notation = page.getByLabel("Notation octale ou symbolique");
    await expect(notation).toHaveValue("755");
    await expect(page.getByText("chmod u=rwx,g=rx,o=rx fichier")).toBeVisible();

    await page.getByLabel("Écriture pour autres").check();
    await expect(notation).toHaveValue("757");
    await expect(page.getByText(/Tout le monde peut modifier/)).toBeVisible();

    await notation.fill("rw-r--r--");
    await expect(page.getByText("chmod 644 fichier")).toBeVisible();
    await expect(page.getByLabel("Exécution pour propriétaire")).not.toBeChecked();
  });

  test("CIDR : détail d'un sous-réseau et erreurs", async ({ page }) => {
    await page.goto("/tools/calculateur-cidr");
    const input = page.getByLabel("Adresse IPv4 et préfixe (ou masque)");
    await input.fill("172.16.5.130/26");
    await expect(page.getByText("172.16.5.128/26", { exact: true })).toBeVisible();
    await expect(page.getByText("172.16.5.191", { exact: true })).toBeVisible();
    await expect(page.getByText("62", { exact: true })).toBeVisible();

    await input.fill("300.1.1.1/24");
    await expect(page.getByText(/n'est pas une adresse IPv4 valide/)).toBeVisible();
  });

  test("codes HTTP : recherche par code, classe et mot", async ({ page }) => {
    await page.goto("/tools/codes-http");
    const search = page.getByLabel("Rechercher un code ou un mot");
    await search.fill("404");
    await expect(page.getByText("Not Found", { exact: true })).toBeVisible();
    await expect(page.getByText("1 code", { exact: true })).toBeVisible();

    await search.fill("5xx");
    await expect(page.getByText("6 codes", { exact: true })).toBeVisible();

    await search.fill("zzz");
    await expect(page.getByText("Aucun code ne correspond")).toBeVisible();
  });

  test("couleurs : conversions et contraste", async ({ page }) => {
    await page.goto("/tools/convertisseur-couleurs");
    const input = page.getByLabel("Couleur au format HEX, RGB ou HSL");
    await input.fill("rgb(255 0 0)");
    await expect(page.getByText("#ff0000", { exact: true })).toBeVisible();
    await expect(page.getByText("hsl(0 100% 50%)", { exact: true })).toBeVisible();
    await expect(page.getByText(/^oklch\(62\.8/)).toBeVisible();

    await input.fill("violet foncé");
    await expect(page.getByText(/Format non reconnu/)).toBeVisible();
  });
});
