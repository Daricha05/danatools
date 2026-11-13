/** Permissions Unix : conversions entre notation octale, symbolique et commandes chmod. */

export interface Triplet {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface Permissions {
  owner: Triplet;
  group: Triplet;
  others: Triplet;
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
}

export const CLASSES = ["owner", "group", "others"] as const;
export type PermissionClass = (typeof CLASSES)[number];

const tripletFromDigit = (digit: number): Triplet => ({
  read: (digit & 4) !== 0,
  write: (digit & 2) !== 0,
  execute: (digit & 1) !== 0,
});

const digitFromTriplet = (t: Triplet) => (t.read ? 4 : 0) + (t.write ? 2 : 0) + (t.execute ? 1 : 0);

/** « 755 » ou « 4755 » → permissions ; `null` si ce n'est pas une notation octale valide. */
export function fromOctal(value: string): Permissions | null {
  const text = value.trim().replace(/^0o/i, "");
  if (!/^[0-7]{3,4}$/.test(text)) return null;
  const digits = text.padStart(4, "0").split("").map(Number) as [number, number, number, number];
  return {
    setuid: (digits[0] & 4) !== 0,
    setgid: (digits[0] & 2) !== 0,
    sticky: (digits[0] & 1) !== 0,
    owner: tripletFromDigit(digits[1]),
    group: tripletFromDigit(digits[2]),
    others: tripletFromDigit(digits[3]),
  };
}

/** Notation octale : 3 chiffres, ou 4 si un bit spécial (setuid, setgid, sticky) est actif. */
export function toOctal(p: Permissions): string {
  const special = (p.setuid ? 4 : 0) + (p.setgid ? 2 : 0) + (p.sticky ? 1 : 0);
  const base = CLASSES.map((c) => digitFromTriplet(p[c])).join("");
  return special ? `${special}${base}` : base;
}

/** Notation de `ls -l` : « rwxr-xr-x », avec s/S et t/T pour les bits spéciaux. */
export function toSymbolic(p: Permissions): string {
  const specialBits = { owner: p.setuid, group: p.setgid, others: p.sticky };
  return CLASSES.map((c) => {
    const t = p[c];
    const special = specialBits[c];
    const specialChar = c === "others" ? "t" : "s";
    const exec = special
      ? t.execute
        ? specialChar
        : specialChar.toUpperCase()
      : t.execute
        ? "x"
        : "-";
    return `${t.read ? "r" : "-"}${t.write ? "w" : "-"}${exec}`;
  }).join("");
}

/** « rwxr-xr-x » (avec ou sans le caractère de type de fichier en tête) → permissions. */
export function fromSymbolic(value: string): Permissions | null {
  let text = value.trim();
  if (text.length === 10) text = text.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(text)) return null;
  const triplet = (offset: number): Triplet => ({
    read: text[offset] === "r",
    write: text[offset + 1] === "w",
    execute: ["x", "s", "t"].includes(text[offset + 2]!),
  });
  return {
    owner: triplet(0),
    group: triplet(3),
    others: triplet(6),
    setuid: "sS".includes(text[2]!),
    setgid: "sS".includes(text[5]!),
    sticky: "tT".includes(text[8]!),
  };
}

/** Accepte indifféremment une notation octale ou symbolique. */
export function parsePermissions(value: string): Permissions | null {
  return fromOctal(value) ?? fromSymbolic(value);
}

/** Commande symbolique équivalente : « u=rwx,g=rx,o=rx ». */
export function symbolicCommand(p: Permissions): string {
  const letters = { owner: "u", group: "g", others: "o" } as const;
  const parts = CLASSES.map((c) => {
    const t = p[c];
    let rights = `${t.read ? "r" : ""}${t.write ? "w" : ""}${t.execute ? "x" : ""}`;
    if (c === "owner" && p.setuid) rights += "s";
    if (c === "group" && p.setgid) rights += "s";
    if (c === "others" && p.sticky) rights += "t";
    return `${letters[c]}=${rights}`;
  });
  return parts.join(",");
}

/** Avertissements de sécurité sur des permissions risquées. */
export function permissionWarnings(p: Permissions): string[] {
  const warnings: string[] = [];
  if (p.others.write) {
    warnings.push("Tout le monde peut modifier ce fichier : à éviter, sauf cas très particulier.");
  }
  if (p.setuid || p.setgid) {
    warnings.push(
      "Les bits setuid/setgid exécutent le programme avec les droits de son propriétaire ou de son groupe : à réserver aux exécutables de confiance.",
    );
  }
  return warnings;
}
