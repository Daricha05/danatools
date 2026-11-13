/** Calculs de sous-réseaux IPv4 (notation CIDR). Les adresses sont des entiers non signés 32 bits. */

export function parseIPv4(text: string): number | null {
  const parts = text.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const byte = Number(part);
    if (byte > 255 || (part.length > 1 && part.startsWith("0"))) return null;
    value = value * 256 + byte;
  }
  return value;
}

export function formatIPv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

export function toBinary(value: number): string {
  return [24, 16, 8, 0]
    .map((shift) => ((value >>> shift) & 255).toString(2).padStart(8, "0"))
    .join(".");
}

export function maskFromPrefix(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** Préfixe d'un masque « 255.255.255.0 » ; `null` si les bits à 1 ne sont pas contigus. */
export function prefixFromMask(mask: number): number | null {
  const inverted = ~mask >>> 0;
  if ((inverted & (inverted + 1)) !== 0) return null;
  return 32 - Math.log2(inverted + 1);
}

export type CidrInput = { ok: true; ip: number; prefix: number } | { ok: false; error: string };

/** Accepte « 192.168.1.10/24 », « 192.168.1.10 255.255.255.0 » ou une adresse seule (/32). */
export function parseCidr(raw: string): CidrInput {
  const text = raw.trim();
  if (text === "")
    return { ok: false, error: "Saisissez une adresse IPv4, par exemple 192.168.1.10/24." };
  const [address = "", suffix] = text.split(/\s*\/\s*|\s+/);
  const ip = parseIPv4(address);
  if (ip === null) {
    return {
      ok: false,
      error: `« ${address} » n'est pas une adresse IPv4 valide : quatre nombres de 0 à 255 séparés par des points.`,
    };
  }
  if (suffix === undefined) return { ok: true, ip, prefix: 32 };
  if (/^\d{1,2}$/.test(suffix)) {
    const prefix = Number(suffix);
    if (prefix > 32) return { ok: false, error: "Le préfixe doit être compris entre 0 et 32." };
    return { ok: true, ip, prefix };
  }
  const mask = parseIPv4(suffix);
  const prefix = mask === null ? null : prefixFromMask(mask);
  if (prefix === null) {
    return { ok: false, error: `« ${suffix} » n'est ni un préfixe (0 à 32) ni un masque valide.` };
  }
  return { ok: true, ip, prefix };
}

export type AddressScope =
  | "privée"
  | "publique"
  | "boucle locale"
  | "lien local"
  | "partagée (CGNAT)"
  | "multicast"
  | "réservée";

const inRange = (ip: number, base: string, prefix: number) =>
  (ip & maskFromPrefix(prefix)) >>> 0 === parseIPv4(base);

export function addressScope(ip: number): AddressScope {
  if (
    inRange(ip, "10.0.0.0", 8) ||
    inRange(ip, "172.16.0.0", 12) ||
    inRange(ip, "192.168.0.0", 16)
  ) {
    return "privée";
  }
  if (inRange(ip, "127.0.0.0", 8)) return "boucle locale";
  if (inRange(ip, "169.254.0.0", 16)) return "lien local";
  if (inRange(ip, "100.64.0.0", 10)) return "partagée (CGNAT)";
  if (inRange(ip, "224.0.0.0", 4)) return "multicast";
  if (inRange(ip, "0.0.0.0", 8) || inRange(ip, "240.0.0.0", 4)) return "réservée";
  return "publique";
}

export interface Subnet {
  prefix: number;
  network: number;
  broadcast: number;
  mask: number;
  wildcard: number;
  firstHost: number;
  lastHost: number;
  totalAddresses: number;
  usableHosts: number;
  scope: AddressScope;
}

/**
 * Calcule le sous-réseau. Cas particuliers : /31 (liaison point à point, RFC 3021) compte
 * 2 hôtes utilisables, /32 désigne une seule adresse.
 */
export function computeSubnet(ip: number, prefix: number): Subnet {
  const mask = maskFromPrefix(prefix);
  const wildcard = ~mask >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  const pointToPoint = prefix >= 31;
  return {
    prefix,
    network,
    broadcast,
    mask,
    wildcard,
    firstHost: pointToPoint ? network : network + 1,
    lastHost: pointToPoint ? broadcast : broadcast - 1,
    totalAddresses,
    usableHosts: pointToPoint ? totalAddresses : totalAddresses - 2,
    scope: addressScope(ip),
  };
}
