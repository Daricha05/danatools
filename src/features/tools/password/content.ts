import type { ToolContent } from "@/lib/tools/content";

export const passwordContent: ToolContent = {
  intro:
    "Le générateur crée des mots de passe aléatoires et robustes directement dans votre navigateur. Choisissez la longueur et les types de caractères : un nouveau mot de passe est généré à chaque changement.",
  steps: [
    "Réglez la longueur : 16 caractères ou plus pour les comptes importants.",
    "Cochez les types de caractères à inclure. Chaque type coché apparaît au moins une fois.",
    "Excluez les caractères ambigus si vous devez recopier le mot de passe à la main.",
    "Copiez le mot de passe, de préférence dans un gestionnaire de mots de passe.",
  ],
  example: {
    title: "16 caractères, tous types cochés",
    body: "Chaque caractère est tiré parmi 90 possibilités. Un mot de passe de 16 caractères représente alors environ 104 bits d'entropie, estimés « très fort ».",
  },
  faq: [
    {
      question: "Le mot de passe est-il envoyé ou enregistré ?",
      answer:
        "Non. Il est généré dans votre navigateur et n'est jamais transmis, enregistré ni journalisé. Il disparaît quand vous quittez la page.",
    },
    {
      question: "Le tirage est-il vraiment aléatoire ?",
      answer:
        "Oui. Le générateur utilise la source d'aléa cryptographique du navigateur (crypto.getRandomValues), et non Math.random. Le tirage est fait sans biais, pour que chaque caractère ait exactement la même probabilité d'être choisi.",
    },
    {
      question: "Quelle longueur choisir ?",
      answer:
        "Au moins 16 caractères pour vos comptes importants : messagerie, banque, administration. Chaque caractère supplémentaire rend le mot de passe nettement plus difficile à deviner.",
    },
    {
      question: "Que signifie l'indicateur de robustesse ?",
      answer:
        "Il estime l'entropie théorique à partir de la longueur et du nombre de caractères possibles. C'est une indication : aucun mot de passe n'est sûr s'il est réutilisé sur plusieurs sites ou divulgué.",
    },
  ],
};
