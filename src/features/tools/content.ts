import type { ToolContent } from "@/lib/tools/content";
import { currencyContent } from "./currency/content";
import { invoiceContent, quoteContent } from "./documents/content";
import { jsonContent } from "./json/content";
import { marginContent } from "./margin/content";
import { passwordContent } from "./password/content";
import { qrCodeContent } from "./qr-code/content";
import { vatContent } from "./vat/content";

/** Contenu éditorial des pages outils, par slug (voir `ToolContent`). */
const toolContent: Partial<Record<string, ToolContent>> = {
  "calculateur-tva": vatContent,
  "calculateur-marge": marginContent,
  "formateur-json": jsonContent,
  "generateur-mot-de-passe": passwordContent,
  "convertisseur-devises": currencyContent,
  "generateur-qr-code": qrCodeContent,
  "generateur-facture": invoiceContent,
  "generateur-devis": quoteContent,
};

export function getToolContent(slug: string): ToolContent | undefined {
  return toolContent[slug];
}
