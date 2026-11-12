# 06 — Monétisation, sécurité, tests et roadmap

## 1. Modèle économique hybride

### Gratuit
- accès aux outils essentiels ;
- publicité non intrusive, une fois le fournisseur configuré ;
- pas de compte obligatoire pour les outils locaux.

### Premium (hypothèse à tester)
Prix indicatif de travail : **4,90 €/mois**. Ce prix n'est pas définitif et doit être testé avec le marché.

Fonctionnalités possibles :
- expérience sans publicité ;
- modèles avancés de documents ;
- personnalisation PDF ;
- historique et sauvegarde cloud ;
- exports supplémentaires ;
- outils avancés.

### Business (hypothèse à tester)
Prix indicatif : **9,90 €/mois**.

Fonctionnalités possibles :
- identité visuelle et logo ;
- modèles d'entreprise ;
- plusieurs utilisateurs ;
- gestion de documents ;
- fonctions d'équipe.

Ne pas développer ces fonctions avant validation de la demande, du coût et du paiement.

### Services Dana Digit
DanaTools peut orienter les utilisateurs intéressés vers les services de Dana Digit :
- création de sites web ;
- applications web et SaaS ;
- CRM et gestion ;
- automatisation ;
- maintenance et conseil.

La promotion doit être transparente et ne pas détourner l'utilisateur de son outil.

## 2. Sécurité et confidentialité

- Valider toutes les entrées utilisateur.
- Éviter les injections XSS : ne jamais rendre du HTML utilisateur non sécurisé.
- Limiter les fichiers et tailles d'upload si de futurs outils en acceptent.
- Protéger les routes backend si elles existent.
- Limiter les requêtes et prévenir les abus sur les API.
- Ne pas stocker de données sans nécessité.
- Informer clairement l'utilisateur sur le traitement de ses données.
- Ne pas journaliser les documents, mots de passe ou contenus JSON.
- Utiliser HTTPS en production.
- Mettre à jour les dépendances avec contrôle.
- Ajouter une politique de confidentialité cohérente avec les services réellement utilisés.

## 3. Tests et qualité

### Tests unitaires
- fonctions de calcul ;
- validation ;
- formatage ;
- génération des données.

### Tests composants
- formulaire ;
- erreurs ;
- résultat ;
- copier/télécharger.

### Tests E2E
- navigation vers un outil ;
- saisie et résultat ;
- téléchargement ;
- responsive principal.

### Contrôles CI
- lint ;
- typecheck ;
- tests ;
- build.

## 4. Roadmap indicative

### Phase 0 — Audit et cadrage
- inspecter le dépôt ;
- vérifier versions et scripts ;
- confirmer architecture ;
 - établir plan d'action.

### Phase 1 — Fondations
- initialiser ou nettoyer le projet ;
- layout ;
- design system ;
- navigation ;
- registre d'outils ;
- recherche et catalogue.

### Phase 2 — Outils MVP
- facture PDF ;
- devis PDF ;
- TVA ;
- marge ;
- devise ;
- QR code ;
- JSON ;
- mot de passe.

### Phase 3 — Qualité et SEO
- responsive ;
- accessibilité ;
- metadata ;
- sitemap ;
- tests ;
- performance ;
- pages légales.

### Phase 4 — Lancement
- déploiement ;
- analytics ;
- feedback utilisateurs ;
- suivi des KPI.

### Phase 5 — Évolution
- outils supplémentaires ;
- Premium ;
- Business ;
- backend et comptes seulement si nécessaire.

L'estimation initiale d'environ 20 jours est une hypothèse de planification, pas un engagement. Elle doit être recalculée après audit et découpage en tâches.

## 5. Critères de validation MVP

- Les 8 outils prioritaires sont fonctionnels.
- Les calculs sont testés et corrects.
- Les erreurs sont compréhensibles.
- Le site est utilisable sur mobile et desktop.
- Le catalogue et la recherche fonctionnent.
- Les pages essentielles sont indexables.
- Les téléchargements fonctionnent.
- Aucune donnée sensible n'est envoyée inutilement.
- Le README permet d'installer et lancer le projet.
- Les tests et le build passent.

## 6. Décisions à confirmer avant production

- Nom définitif et domaine.
- Langue de lancement.
- Fournisseur de taux de change.
- Fournisseur publicitaire et analytics.
- Prix et périmètre Premium.
- Paiement adapté aux marchés ciblés.
- Politique de confidentialité et conformité.
