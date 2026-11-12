import type { ToolContent } from "@/lib/tools/content";

export const vatContent: ToolContent = {
  intro:
    "Le calculateur de TVA convertit un montant hors taxes (HT) en montant toutes taxes comprises (TTC), ou l'inverse, et affiche le montant de la TVA. Il fonctionne avec n'importe quelle devise et n'importe quel taux.",
  steps: [
    "Indiquez si le montant que vous connaissez est hors taxes (HT) ou toutes taxes comprises (TTC).",
    "Saisissez le montant, avec une virgule ou un point pour les décimales.",
    "Choisissez un taux courant ou saisissez le vôtre : le détail HT, TVA et TTC s'affiche aussitôt.",
  ],
  example: {
    title: "100 000 Ar HT avec une TVA à 20 %",
    body: "TVA = 100 000 × 20 % = 20 000 Ar, soit 120 000 Ar TTC. Dans l'autre sens, 120 000 Ar TTC ÷ 1,20 = 100 000 Ar HT.",
  },
  faq: [
    {
      question: "Comment passer d'un montant TTC à un montant HT ?",
      answer:
        "Divisez le montant TTC par (1 + taux). Avec un taux de 20 % : HT = TTC ÷ 1,20. La TVA est la différence entre le TTC et le HT.",
    },
    {
      question: "Quel taux de TVA dois-je appliquer ?",
      answer:
        "Le taux normal est de 20 % à Madagascar et en France. Certains produits ou services relèvent de taux réduits ou d'exonérations : vérifiez auprès de l'administration fiscale ou de votre comptable. Ce calculateur ne remplace pas un conseil fiscal.",
    },
    {
      question: "Pourquoi le HT calculé n'est-il pas toujours un montant rond ?",
      answer:
        "Les montants sont arrondis au centime. Un HT obtenu à partir d'un TTC peut donc comporter des décimales ; la TVA est ajustée pour que HT + TVA soit exactement égal au TTC.",
    },
    {
      question: "Mes montants sont-ils envoyés quelque part ?",
      answer:
        "Non. Le calcul est effectué dans votre navigateur : aucune donnée n'est transmise ni enregistrée.",
    },
  ],
};
