import type { ToolContent } from "@/lib/tools/content";

export const jwtContent: ToolContent = {
  intro:
    "Le décodeur JWT affiche l'en-tête et le contenu d'un JSON Web Token, explique ses champs standard et indique s'il est expiré. Il ne vérifie pas la signature : il sert à comprendre un jeton, pas à lui faire confiance.",
  steps: [
    "Collez le jeton, avec ou sans le préfixe « Bearer ».",
    "Lisez son statut : valide, expiré, pas encore valide ou sans expiration.",
    "Consultez les champs standard (émetteur, sujet, dates) et le contenu JSON complet.",
  ],
  example: {
    title: "Comprendre une erreur 401",
    body: "Une API répond 401 Unauthorized ? Collez le jeton envoyé : si son champ exp est dépassé, il est simplement expiré et doit être renouvelé.",
  },
  faq: [
    {
      question: "Le décodeur vérifie-t-il la signature ?",
      answer:
        "Non. Vérifier une signature exige la clé secrète (HS256) ou la clé publique (RS256, ES256) de l'émetteur. Ne faites jamais confiance au contenu d'un jeton côté serveur sans cette vérification.",
    },
    {
      question: "Le contenu d'un JWT est-il chiffré ?",
      answer:
        "Non, il est seulement encodé en base64url : n'importe qui peut le lire. Ne placez jamais de mot de passe ou de donnée sensible dans un JWT.",
    },
    {
      question: "Mon jeton est-il envoyé quelque part ?",
      answer:
        "Non. Il est décodé dans votre navigateur. Évitez malgré tout de partager un jeton de production encore valide : il donne accès au compte concerné.",
    },
  ],
};

export const timestampContent: ToolContent = {
  intro:
    "Le convertisseur de timestamp Unix transforme un horodatage (nombre de secondes ou de millisecondes depuis le 1er janvier 1970 UTC) en date lisible, dans plusieurs fuseaux dont celui de Madagascar, et inversement.",
  steps: [
    "Collez un horodatage : l'outil détecte s'il est en secondes (10 chiffres) ou en millisecondes (13 chiffres).",
    "Lisez la date en UTC, à Madagascar, dans votre fuseau et au format ISO 8601.",
    "Pour l'opération inverse, choisissez une date, une heure et un fuseau : l'horodatage s'affiche.",
  ],
  example: {
    title: "Lire une date dans des journaux",
    body: "Un journal serveur contient 1763021400 : c'est le 13 novembre 2025 à 08:10 UTC, soit 11:10 à Antananarivo, car Madagascar est à UTC+3 toute l'année.",
  },
  faq: [
    {
      question: "Secondes ou millisecondes ?",
      answer:
        "Les systèmes Unix et la plupart des API utilisent les secondes (10 chiffres aujourd'hui). JavaScript (Date.now()) et Java utilisent les millisecondes (13 chiffres). L'outil devine l'unité, mais vous pouvez l'imposer.",
    },
    {
      question: "Un horodatage dépend-il du fuseau horaire ?",
      answer:
        "Non : il désigne le même instant partout dans le monde. Seul son affichage en date et heure dépend du fuseau.",
    },
    {
      question: "Qu'est-ce que le problème de l'an 2038 ?",
      answer:
        "Les systèmes qui stockent l'horodatage en secondes sur un entier signé de 32 bits déborderont le 19 janvier 2038. Les systèmes modernes utilisent 64 bits et ne sont pas concernés.",
    },
  ],
};

export const chmodContent: ToolContent = {
  intro:
    "Le calculateur chmod convertit les permissions d'un fichier Linux ou Unix entre la notation octale (755) et la notation symbolique (rwxr-xr-x), et fournit la commande chmod prête à copier.",
  steps: [
    "Cochez les droits de lecture, d'écriture et d'exécution pour le propriétaire, le groupe et les autres.",
    "Ou saisissez directement une notation octale (644) ou symbolique (rw-r--r--).",
    "Copiez la commande chmod correspondante.",
  ],
  example: {
    title: "Rendre un script exécutable",
    body: "Un script doit être modifiable par vous seul et exécutable par tous : cochez lecture, écriture et exécution pour le propriétaire, lecture et exécution pour les autres. Le résultat est 755, soit chmod 755 script.sh.",
  },
  faq: [
    {
      question: "Comment se calcule la notation octale ?",
      answer:
        "Chaque chiffre additionne lecture (4), écriture (2) et exécution (1), pour le propriétaire, le groupe puis les autres. Ainsi 7 = 4 + 2 + 1 (rwx) et 5 = 4 + 1 (r-x).",
    },
    {
      question: "Pourquoi éviter 777 ?",
      answer:
        "Avec 777, n'importe quel utilisateur du système peut modifier ou remplacer le fichier. Préférez 755 pour les dossiers et scripts, et 644 pour les fichiers ordinaires.",
    },
    {
      question: "À quoi servent setuid, setgid et sticky ?",
      answer:
        "Ce sont des bits spéciaux, ajoutés en quatrième chiffre en tête : setuid (4) et setgid (2) exécutent un programme avec les droits de son propriétaire ou de son groupe ; le sticky bit (1) empêche, dans un dossier partagé comme /tmp, de supprimer les fichiers des autres.",
    },
  ],
};

