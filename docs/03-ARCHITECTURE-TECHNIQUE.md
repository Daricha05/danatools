# 03 — Architecture technique

## 1. Principes

- Architecture simple, modulaire et évolutive.
- Frontend-first pour le MVP.
- Traitement local pour les outils qui n'ont pas besoin d'un serveur.
- Backend ajouté seulement pour les comptes, paiements, sauvegarde, quotas ou données partagées.
- Éviter la complexité prématurée.

## 2. Stack recommandée

| Domaine | Technologie |
|---|---|
| Framework | Next.js App Router |
| Langage | TypeScript strict |
| UI | Tailwind CSS + composants shadcn/ui si pertinent |
| Formulaires | React Hook Form + Zod |
| PDF | jsPDF ou bibliothèque adaptée |
| QR code | `qrcode` ou équivalent maintenu |
| Tests unitaires | Vitest |
| Tests E2E | Playwright |
| CI | GitHub Actions |
| Backend futur | NestJS |
| ORM futur | Prisma |
| Base future | PostgreSQL |

Les versions doivent être choisies au moment de l'initialisation et verrouillées dans le lockfile. Éviter de mettre à jour toutes les dépendances sans raison.

## 3. Architecture logique

```text
Application Next.js
├── Pages / routes
├── Layout et design system
├── Catalogue et registre des outils
├── Composants communs
├── Outils (UI + logique métier)
├── Validation (Zod)
├── SEO / metadata
└── Tests

Backend optionnel ultérieur
├── Authentification
├── Utilisateurs / profils
├── Abonnements / paiements
├── Historique / sauvegarde
├── API publique éventuelle
└── Administration
```

## 4. Organisation indicative

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── tools/page.tsx
│   │   ├── categories/[slug]/page.tsx
│   │   ├── pricing/page.tsx
│   │   ├── about/page.tsx
│   │   └── contact/page.tsx
│   ├── tools/[slug]/page.tsx
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   ├── layout.tsx
│   ├── not-found.tsx
│   └── globals.css
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── search/
│   ├── tools/
│   ├── common/
│   └── ui/
├── features/
│   └── tools/
│       ├── invoice/
│       ├── quote/
│       ├── vat/
│       ├── margin/
│       ├── currency/
│       ├── qr-code/
│       ├── json/
│       └── password/
├── lib/
│   ├── tools/
│   ├── validation/
│   ├── seo/
│   ├── utils/
│   └── constants/
├── config/
│   ├── site.ts
│   └── tools.ts
└── tests/
```

Cette structure est indicative : adapte-la à la structure réelle du dépôt sans créer de dossiers inutiles.

## 5. Registre des outils

Créer une source centrale de métadonnées pour chaque outil :
- slug ;
- titre ;
- description ;
- catégorie ;
- mots-clés ;
- icône ;
- statut (`available`, `coming-soon`) ;
- popularité éventuelle ;
- chemin ou composant de rendu.

Le registre doit alimenter le catalogue, la recherche, les pages connexes et les métadonnées SEO. Éviter les listes dupliquées dans plusieurs fichiers.

## 6. Routes

- `/tools` : catalogue.
- `/tools/[slug]` : route dynamique avec métadonnées propres.
- `/categories/[slug]` : pages de catégorie.
- Pages marketing et légales.

Les slugs doivent être stables, simples et sans accents.

## 7. Backend futur

NestJS + Prisma + PostgreSQL pourront être ajoutés lorsque les besoins seront validés :
- comptes et profils ;
- abonnements ;
- paiements ;
- sauvegarde cloud ;
- quotas ;
- administration ;
- historique.

Ne pas créer une API pour un calcul qui peut être fait côté navigateur.

## 8. Configuration et environnement

- `.env.example` documente les variables sans valeurs secrètes.
- Aucun secret dans le code ou le dépôt.
- Variables validées au démarrage.
- Scripts documentés dans le README.
- CI : lint, typecheck, tests et build.
