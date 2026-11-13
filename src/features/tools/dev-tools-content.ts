import type { ToolContent } from "@/lib/tools/content";

export const base64Content: ToolContent = {
  intro:
    "L'encodeur Base64 convertit du texte ou un fichier en une suite de caractères ASCII, et inversement. Les accents et emoji sont gérés en UTF-8, et la variante base64url est disponible pour les URL et les jetons.",
  steps: [
    "Choisissez Encoder ou Décoder.",
    "Saisissez le texte, collez le Base64 ou choisissez un fichier à encoder.",
    "Cochez la variante URL si le résultat doit figurer dans une adresse web.",
    "Copiez le résultat ou cliquez sur « Inverser » pour repartir dans l'autre sens.",
  ],
  example: {
    title: "Encoder « Été à Antsirabe »",
    body: "Le texte devient w4l0w6kgw6AgQW50c2lyYWJl. Chaque caractère accentué occupe deux octets en UTF-8 : le résultat est donc un peu plus long qu'avec un texte sans accents.",
  },
  faq: [
    {
      question: "Le Base64 est-il un chiffrement ?",
      answer:
        "Non. Le Base64 est un simple encodage : n'importe qui peut le décoder. Ne l'utilisez jamais pour protéger un mot de passe ou une donnée confidentielle.",
    },
    {
      question: "Pourquoi le résultat est-il plus long que le texte d'origine ?",
      answer:
        "Le Base64 représente 3 octets par 4 caractères : le résultat est environ 33 % plus volumineux que les données d'origine.",
    },
    {
      question: "Quelle différence entre Base64 et base64url ?",
      answer:
        "La variante base64url remplace + et / par - et _, et supprime les « = » finaux, pour pouvoir figurer dans une URL ou un nom de fichier. Elle est utilisée notamment dans les jetons JWT. Le décodeur accepte les deux.",
    },
    {
      question: "Mes données sont-elles envoyées sur un serveur ?",
      answer:
        "Non. L'encodage et le décodage, y compris des fichiers, sont effectués dans votre navigateur.",
    },
  ],
};

export const urlContent: ToolContent = {
  intro:
    "L'encodeur d'URL remplace les espaces, accents et caractères spéciaux par des séquences « %XX » pour qu'ils puissent figurer dans une adresse web, et fait l'inverse. Il découpe aussi une URL complète pour afficher ses paramètres en clair.",
  steps: [
    "Choisissez Encoder ou Décoder.",
    "Pour encoder, indiquez s'il s'agit d'une simple valeur ou d'une URL complète.",
    "Saisissez ou collez votre texte : le résultat s'affiche à chaque frappe.",
    "Collez une URL complète pour voir le détail de ses paramètres, déjà décodés.",
  ],
  example: {
    title: "Une recherche avec accents",
    body: "La valeur « café & thé » devient caf%C3%A9%20%26%20th%C3%A9 : l'espace devient %20, le « & » %26, et chaque lettre accentuée deux séquences UTF-8.",
  },
  faq: [
    {
      question: "Valeur ou URL complète : que choisir ?",
      answer:
        "Pour une valeur placée dans un paramètre (après « ?q= » par exemple), choisissez « Une valeur » : les caractères / ? & = # sont alors encodés pour ne pas casser l'adresse. Pour une adresse entière, choisissez « Une URL complète », qui conserve sa structure.",
    },
    {
      question: "Pourquoi « + » devient-il parfois un espace ?",
      answer:
        "Les formulaires HTML encodent les espaces en « + ». Cochez « Traiter + comme un espace » pour décoder ce type de données ; sinon, « + » est conservé tel quel.",
    },
    {
      question: "Que signifie une erreur de séquence invalide ?",
      answer:
        "Chaque « % » doit être suivi de deux chiffres hexadécimaux (0-9, A-F). L'outil indique la position exacte du « % » fautif pour que vous puissiez le corriger.",
    },
  ],
};

