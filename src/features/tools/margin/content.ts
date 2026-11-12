import type { ToolContent } from "@/lib/tools/content";

export const marginContent: ToolContent = {
  intro:
    "Le calculateur de marge donne votre marge, votre taux de marge et votre taux de marque à partir d'un coût d'achat et d'un prix de vente hors taxes. Ajoutez une quantité pour obtenir aussi le chiffre d'affaires et la marge totale.",
  steps: [
    "Saisissez le prix d'achat ou le coût de revient d'une unité, hors taxes.",
    "Ajoutez si besoin les frais par unité (transport, emballage, commission).",
    "Saisissez le prix de vente unitaire hors taxes, et la quantité si vous voulez les totaux.",
  ],
  example: {
    title: "Achat à 80 000 Ar, vente à 100 000 Ar",
    body: "Marge = 100 000 − 80 000 = 20 000 Ar. Taux de marge = 20 000 ÷ 80 000 = 25 %. Taux de marque = 20 000 ÷ 100 000 = 20 %.",
  },
  faq: [
    {
      question: "Quelle différence entre taux de marge et taux de marque ?",
      answer:
        "Le taux de marge rapporte la marge au coût d'achat ; le taux de marque la rapporte au prix de vente. Pour une même vente, le taux de marque est toujours plus faible que le taux de marge quand la marge est positive. Précisez toujours lequel vous utilisez.",
    },
    {
      question: "Comment fixer un prix de vente à partir d'un taux de marge ?",
      answer:
        "Prix de vente = coût × (1 + taux de marge). Pour une marge de 25 % sur un coût de 80 000 Ar : 80 000 × 1,25 = 100 000 Ar.",
    },
    {
      question: "Faut-il saisir des montants HT ou TTC ?",
      answer:
        "Hors taxes. La TVA collectée est reversée à l'État et n'est pas une recette de l'entreprise : une marge calculée sur des prix TTC serait surestimée.",
    },
    {
      question: "Pourquoi un taux s'affiche-t-il « Non calculable » ?",
      answer:
        "Le taux de marge est impossible à calculer quand le coût est nul, et le taux de marque quand le prix de vente est nul : il faudrait diviser par zéro.",
    },
  ],
};
