# DanaTools — Documentation projet pour Claude Code

Ce dépôt contient les documents de référence permettant à Claude Code de comprendre, concevoir et développer DanaTools.

## Ordre de lecture

1. `CLAUDE.md` — règles de travail et instructions impératives.
2. `docs/01-VISION-PRODUIT.md` — vision, utilisateurs, proposition de valeur.
3. `docs/02-CAHIER-DES-CHARGES.md` — exigences fonctionnelles et périmètre.
4. `docs/03-ARCHITECTURE-TECHNIQUE.md` — architecture, stack et organisation du code.
5. `docs/04-MVP-TOOLS.md` — spécifications des outils MVP.
6. `docs/05-UX-UI-SEO.md` — interface, responsive, SEO et accessibilité.
7. `docs/06-MONETISATION-SECURITE-ROADMAP.md` — revenus, sécurité, tests et roadmap.

## Démarrage avec Claude Code

Depuis la racine du projet :

```text
Lis d'abord CLAUDE.md et tous les fichiers docs/*.md.
Analyse le dépôt et son état actuel avant de modifier quoi que ce soit.
Présente-moi un diagnostic, les décisions techniques manquantes et un plan d'implémentation par étapes.
Ne commence pas à coder avant validation de ce plan.
```

## Développement

### Prérequis

- Node.js **22.12 ou plus** (voir `.nvmrc`)
- npm 10+ (fourni avec Node)

### Installation

```bash
npm install
cp .env.example .env.local   # puis adapter les valeurs
npx playwright install chromium   # une seule fois, pour les tests E2E
```

### Scripts

| Commande                          | Rôle                                                 |
| --------------------------------- | ---------------------------------------------------- |
| `npm run dev`                     | Serveur de développement sur `http://localhost:3000` |
| `npm run build`                   | Build de production                                  |
| `npm run start`                   | Lance le build de production                         |
| `npm run lint`                    | ESLint (règles Next.js + TypeScript)                 |
| `npm run typecheck`               | Génération des types Next + `tsc --noEmit`           |
| `npm run test`                    | Tests unitaires Vitest (une passe)                   |
| `npm run test:watch`              | Vitest en mode watch                                 |
| `npm run test:e2e`                | Tests E2E Playwright (build + start automatiques)    |
| `npm run format` / `format:check` | Prettier                                             |
| `npm run check`                   | Lint + typecheck + tests + build, comme la CI        |

### Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (style `base-nova`, primitives Base UI) · icônes Lucide · police Geist · Vitest 5 + Testing Library · Playwright · ESLint 9 · Prettier.

Les versions sont verrouillées par `package-lock.json`. Next.js 16 diffère sensiblement des versions précédentes : la documentation de référence est embarquée dans `node_modules/next/dist/docs/` (voir `AGENTS.md`).

### Organisation

```text
src/
├── app/                # Routes : /, /tools, /tools/[slug], /categories/[slug], sitemap, robots, 404
├── components/
│   ├── common/         # Composants DanaTools réutilisables (CopyButton, DownloadButton, PageBreadcrumb, JsonLd…)
│   ├── layout/         # Header, footer, menu mobile, thème, conteneur, logo
│   ├── tools/          # Hero, bande sombre, cartes, grille, explorateur (recherche + onglets), contenu des pages outils
│   └── ui/             # Composants shadcn/ui (générés par la CLI, voir ci-dessous)
├── config/             # Configuration du site et navigation (liens `ready` uniquement)
├── features/tools/     # Interfaces des outils (`workspaces.tsx`, rempli aux lots 3 à 5)
├── lib/
│   ├── tools/          # Registre des outils, recherche, contenu éditorial
│   ├── seo/            # Données structurées JSON-LD
│   └── utils.ts        # `cn()` (fusion de classes Tailwind)
└── test/               # Configuration commune des tests unitaires
.claude/                # Skill de design Impeccable pour Claude Code
e2e/                    # Tests Playwright
docs/                   # Spécifications produit
.github/workflows       # CI : format, lint, typecheck, tests, build, E2E
```

Les tests unitaires sont placés à côté du code testé (`*.test.ts(x)`).

### Ajouter ou livrer un outil

1. Déclarer l'outil dans `src/lib/tools/registry.ts` : slug stable sans accent, catégorie, mots-clés, icône, statut `coming-soon`. Il apparaît alors dans l'accueil, le catalogue, sa catégorie et les outils connexes, avec la mention « Bientôt disponible ». Sa page `/tools/[slug]` est en `noindex`.
2. Quand l'outil est prêt :
   - ajouter son interface dans `src/features/tools/workspaces.tsx` ;
   - rédiger son contenu (mode d'emploi, exemple, FAQ) dans `src/features/tools/<outil>/content.ts`, puis l'enregistrer dans `src/features/tools/content.ts` ;
   - passer son statut à `available`.

   La carte devient alors un lien et la page entre dans le sitemap. Un test empêche de passer un outil en `available` sans son interface.

### Factures et devis

Le code se trouve dans `src/features/tools/documents/`. Les deux outils partagent le même modèle (Zod), les mêmes calculs (`totals.ts`) et le même éditeur (React Hook Form).

- **PDF :** il est généré dans le navigateur avec jsPDF, chargé seulement au clic sur « Télécharger le PDF ». La police standard de jsPDF n'encode que le Latin-1 : tout texte passe par `toPdfText` (`pdf-text.ts`). Sinon, ’ – … € disparaîtraient et l'espace insécable de `Intl` corromprait la ligne. Ne pas importer `pdf.ts` ailleurs que dynamiquement : les utilitaires partagés sont dans `format.ts`.
- **Rendu côté navigateur uniquement :** l'éditeur est chargé avec `ssr: false` (`client-editors.tsx`), car `useFieldArray` appelle `crypto.randomUUID()` pendant le rendu, ce que le prérendu refuse. Le contenu de la page (mode d'emploi, FAQ) reste rendu côté serveur.
- **Impression :** une copie du document est placée sous `<body>` (`.print-sheet`), et seule elle s'imprime (voir `globals.css`).
- **Stockage local :**
  - coordonnées du vendeur dans `localStorage`, uniquement si l'utilisateur coche « Mémoriser » ;
  - devis transmis à la facture via `sessionStorage`, effacé dès sa lecture.

  Rien n'est envoyé à un serveur.

