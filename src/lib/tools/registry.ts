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
    slug: "informatique",
    name: "Informatique",
    shortName: "Informatique",
    description:
      "Outils pour développeurs et informaticiens : données, encodage, sécurité, web, DevOps et design.",
  },
  {
    slug: "code-donnees",
    parent: "informatique",
    name: "Code & données",
    shortName: "Code & données",
    description:
      "Formater, valider et transformer des données (JSON…) et tester des expressions régulières.",
  },
  {
    slug: "encodage-conversion",
    parent: "informatique",
    name: "Encodage & conversion",
    shortName: "Encodage",
    description:
      "Encoder et décoder en Base64 ou pour les URL, et transformer un contenu en QR code.",
  },
  {
    slug: "securite-cryptographie",
    parent: "informatique",
    name: "Sécurité & cryptographie",
    shortName: "Sécurité",
    description:
      "Mots de passe, empreintes (hash), identifiants uniques et jetons JWT, traités dans votre navigateur.",
  },
  {
    slug: "web-api",
    parent: "informatique",
    name: "Web & API",
    shortName: "Web & API",
    description: "Références et utilitaires pour le développement web et les API HTTP.",
  },
  {
    slug: "devops-systeme",
    parent: "informatique",
    name: "DevOps & système",
    shortName: "DevOps",
    description:
      "Permissions Linux, réseaux IP, horodatages Unix : les calculs du quotidien des admins.",
  },
  {
    slug: "design-frontend",
    parent: "informatique",
    name: "Design & front-end",
    shortName: "Design",
    description: "Couleurs et outils visuels pour l'intégration web.",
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
    status: "available",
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
    status: "available",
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
    status: "available",
  },
  {
    slug: "generateur-qr-code",
    name: "Générateur de QR code",
    description:
      "Transformez un lien, un texte ou un accès Wi-Fi en QR code à télécharger en PNG ou SVG.",
    category: "encodage-conversion",
    keywords: ["qr", "qrcode", "code qr", "wifi", "lien", "url"],
    icon: "qr-code",
    status: "available",
  },
  {
    slug: "formateur-json",
    name: "Formateur JSON",
    description: "Validez, indentez ou minifiez du JSON, avec la position exacte des erreurs.",
    category: "code-donnees",
    keywords: ["json", "formatter", "validateur", "minifier", "indenter", "beautify"],
    icon: "braces",
    status: "available",
  },
  {
    slug: "generateur-mot-de-passe",
    name: "Générateur de mots de passe",
    description:
      "Créez des mots de passe robustes, générés dans votre navigateur et jamais transmis.",
    category: "securite-cryptographie",
    keywords: ["mot de passe", "password", "sécurité", "aléatoire", "mdp"],
    icon: "key-round",
    status: "available",
  },
  {
    slug: "encodeur-base64",
    name: "Encodeur / décodeur Base64",
    description:
      "Encodez ou décodez du texte et des fichiers en Base64, accents compris, y compris en base64url.",
    category: "encodage-conversion",
    keywords: ["base64", "base64url", "encoder", "décoder", "data url", "convertir"],
    icon: "binary",
    status: "available",
  },
  {
    slug: "convertisseur-glb-base64",
    name: "Convertisseur GLB en Base64",
    description:
      "Compressez vos modèles 3D .glb et convertissez-les en base64 pour le champ metadata d'un style Mapbox.",
    category: "encodage-conversion",
    keywords: [
      "glb",
      "gltf",
      "3d",
      "modèle 3d",
      "base64",
      "mapbox",
      "metadata",
      "draco",
      "compresser",
      "data url",
    ],
    icon: "box",
    status: "available",
  },
  {
    slug: "encodeur-url",
    name: "Encodeur / décodeur d'URL",
    description:
      "Encodez ou décodez une URL ou un paramètre, et analysez les paramètres d'une adresse web.",
    category: "encodage-conversion",
    keywords: ["url", "urlencode", "urldecode", "encodage", "pourcentage", "paramètres", "lien"],
    icon: "link",
    status: "available",
  },
  {
    slug: "generateur-uuid",
    name: "Générateur d'UUID",
    description:
      "Générez des UUID v4 ou v7 en lot, et vérifiez la version et la validité d'un UUID existant.",
    category: "securite-cryptographie",
    keywords: ["uuid", "guid", "identifiant unique", "v4", "v7", "aléatoire"],
    icon: "fingerprint",
    status: "available",
  },
  {
    slug: "generateur-hash",
    name: "Générateur de hash",
    description:
      "Calculez les empreintes SHA-256, SHA-512, SHA-384 et SHA-1 d'un texte ou d'un fichier, et comparez-les.",
    category: "securite-cryptographie",
    keywords: [
      "hash",
      "sha256",
      "sha-256",
      "sha512",
      "sha1",
      "empreinte",
      "checksum",
      "somme de contrôle",
    ],
    icon: "hash",
    status: "available",
  },
  {
    slug: "testeur-regex",
    name: "Testeur d'expressions régulières",
    description:
      "Testez une expression régulière sur votre texte : correspondances surlignées, groupes et remplacement.",
    category: "code-donnees",
    keywords: [
      "regex",
      "regexp",
      "expression régulière",
      "expression rationnelle",
      "remplacer",
      "javascript",
    ],
    icon: "regex",
    status: "available",
  },
  {
    slug: "decodeur-jwt",
    name: "Décodeur JWT",
    description:
      "Décodez l'en-tête et le contenu d'un jeton JWT et vérifiez ses dates d'émission et d'expiration.",
    category: "securite-cryptographie",
    keywords: [
      "jwt",
      "json web token",
      "jeton",
      "token",
      "bearer",
      "décoder",
      "expiration",
      "claims",
    ],
    icon: "ticket",
    status: "available",
  },
  {
    slug: "convertisseur-timestamp",
    name: "Convertisseur de timestamp Unix",
    description:
      "Convertissez un horodatage Unix en date (et inversement), en secondes ou millisecondes, dans votre fuseau.",
    category: "devops-systeme",
    keywords: ["timestamp", "unix", "epoch", "horodatage", "date", "fuseau horaire", "iso 8601"],
    icon: "clock",
    status: "available",
  },
  {
    slug: "calculateur-chmod",
    name: "Calculateur chmod",
    description:
      "Convertissez des permissions Linux entre notation octale (755) et symbolique (rwxr-xr-x), avec la commande prête à copier.",
    category: "devops-systeme",
    keywords: ["chmod", "permissions", "linux", "unix", "droits", "octal", "rwx", "755", "644"],
    icon: "folder-lock",
    status: "available",
  },
  {
    slug: "calculateur-cidr",
    name: "Calculateur CIDR et sous-réseau",
    description:
      "Calculez réseau, masque, broadcast et plage d'adresses d'un sous-réseau IPv4 à partir de sa notation CIDR.",
    category: "devops-systeme",
    keywords: [
      "cidr",
      "sous-réseau",
      "subnet",
      "masque",
      "ipv4",
      "ip",
      "réseau",
      "broadcast",
      "netmask",
    ],
    icon: "network",
    status: "available",
  },
  {
    slug: "codes-http",
    name: "Codes de statut HTTP",
    description:
      "Trouvez la signification de chaque code HTTP (200, 301, 404, 500…), expliquée en français.",
    category: "web-api",
    keywords: ["http", "status", "statut", "code", "404", "500", "301", "erreur", "api", "rest"],
    icon: "server",
    status: "available",
  },
  {
    slug: "convertisseur-couleurs",
    name: "Convertisseur de couleurs",
    description:
      "Convertissez une couleur entre HEX, RGB, HSL et OKLCH, et vérifiez son contraste WCAG.",
    category: "design-frontend",
    keywords: ["couleur", "color", "hex", "rgb", "hsl", "oklch", "contraste", "wcag", "css"],
    icon: "palette",
    status: "available",
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return categories.find((category) => category.slug === slug);
}

/** Vrai si l'outil appartient à la catégorie, directement ou via une de ses sous-catégories. */
export function isInCategory(
  tool: ToolDefinition,
  categorySlug: string,
  list: readonly ToolCategory[] = categories,
): boolean {
  if (tool.category === categorySlug) return true;
  return list.some((c) => c.slug === tool.category && c.parent === categorySlug);
}

/** Catégories qui contiennent au moins un outil (sous-catégories comprises), dans l'ordre du registre. */
export function getCategoriesWithTools(): ToolCategory[] {
  return categories.filter((category) => tools.some((tool) => isInCategory(tool, category.slug)));
}

/** Catégories de premier niveau (onglets principaux, pied de page). */
export function getTopLevelCategoriesWithTools(): ToolCategory[] {
  return getCategoriesWithTools().filter((category) => !category.parent);
}

/** Sous-catégories non vides d'une catégorie. */
export function getSubcategories(parentSlug: string): ToolCategory[] {
  return getCategoriesWithTools().filter((category) => category.parent === parentSlug);
}

/** Outils d'une catégorie, y compris ceux de ses sous-catégories. */
export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return tools.filter((tool) => isInCategory(tool, categorySlug));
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
