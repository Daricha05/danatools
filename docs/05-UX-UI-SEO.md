# 05 — UX, UI, accessibilité et SEO

## 1. Direction visuelle

- Style : moderne, minimaliste, professionnel et chaleureux.
- Couleur principale indicative : violet `#6D4AFF`.
- Fonds neutres et contrastes suffisants.
- Typographie lisible.
- Icônes cohérentes.
- Espacements réguliers et composants réutilisables.

La couleur de marque est une proposition et peut être ajustée lors de la conception.

## 2. Responsive

Concevoir mobile-first :
- mobile : formulaire en une colonne, actions accessibles, navigation compacte ;
- tablette : grille adaptée ;
- desktop : largeur confortable, éventuelle zone de résultat latérale.

Tester les tailles courantes et les débordements. Les outils doivent rester utilisables au clavier et au tactile.

## 3. Page outil

Structure recommandée :
1. Fil d'Ariane.
2. Titre H1.
3. Description courte.
4. Zone de l'outil, prioritaire visuellement.
5. Actions principales.
6. Explication du fonctionnement.
7. Exemple.
8. FAQ.
9. Outils connexes.

Ne pas placer une publicité entre les champs essentiels et le résultat.

## 4. Design system

Prévoir des composants réutilisables :
- Button ;
- Input / Textarea ;
- Select ;
- Card ;
- Alert / message d'erreur ;
- Tooltip ;
- Modal/Dialog ;
- Tabs si nécessaires ;
- Breadcrumb ;
- ToolCard ;
- SearchBar ;
- EmptyState ;
- CopyButton ;
- DownloadButton.

Respecter les conventions et composants déjà présents dans le dépôt.

## 5. Accessibilité

- Labels explicites.
- Focus visible.
- Navigation clavier.
- Contrastes conformes autant que possible à WCAG AA.
- Messages d'erreur associés aux champs.
- Ne pas communiquer une information uniquement par la couleur.
- Attributs ARIA seulement lorsqu'ils sont nécessaires et corrects.

## 6. SEO

Chaque outil doit avoir :
- titre SEO unique ;
- meta description unique ;
- URL stable ;
- H1 clair ;
- contenu explicatif utile ;
- FAQ réellement pertinente ;
- liens internes vers catégories et outils associés.

À prévoir :
- sitemap XML ;
- robots.txt ;
- canonical ;
- Open Graph ;
- métadonnées Twitter/X si utile ;
- données structurées adaptées seulement si valides ;
- pages légales ;
- contenu non dupliqué.

Le SEO ne doit pas reposer uniquement sur des textes génériques générés. Le contenu doit apporter une vraie explication à l'utilisateur.

## 7. Performance

- Server Components par défaut lorsque possible.
- Client Components uniquement pour l'interactivité.
- Chargement différé des bibliothèques lourdes.
- Images optimisées.
- Limiter les scripts tiers.
- Éviter les animations excessives.
- Mesurer les performances avant et après optimisation.

## 8. Publicité

- Prévoir des emplacements réservés, sans charger de publicité fictive.
- Intégration réelle seulement après choix du fournisseur et conformité aux règles applicables.
- Consentement requis lorsque la réglementation ou le fournisseur l'impose.
- Pas de publicité trompeuse ni de boutons ressemblant à des annonces.
- Préserver l'expérience utilisateur et la performance.
