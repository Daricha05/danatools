/**
 * Génération et inspection d'UUID (RFC 9562), avec l'aléa cryptographique du navigateur.
 * - v4 : 122 bits aléatoires.
 * - v7 : horodatage Unix en millisecondes (48 bits) + aléa ; les UUID se trient par date.
 */

export type UuidVersion = 4 | 7;

export interface UuidFormat {
  uppercase: boolean;
  hyphens: boolean;
}

export const MAX_UUID_COUNT = 1000;

type RandomBytes = (bytes: Uint8Array) => void;
const cryptoBytes: RandomBytes = (bytes) => {
  crypto.getRandomValues(bytes);
};

function toCanonical(bytes: Uint8Array): string {
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function setVersionAndVariant(bytes: Uint8Array, version: UuidVersion) {
  bytes[6] = (bytes[6]! & 0x0f) | (version << 4);
  bytes[8] = (bytes[8]! & 0x3f) | 0x80; // variante RFC (10xx)
}

export function uuidV4(random: RandomBytes = cryptoBytes): string {
  const bytes = new Uint8Array(16);
  random(bytes);
  setVersionAndVariant(bytes, 4);
  return toCanonical(bytes);
}

export function uuidV7(now: number = Date.now(), random: RandomBytes = cryptoBytes): string {
  const bytes = new Uint8Array(16);
  random(bytes);
  let timestamp = Math.floor(now);
  for (let i = 5; i >= 0; i--) {
    bytes[i] = timestamp % 256;
    timestamp = Math.floor(timestamp / 256);
  }
  setVersionAndVariant(bytes, 7);
  return toCanonical(bytes);
}

export function formatUuid(uuid: string, { uppercase, hyphens }: UuidFormat): string {
  const formatted = hyphens ? uuid : uuid.replace(/-/g, "");
  return uppercase ? formatted.toUpperCase() : formatted;
}

export function generateUuids(version: UuidVersion, count: number, format: UuidFormat): string[] {
  const safeCount = Math.min(Math.max(Math.floor(count), 1), MAX_UUID_COUNT);
  const now = Date.now();
  return Array.from({ length: safeCount }, () =>
    formatUuid(version === 4 ? uuidV4() : uuidV7(now), format),
  );
}

export type UuidInspection =
  | { valid: false }
  | {
      valid: true;
      canonical: string;
      version: number;
      /** Variante RFC 9562 (la plus courante) ou autre. */
      rfcVariant: boolean;
      /** Date de création (v7 uniquement), en millisecondes Unix. */
      timestamp?: number;
      nil: boolean;
    };

/** Analyse un UUID saisi avec ou sans tirets, accolades ou préfixe « urn:uuid: ». */
export function inspectUuid(input: string): UuidInspection {
  const hex = input
    .trim()
    .replace(/^urn:uuid:/i, "")
    .replace(/^\{|\}$/g, "")
    .replace(/-/g, "")
    .toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hex)) return { valid: false };

  const canonical = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  const version = parseInt(hex[12]!, 16);
  const variantNibble = parseInt(hex[16]!, 16);
  return {
    valid: true,
    canonical,
    version,
    rfcVariant: (variantNibble & 0xc) === 0x8,
    timestamp: version === 7 ? parseInt(hex.slice(0, 12), 16) : undefined,
    nil: /^0+$/.test(hex),
  };
}