### Testeur d'expressions régulières

L'expression est exécutée dans un Web Worker (`src/features/tools/regex/regex.worker.ts`). Le worker est interrompu au bout de 1,5 s : une expression à « retour arrière catastrophique », comme `(a+)+$`, ne peut donc pas bloquer la page. Les autres outils pour développeurs (Base64, URL, UUID, hash) fonctionnent avec les API natives du navigateur (`TextEncoder`, `crypto.getRandomValues`, `crypto.subtle`), sans dépendance.

### Outils techniques sans dépendance (lot A)

Décodeur JWT, convertisseur de timestamp, calculateur chmod, calculateur CIDR (IPv4), codes HTTP et convertisseur de couleurs : logique pure dans `src/features/tools/<outil>/*.ts`, testée avec Vitest, et API `Intl` pour les fuseaux horaires. Le décodeur JWT ne vérifie **pas** la signature, et l'interface le dit. L'heure courante passe par `useNow` (`src/lib/use-now.ts`), qui vaut `null` au prérendu.

### Taux de change

Le convertisseur de devises utilise l'accès libre d'[ExchangeRate-API](https://www.exchangerate-api.com/docs/free) (`https://open.er-api.com/v6/latest/EUR`). Il ne demande pas de clé, est mis à jour une fois par jour et couvre MGA et XOF.

- **Chargement :** côté serveur, avec `"use cache"` et `cacheLife("hours")`, soit au plus un appel par heure (`src/features/tools/currency/rates.ts`). La réponse est validée avant usage, et seules les 7 devises utiles sont transmises à la page.
- **Conditions de la source :** le lien d'attribution « Rates By Exchange Rate API » doit rester visible sur la page, et la redistribution des données brutes est interdite.
- **Si la source est indisponible :** aucun taux n'est inventé. L'outil propose de saisir un taux manuel, et il signale les taux de plus de 48 heures.

### SEO

Métadonnées propres à chaque page (titre, description, canonique), `sitemap.xml` et `robots.txt` générés depuis le registre, et JSON-LD `BreadcrumbList` (plus `FAQPage` quand une FAQ existe). Avec Cache Components, un slug inconnu affiche la page 404 avec un statut HTTP 200 et un `noindex` : c'est le comportement documenté de Next.js pour les pages en streaming.

### Design system

- **Composants** : [shadcn/ui](https://ui.shadcn.com) dans `src/components/ui/`. Ajouter un composant : `npx shadcn@latest add <nom>`. Ces fichiers sont adaptés à DanaTools (textes en français, survol du bouton principal, variantes d'alerte `info`/`success`/`warning`) : relire le diff avant toute régénération avec `--overwrite`. Nos composants maison vont dans `src/components/common/`.
- **Couleurs** : tokens CSS dans `src/app/globals.css`, selon la convention shadcn (`bg-primary` / `text-primary-foreground`, `bg-muted` / `text-muted-foreground`, `bg-accent`…) plus `success`, `warning`, `destructive-soft`. Utiliser les tokens plutôt que des couleurs Tailwind brutes : le thème sombre suit automatiquement. Contrastes vérifiés WCAG AA.
- **Thème** : attribut `data-theme` sur `<html>` (et non la classe `.dark` par défaut de shadcn), appliqué avant le premier rendu par `ThemeScript`. La variante `dark:` des composants shadcn est branchée dessus.
- **Liens en forme de bouton** : `className={buttonVariants({ variant, size })}` sur un `<Link>`.
- **Revue de design** : la skill Impeccable (`/impeccable critique|audit|polish …`) est installée dans `.claude/skills/`.

### Variables d'environnement

Voir `.env.example`. Aucun secret ne doit être versionné ; `.env.local` est ignoré par Git.

### Points connus

- `npm audit` signale 8 vulnérabilités « moderate » (minimatch) dans l'outillage ESLint uniquement (`typescript-eslint`, dépendance de `eslint-config-next`). Aucune dans les dépendances de production (`npm audit --omit=dev`). Le correctif automatique rétrograderait `eslint-config-next` en v15 : il n'est pas appliqué, à réévaluer à la prochaine mise à jour de `eslint-config-next`.

## Principes

- Construire un portail d'outils en ligne rapide, fiable, accessible et SEO-friendly.
- Lancer d'abord un MVP cohérent, puis enrichir le catalogue.
- Privilégier les traitements côté navigateur lorsque c'est possible.
- Ne jamais prétendre qu'un outil est fonctionnel s'il ne l'est pas.
- Ne pas intégrer de clés API ou secrets dans le code ou Git.
- Toute décision qui modifie le périmètre ou la stack doit être expliquée et validée.
