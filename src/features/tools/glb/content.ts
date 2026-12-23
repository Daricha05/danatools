import type { ToolContent } from "@/lib/tools/content";

export const glbBase64Content: ToolContent = {
  intro:
    "Le convertisseur GLB en Base64 allège vos modèles 3D .glb (géométrie compressée avec Draco, textures PNG réduites à 256 couleurs) puis les transforme en data URL Base64, prêtes à coller dans le champ metadata d'un style Mapbox.",
  steps: [
    "Déposez un ou plusieurs fichiers .glb, ou cliquez pour les choisir.",
    "Laissez « Compresser » coché pour réduire leur poids, ou décochez-le pour garder les fichiers d'origine.",
    "Vérifiez la clé de chaque modèle : c'est le nom sous lequel il apparaîtra dans le JSON.",
    "Copiez le JSON metadata ou téléchargez metadata.json, puis intégrez-le à votre style Mapbox.",
  ],
  example: {
    title: "Deux bâtiments pour une carte",
    body: 'Avec maison.glb et phare.glb, l\'outil produit { "metadata": { "maison": "data:model/gltf-binary;base64,…", "phare": "data:model/gltf-binary;base64,…" } }. Les clés « maison » et « phare » servent ensuite à référencer chaque modèle dans le style.',
  },
  faq: [
    {
      question: "Mes modèles sont-ils envoyés sur un serveur ?",
      answer:
        "Non. La lecture, la compression et la conversion en Base64 sont effectuées dans votre navigateur. Vos fichiers ne quittent pas votre appareil.",
    },
    {
      question: "La compression modifie-t-elle l'apparence du modèle ?",
      answer:
        "Très peu. Les positions, normales et coordonnées de texture sont arrondies (quantification Draco) et les textures PNG passent à 256 couleurs, uniquement si le résultat est plus léger. Comparez le fichier compressé avec l'original avant de le publier : pour un rendu très fin, décochez « Compresser ».",
    },
    {
      question: "Pourquoi mon fichier est-il refusé ?",
      answer:
        "Un vrai fichier GLB commence par les quatre caractères « glTF ». Un fichier .gltf (texte JSON), un modèle renommé en .glb ou un fichier corrompu est refusé. Exportez votre modèle au format glTF binaire (.glb) depuis votre logiciel 3D.",
    },
    {
      question: "Pourquoi le Base64 est-il plus lourd que le fichier .glb ?",
      answer:
        "Le Base64 représente 3 octets par 4 caractères : la data URL pèse environ 33 % de plus que le fichier. C'est pourquoi il vaut mieux compresser le modèle avant de le convertir.",
    },
    {
      question: "Le modèle compressé s'affiche-t-il partout ?",
      answer:
        "La compression Draco nécessite un lecteur compatible avec l'extension KHR_draco_mesh_compression, comme Mapbox GL JS, three.js ou Blender. Si votre outil ne la prend pas en charge, décochez « Compresser ».",
    },
  ],
};
