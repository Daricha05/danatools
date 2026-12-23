/**
 * Types du registre des outils. Toutes les données sont sérialisables (pas de composants),
 * pour pouvoir être passées des Server Components aux Client Components.
 */

/** `coming-soon` : outil annoncé mais non développé ; il ne doit jamais être présenté comme utilisable. */
export type ToolStatus = "available" | "coming-soon";

/** Nom d'icône Lucide, résolu en composant par `ToolIcon`. */
export type ToolIconName =
  | "file-text"
  | "clipboard-list"
  | "percent"
  | "trending-up"
  | "arrow-left-right"
  | "qr-code"
  | "braces"
  | "key-round"
  | "binary"
  | "link"
  | "fingerprint"
  | "hash"
  | "regex"
  | "ticket"
  | "clock"
  | "folder-lock"
  | "network"
  | "server"
  | "palette"
  | "box";

export interface ToolCategory {
  /** Slug stable, sans accent (utilisé dans `/categories/[slug]`). */
  slug: string;
  name: string;
  /** Libellé court pour les onglets. */
  shortName: string;
  description: string;
  /** Slug de la catégorie parente : la catégorie est alors une sous-catégorie (un seul niveau). */
  parent?: string;
}

export interface ToolDefinition {
  /** Slug stable, sans accent (utilisé dans `/tools/[slug]`). Ne jamais le modifier après publication. */
  slug: string;
  name: string;
  /** Description courte (cartes, résultats de recherche). */
  description: string;
  category: string;
  /** Termes de recherche supplémentaires (synonymes, sigles, anglais). */
  keywords: string[];
  icon: ToolIconName;
  status: ToolStatus;
  /** Mis en avant sur l'accueil. Choix éditorial, jamais une statistique d'usage. */
  featured?: boolean;
  /** Étiquette factuelle affichée sur le ruban d'une carte mise en avant (ex. « PDF »). */
  ribbon?: string;
}
