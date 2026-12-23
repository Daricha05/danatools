import type { ToolContent } from "@/lib/tools/content";
import { currencyContent } from "./currency/content";
import { invoiceContent, quoteContent } from "./documents/content";
import {
  base64Content,
  hashContent,
  regexContent,
  urlContent,
  uuidContent,
} from "./dev-tools-content";
import {
  chmodContent,
  cidrContent,
  colorContent,
  httpStatusContent,
  jwtContent,
  timestampContent,
} from "./dev-tools-content-lot-a";
import { glbBase64Content } from "./glb/content";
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
  "encodeur-base64": base64Content,
  "convertisseur-glb-base64": glbBase64Content,
  "encodeur-url": urlContent,
  "generateur-uuid": uuidContent,
  "generateur-hash": hashContent,
  "testeur-regex": regexContent,
  "decodeur-jwt": jwtContent,
  "convertisseur-timestamp": timestampContent,
  "calculateur-chmod": chmodContent,
  "calculateur-cidr": cidrContent,
  "codes-http": httpStatusContent,
  "convertisseur-couleurs": colorContent,
};

export function getToolContent(slug: string): ToolContent | undefined {
  return toolContent[slug];
}
