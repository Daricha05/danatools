import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { CurrencyWorkspace } from "./currency/currency-workspace";
import { InvoiceGeneratorClient, QuoteGeneratorClient } from "./documents/client-editors";

/**
 * Interface interactive de chaque outil disponible, par slug.
 * Un outil passe en `available` dans le registre uniquement quand son entrée existe ici
 * (vérifié par les tests). `next/dynamic` découpe le code : chaque page outil ne charge que
 * le JavaScript de son propre outil, tout en gardant le rendu serveur.
 */
export const toolWorkspaces: Partial<Record<string, ComponentType>> = {
  "calculateur-tva": dynamic(() => import("./vat/vat-calculator").then((m) => m.VatCalculator)),
  "calculateur-marge": dynamic(() =>
    import("./margin/margin-calculator").then((m) => m.MarginCalculator),
  ),
  "formateur-json": dynamic(() => import("./json/json-formatter").then((m) => m.JsonFormatter)),
  "generateur-mot-de-passe": dynamic(() =>
    import("./password/password-generator").then((m) => m.PasswordGenerator),
  ),
  "generateur-qr-code": dynamic(() =>
    import("./qr-code/qr-code-generator").then((m) => m.QrCodeGenerator),
  ),
  // Rendus uniquement dans le navigateur (voir client-editors.tsx).
  "generateur-facture": InvoiceGeneratorClient,
  "generateur-devis": QuoteGeneratorClient,
  // Composant serveur : charge les taux (en cache) avant d'afficher le convertisseur client.
  "convertisseur-devises": CurrencyWorkspace,
};
