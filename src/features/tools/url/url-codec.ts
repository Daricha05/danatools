/** Encodage, décodage et analyse d'URL, entièrement locaux. */

export type UrlEncodeMode = "component" | "full";

export type CodecResult = { ok: true; value: string } | { ok: false; error: string };

/**
 * - `component` (encodeURIComponent) : pour une valeur de paramètre ; encode aussi / ? & = #.
 * - `full` (encodeURI) : pour une URL complète ; conserve la structure de l'adresse.
 */
export function encodeUrl(text: string, mode: UrlEncodeMode): string {
  return mode === "component" ? encodeURIComponent(text) : encodeURI(text);
}

/** Position du premier « % » qui n'est pas suivi de deux chiffres hexadécimaux, ou -1. */
export function findInvalidPercent(text: string): number {
  const match = /%(?![0-9a-fA-F]{2})/.exec(text);
  return match ? match.index : -1;
}

/** Décode une URL ; `plusAsSpace` traite « + » comme un espace (formulaires HTML). */
export function decodeUrl(text: string, plusAsSpace = false): CodecResult {
  const source = plusAsSpace ? text.replace(/\+/g, " ") : text;
  const invalid = findInvalidPercent(source);
  if (invalid !== -1) {
    return {
      ok: false,
      error: `Séquence « ${source.slice(invalid, invalid + 3)} » invalide au caractère ${invalid + 1} : un « % » doit être suivi de deux chiffres hexadécimaux.`,
    };
  }
  try {
    return { ok: true, value: decodeURIComponent(source) };
  } catch {
    return {
      ok: false,
      error: "Les séquences « %XX » ne forment pas un texte UTF-8 valide.",
    };
  }
}

export interface UrlParts {
  protocol: string;
  host: string;
  port: string;
  pathname: string;
  hash: string;
  params: { key: string; value: string }[];
}

/** Découpe une URL absolue en ses éléments, paramètres décodés ; `null` si ce n'est pas une URL. */
export function parseUrl(text: string): UrlParts | null {
  const trimmed = text.trim();
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    return {
      protocol: url.protocol.replace(/:$/, ""),
      host: url.hostname,
      port: url.port,
      pathname: decodeSafely(url.pathname),
      hash: decodeSafely(url.hash.replace(/^#/, "")),
      params: [...url.searchParams.entries()].map(([key, value]) => ({ key, value })),
    };
  } catch {
    return null;
  }
}

function decodeSafely(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
