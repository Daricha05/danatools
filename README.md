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

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript strict · Tailwind CSS 4 · Vitest 5 + Testing Library · Playwright · ESLint 9 · Prettier.

Les versions sont verrouillées par `package-lock.json`. Next.js 16 diffère sensiblement des versions précédentes : la documentation de référence est embarquée dans `node_modules/next/dist/docs/` (voir `AGENTS.md`).

### Organisation

```text
src/
├── app/          # Routes App Router
└── test/         # Configuration commune des tests unitaires
e2e/              # Tests Playwright
docs/             # Spécifications produit
.github/workflows # CI : format, lint, typecheck, tests, build, E2E
```

Les tests unitaires sont placés à côté du code testé (`*.test.ts(x)`).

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
