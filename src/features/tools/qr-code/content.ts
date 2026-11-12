import type { ToolContent } from "@/lib/tools/content";

export const qrCodeContent: ToolContent = {
  intro:
    "Le générateur de QR code transforme un lien, un texte, un numéro de téléphone, une adresse e-mail ou un accès Wi-Fi en QR code, à télécharger en PNG pour un usage courant ou en SVG pour l'impression.",
  steps: [
    "Choisissez le type de contenu : lien, texte, téléphone, e-mail ou Wi-Fi.",
    "Remplissez le champ : le QR code se met à jour pendant la saisie.",
    "Ajustez si besoin les couleurs, le niveau de correction et la taille de l'image.",
    "Téléchargez le QR code, puis scannez-le avec votre téléphone pour le vérifier avant de l'imprimer.",
  ],
  example: {
    title: "Partager le Wi-Fi d'une boutique",
    body: "Saisissez le nom du réseau et son mot de passe, puis imprimez le QR code près de la caisse : vos clients se connectent en le scannant, sans recopier le mot de passe.",
  },
  faq: [
    {
      question: "Le QR code expire-t-il ?",
      answer:
        "Non. Le contenu est écrit directement dans l'image, sans passer par un service de redirection : le QR code fonctionne aussi longtemps que le lien ou l'information qu'il contient reste valable.",
    },
    {
      question: "PNG ou SVG, lequel choisir ?",
      answer:
        "Le PNG convient à un usage courant (site web, document, réseaux sociaux). Le SVG est vectoriel : il reste net à toutes les tailles, ce qui est idéal pour l'impression d'affiches ou de flyers.",
    },
    {
      question: "Puis-je changer les couleurs ?",
      answer:
        "Oui, tant que le code reste nettement plus foncé que le fond. Un contraste trop faible est refusé, et un code clair sur fond foncé est signalé, car certains lecteurs ne le lisent pas.",
    },
    {
      question: "Mes informations sont-elles envoyées sur un serveur ?",
      answer:
        "Non. Le QR code est créé dans votre navigateur, y compris pour les mots de passe Wi-Fi. Attention toutefois : toute personne qui scanne l'image peut lire son contenu.",
    },
  ],
};
