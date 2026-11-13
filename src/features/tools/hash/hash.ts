/**
 * Empreintes cryptographiques calculées par le navigateur (Web Crypto), sans dépendance.
 * MD5 n'est pas disponible nativement et n'est plus sûr : il n'est pas proposé.
 */

export const HASH_ALGORITHMS = ["SHA-256", "SHA-512", "SHA-384", "SHA-1"] as const;

export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number];

/** Taille maximale d'un fichier haché en mémoire (200 Mo). */
export const MAX_HASH_FILE_BYTES = 200 * 1024 * 1024;

export function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function digestHex(algorithm: HashAlgorithm, data: BufferSource): Promise<string> {
  return toHex(await crypto.subtle.digest(algorithm, data));
}

export async function hashAll(data: BufferSource): Promise<Record<HashAlgorithm, string>> {
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(
      async (algorithm) => [algorithm, await digestHex(algorithm, data)] as const,
    ),
  );
  return Object.fromEntries(entries) as Record<HashAlgorithm, string>;
}

export function hashText(text: string): Promise<Record<HashAlgorithm, string>> {
  return hashAll(new TextEncoder().encode(text));
}

/** Empreinte saisie par l'utilisateur, normalisée : sans espaces, en minuscules. */
export function normalizeHash(input: string): string {
  return input.replace(/\s+/g, "").toLowerCase();
}

/** Algorithme dont l'empreinte correspond à celle attendue, ou `null`. */
export function findMatchingAlgorithm(
  hashes: Record<HashAlgorithm, string>,
  expected: string,
): HashAlgorithm | null {
  const normalized = normalizeHash(expected);
  if (normalized === "") return null;
  return HASH_ALGORITHMS.find((algorithm) => hashes[algorithm] === normalized) ?? null;
}