export const cidrContent: ToolContent = {
  intro:
    "Le calculateur CIDR détaille un sous-réseau IPv4 : adresse réseau, masque, broadcast, première et dernière adresse utilisable, nombre d'hôtes et type d'adresse (privée, publique…).",
  steps: [
    "Saisissez une adresse avec son préfixe, comme 192.168.1.10/24, ou avec un masque, comme 192.168.1.10 255.255.255.0.",
    "Lisez le détail du sous-réseau et la représentation binaire.",
    "Copiez le résumé pour votre documentation ou votre configuration.",
  ],
  example: {
    title: "Découper un réseau d'entreprise",
    body: "172.16.5.130/26 appartient au sous-réseau 172.16.5.128/26 : 62 adresses utilisables, de 172.16.5.129 à 172.16.5.190, avec 172.16.5.191 comme broadcast.",
  },
  faq: [
    {
      question: "Que signifie le /24 ?",
      answer:
        "C'est le nombre de bits réservés au réseau sur les 32 bits de l'adresse. Un /24 laisse 8 bits pour les machines, soit 256 adresses, dont 254 utilisables une fois retirées l'adresse réseau et le broadcast.",
    },
    {
      question: "Pourquoi un /31 a-t-il deux adresses utilisables ?",
      answer:
        "La RFC 3021 autorise les /31 pour les liaisons point à point entre deux routeurs : il n'y a ni adresse réseau ni broadcast, les deux adresses sont attribuées.",
    },
    {
      question: "Quelles sont les plages d'adresses privées ?",
      answer:
        "10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16. Elles sont réservées aux réseaux internes et ne sont pas routées sur Internet.",
    },
  ],
};

export const httpStatusContent: ToolContent = {
  intro:
    "Cette référence explique en français les codes de statut HTTP renvoyés par les serveurs et les API : succès, redirections, erreurs du client et erreurs du serveur.",
  steps: [
    "Tapez un code (404), une classe (5xx) ou un mot (redirection, cache…).",
    "Lisez la signification du code et les cas où il est renvoyé.",
  ],
  example: {
    title: "401 ou 403 ?",
    body: "401 Unauthorized signifie que l'utilisateur n'est pas authentifié (jeton manquant ou expiré). 403 Forbidden signifie qu'il est authentifié mais n'a pas le droit d'accéder à la ressource.",
  },
  faq: [
    {
      question: "Quelle différence entre 301 et 302 ?",
      answer:
        "301 indique un déménagement définitif : les moteurs de recherche transfèrent le référencement vers la nouvelle adresse. 302 est temporaire : l'ancienne adresse reste la référence.",
    },
    {
      question: "Que faire face à une erreur 500 ?",
      answer:
        "Le problème vient du serveur, pas de la requête. Consultez les journaux du serveur : le code 500 ne donne volontairement aucun détail au client.",
    },
    {
      question: "Quand renvoyer 422 plutôt que 400 ?",
      answer:
        "400 signale une requête mal formée (JSON illisible, paramètre manquant). 422 signale une requête bien formée dont les données ne passent pas la validation métier.",
    },
  ],
};

export const colorContent: ToolContent = {
  intro:
    "Le convertisseur de couleurs traduit une couleur entre les formats CSS HEX, RGB, HSL et OKLCH, et indique son contraste sur fond blanc et sur fond noir selon les seuils d'accessibilité WCAG.",
  steps: [
    "Saisissez une couleur (#6d4aff, rgb(109 74 255), hsl(252 100% 65%)) ou choisissez-la dans le sélecteur.",
    "Copiez le format dont vous avez besoin.",
    "Vérifiez le contraste avant d'utiliser la couleur pour du texte.",
  ],
  example: {
    title: "Le violet de DanaTools",
    body: "#6d4aff s'écrit rgb(109 74 255) ou hsl(251.6 100% 64.5%). Son contraste sur fond blanc est de 5,15:1 : il convient pour du texte de taille normale (seuil AA de 4,5:1).",
  },
  faq: [
    {
      question: "Qu'est-ce que le format OKLCH ?",
      answer:
        "OKLCH décrit une couleur par sa clarté, sa saturation (chroma) et sa teinte, dans un espace conçu pour correspondre à la perception humaine. Il est utilisé par Tailwind CSS 4 et pris en charge par tous les navigateurs récents.",
    },
    {
      question: "Que signifient AA et AAA ?",
      answer:
        "Ce sont les niveaux des règles d'accessibilité WCAG. Le texte normal demande un contraste d'au moins 4,5:1 (AA) ou 7:1 (AAA), le grand texte (24 px, ou 18,7 px en gras) au moins 3:1.",
    },
    {
      question: "Comment écrire une couleur transparente ?",
      answer:
        "Ajoutez une opacité : #6d4aff80 en hexadécimal (80 = 50 %), ou rgb(109 74 255 / 0.5). Le convertisseur conserve l'opacité dans tous les formats.",
    },
  ],
};
