# 04 — Spécifications des outils MVP

Les fonctions métier doivent être séparées de l'interface afin d'être testables. Les calculs doivent être documentés, validés et couverts par des tests.

## 1. Générateur de factures PDF

### Objectif
Permettre à un indépendant ou une PME de créer et télécharger une facture professionnelle.

### Champs
- Nom/raison sociale du vendeur
- Adresse et coordonnées (optionnelles)
- Identifiant fiscal/statistique si applicable (optionnel)
- Client et coordonnées
- Numéro de facture
- Date d'émission
- Date d'échéance (optionnelle)
- Devise (MGA, EUR, USD au minimum)
- Lignes : description, quantité, prix unitaire, remise éventuelle, taux de taxe éventuel
- Notes et conditions de paiement

### Calculs
- Total ligne = quantité × prix unitaire − remise
- Sous-total = somme des lignes
- Taxe = calcul selon taux configuré
- Total = sous-total + taxes

Les règles fiscales ne doivent pas être présentées comme un conseil fiscal. L'utilisateur peut choisir/adapter les taux ; toute valeur par défaut doit être clairement indiquée et vérifiée selon le pays.

### Actions
- Ajouter/supprimer une ligne
- Prévisualiser
- Télécharger PDF
- Réinitialiser
- Contrôler les champs obligatoires

### Exigences
- PDF lisible, mise en page propre, pagination si nécessaire.
- Formatage des nombres et dates.
- Pas d'envoi de données sur un serveur pour la génération standard.

## 2. Générateur de devis PDF

Même structure que la facture, avec :
- numéro de devis ;
- date ;
- validité ;
- description des prestations ;
- conditions ;
- total estimatif.

Le devis ne doit pas être confondu avec une facture. Ajouter une mention « devis » claire.

## 3. Calculateur de TVA

### Entrées
- montant HT ou TTC ;
- taux de TVA ;
- mode de calcul (HT vers TTC ou TTC vers HT).

### Formules
- TTC = HT × (1 + taux/100)
- HT = TTC / (1 + taux/100)
- TVA = TTC − HT

### Cas limites
- taux nul ;
- montant nul ;
- montant négatif (à refuser ou traiter explicitement) ;
- précision et arrondis monétaires.

## 4. Calculateur de marge

### Entrées
- coût d'achat ou coût de revient ;
- prix de vente ;
- éventuellement frais additionnels.

### Résultats
- marge brute = prix de vente − coût ;
- taux de marge = marge / coût × 100, si coût > 0 ;
- taux de marque = marge / prix de vente × 100, si prix de vente > 0.

Afficher clairement la différence entre taux de marge et taux de marque. Gérer division par zéro et valeurs incohérentes.

## 5. Convertisseur de devises

### Devises MVP
- MGA
- EUR
- USD

### Exigences
- Saisie du montant et choix source/destination.
- Affichage du taux et de la date de mise à jour.
- Source de taux documentée.
- Gestion des erreurs et indisponibilités.
- Ne pas inventer un taux ni afficher un taux ancien comme actuel.
- Si aucune API n'est disponible, afficher un mode manuel ou un taux de démonstration clairement marqué.

## 6. Générateur de QR code

### Entrée
- texte ou URL.

### Options
- taille ;
- niveau de correction si la bibliothèque le permet ;
- couleur, si cela ne nuit pas à la lisibilité.

### Actions
- prévisualiser ;
- télécharger en PNG ou SVG si supporté ;
- copier le contenu.

Valider la taille et éviter les options qui produisent un QR illisible.

## 7. Formateur / validateur JSON

### Fonctionnalités
- zone de saisie ;
- validation syntaxique ;
- formatage/indentation ;
- minification ;
- copie ;
- téléchargement `.json` ;
- message d'erreur avec position si disponible.

### Confidentialité
Le JSON doit être traité localement dans le navigateur. Ne pas envoyer son contenu à un backend.

## 8. Générateur de mots de passe

### Options
- longueur configurable ;
- majuscules ;
- minuscules ;
- chiffres ;
- symboles ;
- exclusion de caractères ambigus, optionnelle.

### Exigences de sécurité
- Utiliser `crypto.getRandomValues` ou une source cryptographiquement sûre.
- Ne jamais utiliser `Math.random()` pour générer un mot de passe.
- Ne pas transmettre ni enregistrer le mot de passe.
- Éviter les biais de modulo lors de la sélection des caractères.
- Afficher une indication de robustesse sans promettre une sécurité absolue.
- Copier et régénérer.

## 9. Tests minimums

- calculs TVA HT/TTC ;
- calculs marge et taux ;
- calculs des lignes facture/devis ;
- erreurs de JSON ;
- paramètres QR ;
- génération de mot de passe et options ;
- conversion et formatage des nombres.
