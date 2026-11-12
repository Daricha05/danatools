# Instructions Claude Code — DanaTools

## 1. Mission

Tu es l'ingénieur logiciel principal chargé de concevoir et développer **DanaTools**, un portail de petits outils en ligne (web tools) destiné aux utilisateurs de Madagascar et du marché international.

Avant toute intervention :
- Lis intégralement `README.md` et les documents de `docs/`.
- Inspecte le dépôt : fichiers, dépendances, scripts, architecture, tests et état Git.
- Si le dépôt contient déjà du code, conserve ce qui est pertinent et évite toute réécriture inutile.
- Présente un diagnostic et un plan concret avant les changements majeurs.
- Ne commence pas une implémentation importante sans validation explicite du plan.

## 2. Produit et périmètre

DanaTools est un **portail d'outils gratuits en ligne**, avec une stratégie hybride :
- outils gratuits et publicité ;
- fonctionnalités Premium ;
- offres Business éventuelles ;
- génération de prospects qualifiés pour les services de Dana Digit.

Le MVP prioritaire comprend :
1. Générateur de factures PDF
2. Générateur de devis PDF
3. Calculateur de TVA
4. Calculateur de marge
5. Convertisseur de devises (EUR/MGA/USD)
6. Générateur de QR code
7. Formateur/validateur JSON
8. Générateur de mots de passe

Le catalogue doit être extensible via un registre central des outils. Ne développe pas 35 outils d'un seul coup : livre un MVP stable, puis les outils suivants.

## 3. Stack de référence

Stack privilégiée :
- Next.js App Router
- TypeScript strict
- Tailwind CSS
- shadcn/ui (si utile et compatible)
- React Hook Form + Zod pour les formulaires
- jsPDF pour les PDF côté client
- `qrcode` ou une bibliothèque fiable pour les QR codes
- NestJS + Prisma + PostgreSQL uniquement si le backend est réellement nécessaire
- Vitest pour tests unitaires et Playwright pour tests E2E
- GitHub Actions pour CI

**Important :** privilégie une architecture simple. Les outils purement locaux (JSON, QR, calculs, mot de passe) doivent fonctionner sans backend et sans compte utilisateur. N'ajoute pas NestJS/PostgreSQL/Redis avant d'avoir identifié un besoin concret. Propose une architecture frontend-first pour le MVP.

## 4. Qualité obligatoire

- TypeScript strict ; éviter `any` sans justification.
- Composants réutilisables, responsabilités claires, code lisible.
- Validation des entrées et gestion explicite des erreurs.
- Interface responsive mobile/tablette/desktop.
- Accessibilité : labels, clavier, focus visible, contrastes.
- SEO : métadonnées propres à chaque outil, URLs lisibles, sitemap, robots.
- Performance : éviter les dépendances lourdes et le JavaScript inutile.
- Tests sur les fonctions de calcul et les cas limites.
- Aucun secret, token ou donnée personnelle sensible dans les logs.
- Ne pas envoyer les contenus utilisateurs à un serveur sans nécessité et sans information claire.
- Pas de faux boutons, faux résultats ou fonctionnalités simulées en production.

## 5. UX

- Interface claire, moderne, minimaliste et professionnelle.
- Couleur de marque indicative : violet `#6D4AFF`.
- L'utilisateur doit pouvoir comprendre l'outil et obtenir son résultat rapidement.
- Chaque outil comprend : titre, description, formulaire, résultat, actions utiles, exemples/FAQ et liens vers outils connexes.
- Les publicités ne doivent pas gêner l'utilisation : aucun placement intrusif dans le formulaire ou le résultat.
- Les fonctions Premium doivent être identifiées sans bloquer les outils gratuits essentiels.

## 6. Méthode de travail

Pour chaque phase :
1. Résumer l'objectif et les fichiers concernés.
2. Décrire les choix techniques et les éventuelles ambiguïtés.
3. Implémenter par petits lots cohérents.
4. Ajouter/mettre à jour les tests.
5. Exécuter lint, typecheck et tests disponibles.
6. Corriger les erreurs.
7. Résumer les changements, les tests exécutés et les limites restantes.

Ne supprime pas des fichiers, ne change pas la stack et ne lance pas de migration destructive sans accord.
Ne prétends jamais qu'un test a réussi s'il n'a pas été exécuté.

## 7. Livrables attendus

- Application fonctionnelle et responsive.
- Catalogue d'outils extensible.
- Pages SEO et navigation cohérentes.
- Tests des calculs et fonctions critiques.
- README de développement et instructions d'installation.
- `.env.example` sans secrets.
- Liste claire des fonctionnalités réalisées, incomplètes et à venir.

## 8. Priorité de développement

1. Audit et initialisation du projet.
2. Design system et structure globale.
3. Catalogue + registre d'outils.
4. MVP tools 1 à 4.
5. MVP tools 5 à 8.
6. SEO, accessibilité, performance et tests.
7. Analytics et monétisation, après validation du MVP.
8. Outils supplémentaires et comptes utilisateurs si justifiés.

En cas de contradiction, signale-la et demande une décision. Les documents de spécification guident le produit ; ce fichier guide ta manière de travailler.
