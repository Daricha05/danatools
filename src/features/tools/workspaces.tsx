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
  "encodeur-base64": dynamic(() =>
    import("./base64/base64-converter").then((m) => m.Base64Converter),
  ),
  "convertisseur-glb-base64": dynamic(() =>
    import("./glb/glb-converter").then((m) => m.GlbConverter),
  ),
  "encodeur-url": dynamic(() => import("./url/url-converter").then((m) => m.UrlConverter)),
  "generateur-uuid": dynamic(() => import("./uuid/uuid-generator").then((m) => m.UuidGenerator)),
  "generateur-hash": dynamic(() => import("./hash/hash-generator").then((m) => m.HashGenerator)),
  "testeur-regex": dynamic(() => import("./regex/regex-tester").then((m) => m.RegexTester)),
  "decodeur-jwt": dynamic(() => import("./jwt/jwt-decoder").then((m) => m.JwtDecoder)),
  "convertisseur-timestamp": dynamic(() =>
    import("./timestamp/timestamp-converter").then((m) => m.TimestampConverter),
  ),
  "calculateur-chmod": dynamic(() =>
    import("./chmod/chmod-calculator").then((m) => m.ChmodCalculator),
  ),
  "calculateur-cidr": dynamic(() => import("./cidr/cidr-calculator").then((m) => m.CidrCalculator)),
  "codes-http": dynamic(() =>
    import("./http-status/status-reference").then((m) => m.StatusReference),
  ),
  "convertisseur-couleurs": dynamic(() =>
    import("./color/color-converter").then((m) => m.ColorConverter),
  ),
  // Rendus uniquement dans le navigateur (voir client-editors.tsx).
  "generateur-facture": InvoiceGeneratorClient,
  "generateur-devis": QuoteGeneratorClient,
  // Composant serveur : charge les taux (en cache) avant d'afficher le convertisseur client.
  "convertisseur-devises": CurrencyWorkspace,
};
