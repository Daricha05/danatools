/**
 * Encodage et décodage Base64 de texte UTF-8 (accents compris), entièrement local.
 * `btoa`/`atob` ne gèrent que le Latin-1 : on passe par les octets UTF-8.
 */

export type Base64Result = { ok: true; value: string } | { ok: false; error: string };

/** Octets → Base64, par blocs pour ne pas dépasser la taille maximale des arguments. */
export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const base64 = btoa(binary);
  return urlSafe ? base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : base64;
}

export function encodeBase64(text: string, urlSafe = false): string {
  return bytesToBase64(new TextEncoder().encode(text), urlSafe);
}

/**
 * Base64 → octets. Tolère les espaces et retours à la ligne, la variante URL (- et _)
 * et l'absence de « = » final. Renvoie `null` si l'entrée n'est pas du Base64.
 */
export function base64ToBytes(input: string): Uint8Array | null {
  const compact = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) return null;
  const unpadded = compact.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return null;
  const padded = unpadded + "=".repeat((4 - (unpadded.length % 4)) % 4);
  try {
    return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

export function decodeBase64(input: string): Base64Result {
  const bytes = base64ToBytes(input);
  if (!bytes) {
    return {
      ok: false,
      error:
        "Ce texte n'est pas du Base64 valide : seuls les lettres, chiffres, +, /, - , _ et = final sont autorisés.",
    };
  }
  try {
    return { ok: true, value: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return {
      ok: false,
      error:
        "Le contenu décodé n'est pas du texte UTF-8 : il s'agit probablement d'un fichier binaire (image, PDF…).",
    };
  }
}
