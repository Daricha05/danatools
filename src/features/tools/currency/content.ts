import type { ToolContent } from "@/lib/tools/content";

export const currencyContent: ToolContent = {
  intro:
    "Le convertisseur de devises convertit un montant entre l'ariary malgache, l'euro, le dollar américain, la livre sterling, le dollar canadien, le franc suisse et le franc CFA. Il affiche le taux utilisé et sa date de mise à jour.",
  steps: [
    "Saisissez le montant à convertir.",
    "Choisissez la devise de départ et la devise d'arrivée ; le bouton central les inverse.",
    "Lisez le résultat, le taux appliqué dans les deux sens et la date des taux.",
    "Pour reproduire le taux de votre banque, cochez « Utiliser mon propre taux ».",
  ],
  example: {
    title: "Convertir 100 euros en ariary",
    body: "Si 1 EUR vaut 5 075 MGA, 100 EUR valent 507 500 MGA. Le taux réel affiché dans l'outil dépend du jour de consultation.",
  },
  faq: [
    {
      question: "D'où viennent les taux de change ?",
      answer:
        "Ce sont des taux de marché indicatifs fournis par ExchangeRate-API, mis à jour une fois par jour. La date de mise à jour est toujours affichée sous le résultat.",
    },
    {
      question: "Pourquoi ma banque n'applique-t-elle pas le même taux ?",
      answer:
        "Banques, bureaux de change et services de paiement ajoutent leur propre marge et des frais. Pour connaître le montant exact d'une opération, utilisez le taux qu'ils vous communiquent avec l'option « Utiliser mon propre taux ».",
    },
    {
      question: "Que se passe-t-il si les taux ne sont pas disponibles ?",
      answer:
        "L'outil ne remplace jamais un taux manquant par une valeur inventée. Il vous propose de saisir votre propre taux, et signale les taux de plus de 48 heures comme possiblement périmés.",
    },
    {
      question: "Pourquoi l'ariary et le franc CFA s'affichent-ils sans décimales ?",
      answer:
        "Ces monnaies s'utilisent sans subdivision dans la pratique : les montants sont arrondis à l'unité, comme sur les prix et les factures.",
    },
  ],
};
