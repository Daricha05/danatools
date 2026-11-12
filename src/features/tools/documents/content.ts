import type { ToolContent } from "@/lib/tools/content";

export const invoiceContent: ToolContent = {
  intro:
    "Le générateur de factures crée une facture professionnelle en ariary, en euros ou dans une autre devise, avec le calcul automatique des remises, de la TVA par taux, de l'acompte et du reste à payer. Le PDF est généré dans votre navigateur.",
  steps: [
    "Renseignez vos coordonnées et vos identifiants légaux. Cochez « Mémoriser » pour les retrouver la prochaine fois.",
    "Indiquez le client, le numéro de facture, les dates et la devise.",
    "Ajoutez vos lignes : désignation, quantité, prix unitaire hors taxes, remise et taux de TVA.",
    "Vérifiez l'aperçu, puis téléchargez le PDF ou imprimez la facture.",
  ],
  example: {
    title: "Site vitrine avec acompte",
    body: "Un site à 2 500 000 Ar HT avec 10 % de remise, plus 3 mois de maintenance à 150 000 Ar : 2 700 000 Ar HT, 540 000 Ar de TVA à 20 %, soit 3 240 000 Ar TTC. Avec un acompte de 1 000 000 Ar, le reste à payer est de 2 240 000 Ar.",
  },
  faq: [
    {
      question: "Quelles mentions doivent figurer sur une facture ?",
      answer:
        "Elles dépendent du pays. On trouve généralement l'identité et les identifiants du vendeur (NIF et STAT à Madagascar, SIRET et numéro de TVA en France), ceux du client, un numéro unique, la date, le détail des prestations, les taux et montants de TVA, et les conditions de paiement. Vérifiez auprès de l'administration fiscale ou de votre comptable : DanaTools ne fournit pas de conseil fiscal.",
    },
    {
      question: "Comment numéroter mes factures ?",
      answer:
        "Utilisez une suite chronologique sans trou ni doublon, par exemple FAC-2026-001, FAC-2026-002… Le numéro se saisit librement : l'outil n'enregistre pas vos factures et ne peut donc pas le suivre à votre place.",
    },
    {
      question: "Mes factures sont-elles enregistrées par DanaTools ?",
      answer:
        "Non. La facture est créée dans votre navigateur et rien n'est envoyé à un serveur. Conservez vos PDF : ils ne sont stockés nulle part ailleurs. Seules vos coordonnées peuvent être mémorisées sur votre appareil, si vous le demandez.",
    },
    {
      question: "Puis-je facturer sans TVA ?",
      answer:
        "Oui : indiquez 0 % sur les lignes concernées. Si vous bénéficiez d'une exonération, ajoutez la mention correspondante dans les notes, selon les règles de votre pays.",
    },
  ],
};

export const quoteContent: ToolContent = {
  intro:
    "Le générateur de devis prépare une proposition commerciale claire, avec sa durée de validité, ses conditions et une zone « Bon pour accord » à faire signer. Une fois le devis accepté, transformez-le en facture sans rien ressaisir.",
  steps: [
    "Renseignez vos coordonnées, celles du client, le numéro du devis et sa date de validité.",
    "Détaillez les prestations ou produits proposés, avec remises et TVA.",
    "Précisez vos conditions : acompte, délais, modalités de paiement.",
    "Téléchargez le PDF. Quand le client accepte, cliquez sur « Convertir en facture ».",
  ],
  example: {
    title: "Devis valable 30 jours",
    body: "Un devis daté du 12 novembre est valable jusqu'au 12 décembre. Le client le renvoie signé avec la mention « Bon pour accord » : vous le convertissez en facture, qui reprend les mêmes lignes et le même client.",
  },
  faq: [
    {
      question: "Quelle différence entre un devis et une facture ?",
      answer:
        "Le devis est une proposition, avant la vente : il précise le prix et les conditions et engage les deux parties une fois signé. La facture constate la vente ou la prestation réalisée et demande le paiement. Le PDF porte clairement la mention « DEVIS ».",
    },
    {
      question: "Comment convertir un devis en facture ?",
      answer:
        "Cliquez sur « Convertir en facture » : le générateur de factures s'ouvre avec le client, les lignes et les conditions déjà remplis. Il vous reste à vérifier le numéro de facture et les dates.",
    },
    {
      question: "Combien de temps un devis est-il valable ?",
      answer:
        "C'est vous qui fixez la durée de validité, souvent un à trois mois. Indiquez-la dans le champ « Valable jusqu'au » pour qu'elle figure sur le document.",
    },
    {
      question: "Le devis est-il enregistré quelque part ?",
      answer:
        "Non. Il est créé dans votre navigateur et rien n'est envoyé à un serveur. Lors de la conversion en facture, il est transmis temporairement d'une page à l'autre, dans votre navigateur uniquement.",
    },
  ],
};
