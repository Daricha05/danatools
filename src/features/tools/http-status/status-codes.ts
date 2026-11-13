import { normalizeText } from "@/lib/tools/search";

/** Codes de statut HTTP courants (RFC 9110 et compléments), expliqués en français. */

export interface HttpStatus {
  code: number;
  /** Libellé officiel (« reason phrase »), en anglais comme dans les réponses HTTP. */
  name: string;
  description: string;
}

export const STATUS_CLASSES = [
  {
    digit: 1,
    label: "1xx : Information",
    summary: "La requête est reçue, le traitement continue.",
  },
  { digit: 2, label: "2xx : Succès", summary: "La requête a été reçue, comprise et acceptée." },
  {
    digit: 3,
    label: "3xx : Redirection",
    summary: "Une action supplémentaire est nécessaire, souvent suivre une autre adresse.",
  },
  {
    digit: 4,
    label: "4xx : Erreur du client",
    summary: "La requête est incorrecte ou ne peut pas être satisfaite.",
  },
  {
    digit: 5,
    label: "5xx : Erreur du serveur",
    summary: "Le serveur n'a pas réussi à traiter une requête apparemment valide.",
  },
] as const;

export const HTTP_STATUSES: readonly HttpStatus[] = [
  {
    code: 100,
    name: "Continue",
    description: "Le serveur a reçu les en-têtes ; le client peut envoyer le corps de la requête.",
  },
  {
    code: 101,
    name: "Switching Protocols",
    description:
      "Le serveur accepte de changer de protocole, par exemple pour passer en WebSocket.",
  },
  {
    code: 103,
    name: "Early Hints",
    description:
      "Indices envoyés avant la réponse finale, pour précharger des ressources (CSS, polices…).",
  },
  { code: 200, name: "OK", description: "La requête a réussi. Le corps contient le résultat." },
  {
    code: 201,
    name: "Created",
    description:
      "Une ressource a été créée, généralement après un POST. L'en-tête Location indique son adresse.",
  },
  {
    code: 202,
    name: "Accepted",
    description:
      "La requête est acceptée mais son traitement n'est pas terminé (tâche asynchrone).",
  },
  {
    code: 204,
    name: "No Content",
    description:
      "Succès sans contenu à renvoyer, fréquent après une suppression ou une mise à jour.",
  },
  {
    code: 206,
    name: "Partial Content",
    description:
      "Seule une partie de la ressource est renvoyée, à la demande du client (en-tête Range).",
  },
  {
    code: 301,
    name: "Moved Permanently",
    description:
      "La ressource a déménagé définitivement. Les moteurs de recherche transfèrent le référencement vers la nouvelle adresse.",
  },
  {
    code: 302,
    name: "Found",
    description: "Redirection temporaire. Les navigateurs refont souvent la requête en GET.",
  },
  {
    code: 303,
    name: "See Other",
    description:
      "Le résultat se trouve à une autre adresse, à consulter en GET, typiquement après un formulaire.",
  },
  {
    code: 304,
    name: "Not Modified",
    description:
      "La copie en cache du client est toujours valide : inutile de la télécharger à nouveau.",
  },
  {
    code: 307,
    name: "Temporary Redirect",
    description: "Redirection temporaire qui conserve la méthode et le corps de la requête.",
  },
  {
    code: 308,
    name: "Permanent Redirect",
    description: "Redirection définitive qui conserve la méthode et le corps de la requête.",
  },
  {
    code: 400,
    name: "Bad Request",
    description:
      "La requête est mal formée : paramètres manquants, JSON invalide, syntaxe incorrecte…",
  },
  {
    code: 401,
    name: "Unauthorized",
    description:
      "Authentification requise ou invalide : le client doit s'identifier (jeton absent ou expiré).",
  },
  {
    code: 403,
    name: "Forbidden",
    description: "Le client est identifié mais n'a pas le droit d'accéder à cette ressource.",
  },
  {
    code: 404,
    name: "Not Found",
    description: "La ressource demandée n'existe pas à cette adresse.",
  },
  {
    code: 405,
    name: "Method Not Allowed",
    description: "La méthode HTTP (GET, POST…) n'est pas acceptée pour cette ressource.",
  },
  {
    code: 406,
    name: "Not Acceptable",
    description:
      "Le serveur ne peut pas produire de réponse dans un format accepté par le client (en-tête Accept).",
  },
  {
    code: 408,
    name: "Request Timeout",
    description: "Le client a mis trop de temps à envoyer sa requête.",
  },
  {
    code: 409,
    name: "Conflict",
    description:
      "La requête entre en conflit avec l'état actuel de la ressource (doublon, version obsolète…).",
  },
  {
    code: 410,
    name: "Gone",
    description: "La ressource a été supprimée définitivement et ne reviendra pas.",
  },
  {
    code: 411,
    name: "Length Required",
    description: "L'en-tête Content-Length est obligatoire pour cette requête.",
  },
  {
    code: 412,
    name: "Precondition Failed",
    description: "Une condition de la requête (If-Match…) n'est pas remplie.",
  },
  {
    code: 413,
    name: "Content Too Large",
    description: "Le corps de la requête dépasse la taille acceptée par le serveur.",
  },
  {
    code: 414,
    name: "URI Too Long",
    description: "L'adresse demandée est trop longue pour être traitée.",
  },
  {
    code: 415,
    name: "Unsupported Media Type",
    description: "Le format du corps envoyé (Content-Type) n'est pas pris en charge.",
  },
  {
    code: 416,
    name: "Range Not Satisfiable",
    description: "La plage demandée (en-tête Range) est hors de la ressource.",
  },
  {
    code: 422,
    name: "Unprocessable Content",
    description: "La syntaxe est correcte mais les données sont invalides (erreurs de validation).",
  },
  {
    code: 425,
    name: "Too Early",
    description: "Le serveur refuse de traiter une requête qui pourrait être rejouée.",
  },
  {
    code: 426,
    name: "Upgrade Required",
    description: "Le client doit passer à un autre protocole, indiqué dans l'en-tête Upgrade.",
  },
  {
    code: 428,
    name: "Precondition Required",
    description:
      "Le serveur exige une requête conditionnelle pour éviter les modifications concurrentes.",
  },
  {
    code: 429,
    name: "Too Many Requests",
    description:
      "Trop de requêtes en peu de temps : limite de débit atteinte. Réessayez plus tard (voir Retry-After).",
  },
  {
    code: 431,
    name: "Request Header Fields Too Large",
    description:
      "Les en-têtes de la requête sont trop volumineux (cookies trop nombreux, par exemple).",
  },
  {
    code: 451,
    name: "Unavailable For Legal Reasons",
    description: "La ressource est bloquée pour des raisons légales.",
  },
  {
    code: 500,
    name: "Internal Server Error",
    description:
      "Erreur inattendue côté serveur. Le détail se trouve dans les journaux du serveur.",
  },
  {
    code: 501,
    name: "Not Implemented",
    description: "Le serveur ne prend pas en charge la fonctionnalité demandée.",
  },
  {
    code: 502,
    name: "Bad Gateway",
    description:
      "Un serveur intermédiaire (proxy, passerelle) a reçu une réponse invalide du serveur suivant.",
  },
  {
    code: 503,
    name: "Service Unavailable",
    description: "Le serveur est temporairement indisponible : surcharge ou maintenance.",
  },
  {
    code: 504,
    name: "Gateway Timeout",
    description: "Un serveur intermédiaire n'a pas reçu de réponse à temps du serveur suivant.",
  },
  {
    code: 505,
    name: "HTTP Version Not Supported",
    description: "La version du protocole HTTP utilisée n'est pas prise en charge.",
  },
];

/** Recherche par code (« 404 », « 4xx », « 40 ») ou par mot du libellé ou de la description. */
export function searchStatuses(query: string): HttpStatus[] {
  const text = normalizeText(query);
  if (text === "") return [...HTTP_STATUSES];
  const classMatch = /^([1-5])xx$/.exec(text);
  if (classMatch) return HTTP_STATUSES.filter((s) => String(s.code).startsWith(classMatch[1]!));
  if (/^\d{1,3}$/.test(text)) return HTTP_STATUSES.filter((s) => String(s.code).startsWith(text));
  const terms = text.split(/\s+/);
  return HTTP_STATUSES.filter((status) => {
    const haystack = normalizeText(`${status.code} ${status.name} ${status.description}`);
    return terms.every((term) => haystack.includes(term));
  });
}
