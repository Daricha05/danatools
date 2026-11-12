import { resolveSiteUrl } from "./site-url";

/**
 * Configuration globale du site. À importer uniquement côté serveur pour `url`
 * (les variables Vercel ne sont pas exposées au navigateur).
 */
export const siteConfig = {
  name: "DanaTools",
  tagline: "Tous vos outils. Un seul endroit. Gratuitement.",
  description:
    "Outils en ligne gratuits pour entrepreneurs, freelances, étudiants et développeurs : factures, devis, TVA, marge, devises, QR code, JSON, mots de passe.",
  locale: "fr_FR",
  publisher: "Dana Digit",
  // Les références `process.env.X` doivent rester littérales pour être remplacées au build.
  url: resolveSiteUrl({
    explicit: process.env.NEXT_PUBLIC_SITE_URL,
    vercelProduction: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  }),
} as const;
