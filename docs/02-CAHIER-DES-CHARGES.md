# 02 — Cahier des charges fonctionnel

## 1. Objectif général

Développer un site web qui regroupe des outils gratuits accessibles directement depuis le navigateur. Le site doit être facile à utiliser, rapide, responsive, indexable par les moteurs de recherche et extensible.

## 2. Périmètre MVP

### Inclus
- Page d'accueil avec recherche et catégories.
- Catalogue et pages dédiées à chaque outil.
- 8 outils prioritaires.
- Interface responsive.
- SEO technique de base.
- Consentement/gestion des cookies si des services publicitaires ou analytics non essentiels sont utilisés.
- Analytics respectueux de la vie privée.
- Structure permettant l'ajout de Premium et de Business ultérieurement.

### Non inclus par défaut au lancement
- Comptes utilisateurs obligatoires.
- Sauvegarde cloud des documents.
- Paiement en ligne.
- Backend métier complexe.
- Application mobile native.
- Développement simultané de tous les outils envisagés.

Ces fonctionnalités ne seront ajoutées que si un besoin est validé.

## 3. Pages du site

- `/` : accueil
- `/tools` : catalogue
- `/tools/[slug]` : page d'un outil
- `/categories/[slug]` : catégorie
- `/pricing` : offres
- `/about` : à propos
- `/contact` : contact
- `/privacy` : confidentialité
- `/terms` : conditions
- `/cookies` : politique cookies si nécessaire

## 4. Accueil

La page d'accueil contient :
1. Header : logo, navigation, recherche, CTA.
2. Hero : promesse claire et champ de recherche d'outils.
3. Outils populaires.
4. Catégories.
5. Avantages (gratuit, rapide, confidentialité).
6. Présentation Premium, sans pression excessive.
7. CTA vers Dana Digit, clairement séparé du service DanaTools.
8. Footer avec liens légaux et navigation.

## 5. Catalogue

Le catalogue permet :
- recherche par nom ou description ;
- filtrage par catégorie ;
- tri (populaire, récent, alphabétique si les données existent) ;
- affichage des outils disponibles ;
- distinction claire entre outils disponibles et outils à venir.

Un outil non développé ne doit pas être présenté comme fonctionnel. Les outils « bientôt disponibles » peuvent être affichés avec un statut explicite.

## 6. Comportement commun des outils

Chaque page d'outil doit inclure :
- nom et description ;
- explication courte de l'utilité ;
- formulaire ou zone de saisie ;
- résultat immédiatement visible ;
- bouton copier/télécharger/réinitialiser selon le cas ;
- validation des entrées ;
- messages d'erreur compréhensibles ;
- exemple ou aide ;
- FAQ utile au SEO ;
- liens vers outils connexes ;
- mention de confidentialité si les données sont traitées localement.

## 7. Recherche

- Recherche accessible dans le header et le catalogue.
- Résultats pertinents selon le titre, la description et les mots-clés.
- État vide explicite.
- Navigation clavier possible.

## 8. Fonctionnalités transversales

- Menu responsive.
- Fil d'Ariane sur les pages profondes.
- Pages 404 et erreurs propres.
- Sitemap XML.
- `robots.txt`.
- Open Graph et metadata.
- Bouton de retour ou navigation cohérente.
- Support clavier et lecteurs d'écran.
- Indicateurs de chargement si nécessaire.

## 9. Exigences non fonctionnelles

- Mobile-first.
- Performance et Core Web Vitals.
- Sécurité des entrées.
- Compatibilité navigateurs modernes.
- Code maintenable et documenté.
- Aucune dépendance backend pour les outils qui peuvent fonctionner localement.
