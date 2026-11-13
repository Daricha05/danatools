import { base64ToBytes } from "@/features/tools/base64/base64";

/**
 * Décodage d'un jeton JWT (en-tête et contenu), sans vérification de signature :
 * vérifier une signature exige la clé secrète ou publique, qui ne doit pas être saisie ici.
 */

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
}

export type JwtResult = { ok: true; value: DecodedJwt } | { ok: false; error: string };

function decodeSegment(segment: string, label: string): Record<string, unknown> | string {
  const bytes = base64ToBytes(segment);
  if (!bytes) return `L'${label} n'est pas encodé en base64url valide.`;
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return `L'${label} ne contient pas de texte UTF-8.`;
  }
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return `L'${label} doit être un objet JSON.`;
    }
    return value as Record<string, unknown>;
  } catch {
    return `L'${label} ne contient pas de JSON valide.`;
  }
}

export function decodeJwt(input: string): JwtResult {
  const token = input.trim().replace(/^Bearer\s+/i, "");
  if (token === "") return { ok: false, error: "Collez un jeton JWT." };
  const parts = token.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `Un JWT comporte trois parties séparées par des points (en-tête.contenu.signature) ; celui-ci en a ${parts.length}.`,
    };
  }
  const header = decodeSegment(parts[0]!, "en-tête");
  if (typeof header === "string") return { ok: false, error: header };
  const payload = decodeSegment(parts[1]!, "contenu (payload)");
  if (typeof payload === "string") return { ok: false, error: payload };
  return { ok: true, value: { header, payload, signature: parts[2]! } };
}

/** Libellés des champs (« claims ») standard de la RFC 7519 et des en-têtes courants. */
export const CLAIM_LABELS: Record<string, string> = {
  iss: "Émetteur",
  sub: "Sujet (utilisateur)",
  aud: "Audience (destinataire)",
  exp: "Expire le",
  nbf: "Valide à partir du",
  iat: "Émis le",
  jti: "Identifiant du jeton",
  alg: "Algorithme de signature",
  typ: "Type",
  kid: "Identifiant de clé",
};

export const TIME_CLAIMS = ["exp", "nbf", "iat"] as const;

export type JwtStatus = "valid" | "expired" | "not-yet-valid" | "no-expiry";

/** Statut temporel du jeton à l'instant `now` (millisecondes). Les dates JWT sont en secondes. */
export function jwtStatus(payload: Record<string, unknown>, now: number): JwtStatus {
  const seconds = now / 1000;
  if (typeof payload.nbf === "number" && seconds < payload.nbf) return "not-yet-valid";
  if (typeof payload.exp !== "number") return "no-expiry";
  return seconds >= payload.exp ? "expired" : "valid";
}

/** Le jeton n'est pas signé (`alg: none`) : il peut avoir été fabriqué par n'importe qui. */
export function isUnsigned(header: Record<string, unknown>): boolean {
  return typeof header.alg === "string" && header.alg.toLowerCase() === "none";
}
