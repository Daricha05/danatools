/**
 * Génération de mots de passe dans le navigateur. Le mot de passe n'est ni transmis,
 * ni enregistré, ni journalisé.
 *
 * Sécurité :
 * - aléa cryptographique (`crypto.getRandomValues`), jamais `Math.random()` ;
 * - tirage par rejet pour éviter le biais de modulo ;
 * - au moins un caractère de chaque type choisi, puis mélange de Fisher-Yates (aléa sûr aussi).
 */

export const CHARACTER_SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!#$%&()*+,-./:;<=>?@[]^_{|}~",
} as const;

export type CharacterSet = keyof typeof CHARACTER_SETS;

/** Caractères faciles à confondre à l'écran ou à l'oral. */
export const AMBIGUOUS_CHARACTERS = "Il1|O0o";

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 128;

export interface PasswordOptions {
  length: number;
  sets: Record<CharacterSet, boolean>;
  excludeAmbiguous: boolean;
}

/** Source d'aléa : remplit le tableau. Injectable pour les tests. */
export type RandomSource = (buffer: Uint32Array) => void;

const cryptoSource: RandomSource = (buffer) => {
  crypto.getRandomValues(buffer);
};

/** Entier uniforme dans [0, max[ sans biais de modulo (tirage par rejet). */
export function secureRandomInt(max: number, random: RandomSource = cryptoSource): number {
  if (!Number.isInteger(max) || max <= 0 || max > 2 ** 32) {
    throw new RangeError("La borne doit être un entier entre 1 et 2^32.");
  }
  const range = 2 ** 32;
  const limit = range - (range % max); // valeurs au-delà rejetées pour garder l'uniformité
  const buffer = new Uint32Array(1);
  while (true) {
    random(buffer);
    const value = buffer[0]!;
    if (value < limit) return value % max;
  }
}

/** Jeux de caractères actifs, après exclusion éventuelle des caractères ambigus. */
export function activePools(options: PasswordOptions): string[] {
  return (Object.keys(CHARACTER_SETS) as CharacterSet[])
    .filter((set) => options.sets[set])
    .map((set) =>
      options.excludeAmbiguous
        ? [...CHARACTER_SETS[set]].filter((c) => !AMBIGUOUS_CHARACTERS.includes(c)).join("")
        : CHARACTER_SETS[set],
    )
    .filter((pool) => pool.length > 0);
}

/** Message d'erreur si les options ne permettent pas de générer un mot de passe, sinon `null`. */
export function validatePasswordOptions(options: PasswordOptions): string | null {
  if (
    !Number.isInteger(options.length) ||
    options.length < MIN_LENGTH ||
    options.length > MAX_LENGTH
  ) {
    return `La longueur doit être un nombre entier entre ${MIN_LENGTH} et ${MAX_LENGTH}.`;
  }
  const pools = activePools(options);
  if (pools.length === 0) return "Cochez au moins un type de caractères.";
  if (options.length < pools.length) {
    return `La longueur doit être d'au moins ${pools.length} pour inclure chaque type coché.`;
  }
  return null;
}

export function generatePassword(
  options: PasswordOptions,
  random: RandomSource = cryptoSource,
): string {
  const problem = validatePasswordOptions(options);
  if (problem) throw new Error(problem);

  const pools = activePools(options);
  const alphabet = pools.join("");
  const pick = (pool: string) => pool[secureRandomInt(pool.length, random)]!;

  // Un caractère garanti par type choisi, le reste tiré dans l'alphabet complet.
  const characters = pools.map(pick);
  while (characters.length < options.length) characters.push(pick(alphabet));

  // Mélange de Fisher-Yates, pour que les caractères garantis ne soient pas en tête.
  for (let index = characters.length - 1; index > 0; index--) {
    const swap = secureRandomInt(index + 1, random);
    [characters[index], characters[swap]] = [characters[swap]!, characters[index]!];
  }
  return characters.join("");
}

/** Entropie théorique en bits : longueur × log2(taille de l'alphabet). */
export function estimateEntropy(options: PasswordOptions): number {
  const alphabetSize = activePools(options).join("").length;
  return alphabetSize > 1 ? options.length * Math.log2(alphabetSize) : 0;
}

export type Strength = "faible" | "moyen" | "fort" | "très fort";

/** Seuils indicatifs ; aucune estimation ne garantit une sécurité absolue. */
export function strengthFromEntropy(bits: number): Strength {
  if (bits < 50) return "faible";
  if (bits < 70) return "moyen";
  if (bits < 100) return "fort";
  return "très fort";
}
