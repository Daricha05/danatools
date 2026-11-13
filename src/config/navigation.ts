import { getTopLevelCategoriesWithTools } from "@/lib/tools/registry";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavGroup {
  title: string;
  links: NavLink[];
}

interface PlannedLink extends NavLink {
  /**
   * `false` tant que la page n'existe pas : le lien n'est pas affiché
   * (règle du projet : aucun faux lien ni faux bouton). Passer à `true` quand la page est livrée.
   */
  ready: boolean;
}

/** Catalogue des outils. */
export const TOOLS_PATH = "/tools";

const plannedMainNav: PlannedLink[] = [
  { label: "Outils", href: TOOLS_PATH, ready: true },
  { label: "Tarifs", href: "/pricing", ready: false },
  { label: "À propos", href: "/about", ready: false },
];

const plannedFooterNav: { title: string; links: PlannedLink[] }[] = [
  {
    title: "Outils",
    links: [
      { label: "Tous les outils", href: TOOLS_PATH, ready: true },
      ...getTopLevelCategoriesWithTools().map((category) => ({
        label: category.name,
        href: `/categories/${category.slug}`,
        ready: true,
      })),
    ],
  },
  {
    title: "DanaTools",
    links: [
      { label: "À propos", href: "/about", ready: false },
      { label: "Tarifs", href: "/pricing", ready: false },
      { label: "Contact", href: "/contact", ready: false },
    ],
  },
  {
    title: "Informations légales",
    links: [
      { label: "Confidentialité", href: "/privacy", ready: false },
      { label: "Conditions d'utilisation", href: "/terms", ready: false },
      { label: "Cookies", href: "/cookies", ready: false },
    ],
  },
];

const onlyReady = (links: PlannedLink[]): NavLink[] =>
  links.filter((link) => link.ready).map(({ label, href }) => ({ label, href }));

/** Navigation principale (header) : uniquement les pages existantes. */
export const mainNav: NavLink[] = onlyReady(plannedMainNav);

/** Navigation du pied de page : uniquement les groupes qui ont au moins une page existante. */
export const footerNav: NavGroup[] = plannedFooterNav
  .map((group) => ({ title: group.title, links: onlyReady(group.links) }))
  .filter((group) => group.links.length > 0);
