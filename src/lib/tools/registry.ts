import type { ToolCategory, ToolDefinition } from "./types";

/**
 * Registre central : source unique pour l'accueil, le catalogue, la recherche,
 * les pages outils, les outils connexes et le sitemap. Ne pas dupliquer ces listes ailleurs.
 */

export const categories: readonly ToolCategory[] = [
  {
    slug: "business-finance",
    name: "Business & Finance",
    shortName: "Business",
    description: "Factures, devis, TVA et marges pour piloter votre activité.",
  },
  {
    slug: "finance-conversion",
    name: "Finance & Conversion",
    shortName: "Conversion",
    description: "Conversions de devises et calculs financiers du quotidien.",
  },
  {
    slug: "developpeurs",
    name: "Développeurs",
    shortName: "Développeurs",
    description: "Utilitaires rapides pour développeurs : JSON, QR codes, mots de passe.",
  },
];

export const tools: readonly ToolDefinition[] = [
  {
    slug: "generateur-facture",
    name: "Générateur de factures",
    description:
      "Créez une facture professionnelle en ariary, euros ou dollars, puis téléchargez-la en PDF.",
    category: "business-finance",
    keywords: ["facture", "facturation", "invoice", "pdf", "ariary", "mga", "entreprise"],
    icon: "file-text",
    status: "coming-soon",
    featured: true,
    ribbon: "PDF",
  },
  {
    slug: "generateur-devis",
    name: "Générateur de devis",
    description:
      "Rédigez un devis clair avec sa durée de validité, puis transformez-le en facture sans ressaisie.",
    category: "business-finance",
    keywords: ["devis", "quote", "estimation", "proposition", "pdf"],
    icon: "clipboard-list",
    status: "coming-soon",
    featured: true,
    ribbon: "PDF",
  },
  {
    slug: "calculateur-tva",
    name: "Calculateur de TVA",
    description: "Passez du HT au TTC, ou l'inverse, avec le taux de TVA de votre choix.",
    category: "business-finance",
    keywords: ["tva", "vat", "ht", "ttc", "taxe", "hors taxe"],
    icon: "percent",
    status: "available",
  },
  {
    slug: "calculateur-marge",
    name: "Calculateur de marge",
    description:
      "Obtenez votre marge, votre taux de marge et votre taux de marque à partir de vos prix.",
    category: "business-finance",
    keywords: ["marge", "taux de marque", "bénéfice", "prix de vente", "coût", "rentabilité"],
    icon: "trending-up",
    status: "available",
  },
  {
    slug: "convertisseur-devises",
    name: "Convertisseur de devises",
    description:
      "Convertissez ariary, euros, dollars et autres devises, avec la date du taux affichée.",
    category: "finance-conversion",
    keywords: ["devise", "change", "taux", "ariary", "mga", "euro", "eur", "dollar", "usd"],
    icon: "arrow-left-right",
    status: "coming-soon",
  },
  {
    slug: "generateur-qr-code",
    name: "Générateur de QR code",
    description:
      "Transformez un lien, un texte ou un accès Wi-Fi en QR code à télécharger en PNG ou SVG.",
    category: "developpeurs",
    keywords: ["qr", "qrcode", "code qr", "wifi", "lien", "url"],
    icon: "qr-code",
    status: "coming-soon",
  },
  {
    slug: "formateur-json",
    name: "Formateur JSON",
    description: "Validez, indentez ou minifiez du JSON, avec la position exacte des erreurs.",
    category: "developpeurs",
    keywords: ["json", "formatter", "validateur", "minifier", "indenter", "beautify"],
    icon: "braces",
    status: "available",
  },
  {
    slug: "generateur-mot-de-passe",
    name: "Générateur de mots de passe",
    description:
      "Créez des mots de passe robustes, générés dans votre navigateur et jamais transmis.",
    category: "developpeurs",
    keywords: ["mot de passe", "password", "sécurité", "aléatoire", "mdp"],
    icon: "key-round",
    status: "available",
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return categories.find((category) => category.slug === slug);
}

/** Catégories qui contiennent au moins un outil, dans l'ordre du registre. */
export function getCategoriesWithTools(): ToolCategory[] {
  return categories.filter((category) => tools.some((tool) => tool.category === category.slug));
}

export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return tools.filter((tool) => tool.category === categorySlug);
}

/** Outils réellement utilisables (seuls à être indexés et listés dans le sitemap). */
export function getAvailableTools(): ToolDefinition[] {
  return tools.filter((tool) => tool.status === "available");
}

/**
 * Outils connexes : d'abord ceux de la même catégorie, puis les autres, dans l'ordre du registre.
 * L'outil lui-même est exclu.
 */
export function getRelatedTools(tool: ToolDefinition, limit = 3): ToolDefinition[] {
  const others = tools.filter((candidate) => candidate.slug !== tool.slug);
  const sameCategory = others.filter((candidate) => candidate.category === tool.category);
  const rest = others.filter((candidate) => candidate.category !== tool.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