export const uuidContent: ToolContent = {
  intro:
    "Le générateur d'UUID crée des identifiants uniques universels, en version 4 (aléatoire) ou 7 (horodatée), jusqu'à 1 000 à la fois. Il vérifie aussi la validité, la version et la date de création d'un UUID existant.",
  steps: [
    "Choisissez la version : v4 pour un identifiant aléatoire, v7 pour un identifiant triable par date.",
    "Indiquez le nombre d'UUID et le format : majuscules, avec ou sans tirets.",
    "Copiez la liste ou téléchargez-la en fichier texte.",
    "Pour vérifier un UUID, collez-le dans la zone « Analyser un UUID ».",
  ],
  example: {
    title: "Une clé de base de données",
    body: "Un UUID v7 comme 0193b8c2-7f3a-7d2e-9c41-5b6e8f0a1c2d commence par sa date de création. Insérés dans l'ordre, ces identifiants restent triés, ce qui accélère les index des bases de données.",
  },
  faq: [
    {
      question: "Un UUID peut-il apparaître deux fois ?",
      answer:
        "En pratique, non. Un UUID v4 contient 122 bits aléatoires : la probabilité d'un doublon est négligeable, même sur des milliards d'identifiants. Ils sont générés avec l'aléa cryptographique du navigateur.",
    },
    {
      question: "UUID et GUID, quelle différence ?",
      answer:
        "Aucune sur le fond : GUID est le nom employé par Microsoft pour le même format de 128 bits. Les identifiants générés ici sont utilisables comme GUID.",
    },
    {
      question: "Quand préférer la version 7 ?",
      answer:
        "Quand les identifiants servent de clé dans une base de données : leur ordre suit leur date de création, ce qui évite de fragmenter les index. Attention, ils révèlent donc l'heure de leur création.",
    },
  ],
};

export const hashContent: ToolContent = {
  intro:
    "Le générateur de hash calcule les empreintes SHA-256, SHA-512, SHA-384 et SHA-1 d'un texte ou d'un fichier. Il permet aussi de vérifier qu'un fichier téléchargé correspond à l'empreinte publiée par son éditeur.",
  steps: [
    "Choisissez Texte ou Fichier.",
    "Saisissez le texte ou sélectionnez le fichier (jusqu'à 200 Mo).",
    "Lisez les quatre empreintes et copiez celle dont vous avez besoin.",
    "Pour vérifier un téléchargement, collez l'empreinte attendue : l'outil indique si elle correspond.",
  ],
  example: {
    title: "Vérifier un fichier téléchargé",
    body: "Un éditeur publie l'empreinte SHA-256 de son installateur. Choisissez le fichier téléchargé et collez cette empreinte : si elles correspondent, le fichier est intact et n'a pas été modifié.",
  },
  faq: [
    {
      question: "Pourquoi MD5 n'est-il pas proposé ?",
      answer:
        "MD5 n'est plus considéré comme sûr et n'est pas disponible dans la cryptographie native des navigateurs. Préférez SHA-256. SHA-1 reste proposé pour vérifier d'anciennes empreintes, mais il est aussi déconseillé pour la sécurité.",
    },
    {
      question: "Peut-on retrouver le texte d'origine à partir d'une empreinte ?",
      answer:
        "Non. Une fonction de hachage est à sens unique. En revanche, un texte court ou courant peut être retrouvé par essais successifs : ne hachez pas un mot de passe avec SHA-256 seul pour le stocker.",
    },
    {
      question: "Mon fichier est-il envoyé sur un serveur ?",
      answer:
        "Non. Le fichier est lu et haché dans votre navigateur, avec les fonctions cryptographiques intégrées. Il ne quitte jamais votre appareil.",
    },
  ],
};

export const regexContent: ToolContent = {
  intro:
    "Le testeur d'expressions régulières applique votre expression (syntaxe JavaScript) à un texte, surligne les correspondances, détaille les groupes capturés et montre le résultat d'un remplacement.",
  steps: [
    "Saisissez l'expression, sans les barres obliques.",
    "Cochez les options : toutes les correspondances (g), ignorer la casse (i), multiligne (m)…",
    "Collez votre texte : les correspondances sont surlignées et détaillées à chaque saisie.",
    "Indiquez si besoin un texte de remplacement, avec $1 ou $<nom> pour réutiliser les groupes.",
  ],
  example: {
    title: "Reformater des dates",
    body: "L'expression (?<jour>\\d{2})/(?<mois>\\d{2})/(?<annee>\\d{4}), avec le remplacement $<annee>-$<mois>-$<jour>, transforme 13/11/2026 en 2026-11-13.",
  },
  faq: [
    {
      question: "Quelle syntaxe est utilisée ?",
      answer:
        "Celle de JavaScript, celle de votre navigateur. Elle est très proche de celle de la plupart des langages (PCRE), mais certaines constructions diffèrent, comme les groupes possessifs, absents en JavaScript.",
    },
    {
      question: "Pourquoi un message « Délai dépassé » ?",
      answer:
        "Certaines expressions, comme (a+)+$, peuvent mettre un temps exponentiel sur certains textes : c'est le « retour arrière catastrophique ». L'outil interrompt le test au bout d'une seconde et demie pour ne pas bloquer la page. Simplifiez l'expression, notamment les quantificateurs imbriqués.",
    },
    {
      question: "Mon texte est-il envoyé quelque part ?",
      answer:
        "Non. L'expression est exécutée dans votre navigateur, dans un processus séparé de la page.",
    },
  ],
};
