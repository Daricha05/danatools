import type { ToolContent } from "@/lib/tools/content";

export const jsonContent: ToolContent = {
  intro:
    "Le formateur JSON valide votre texte à chaque saisie et signale la première erreur avec sa ligne et sa colonne. Il l'indente ensuite pour le rendre lisible, ou le minifie pour réduire sa taille.",
  steps: [
    "Collez ou tapez votre JSON dans la zone de gauche.",
    "En cas d'erreur, lisez le message puis utilisez « Aller à l'erreur » pour placer le curseur au bon endroit.",
    "Choisissez Formater (2 espaces, 4 espaces ou tabulation) ou Minifier.",
    "Copiez le résultat ou téléchargez-le en fichier .json.",
  ],
  example: {
    title: "Une virgule de trop",
    body: 'Le texte {"nom": "DanaTools", "gratuit": true,} est refusé avec le message « Virgule en trop avant « } » ». Supprimez la dernière virgule et le JSON devient valide.',
  },
  faq: [
    {
      question: "Mon JSON est-il envoyé sur un serveur ?",
      answer:
        "Non. La validation et le formatage sont effectués dans votre navigateur. Vous pouvez y coller des données confidentielles : elles ne sont ni transmises ni enregistrées.",
    },
    {
      question: "Pourquoi les commentaires et les virgules finales sont-ils refusés ?",
      answer:
        "La norme JSON ne les autorise pas. Certains outils les tolèrent (JSON5, fichiers de configuration), mais un JSON standard doit en être exempt pour être lu partout.",
    },
    {
      question: "Pourquoi un très grand nombre change-t-il après formatage ?",
      answer:
        "Les nombres sont lus en double précision, comme en JavaScript : au-delà de 9 007 199 254 740 991, un entier peut être arrondi. Si la valeur exacte compte (identifiants, montants en centimes très élevés), stockez-la sous forme de chaîne.",
    },
    {
      question: "Que deviennent les clés en double ?",
      answer:
        "Seule la dernière valeur est conservée, comme dans la plupart des outils JSON. Le JSON reste valide, mais la valeur précédente disparaît du résultat.",
    },
  ],
};
