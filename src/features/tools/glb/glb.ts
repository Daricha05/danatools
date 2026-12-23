/**
 * Fonctions pures du convertisseur GLB → Base64 : contrôle du format, clés et JSON metadata.
 * La compression (bibliothèques lourdes) est dans `compress.ts`, chargé à la demande.
 */
import { bytesToBase64 } from "../base64/base64";

/** Taille maximale d'un fichier traité dans le navigateur. */
export const MAX_GLB_BYTES = 50 * 1024 * 1024;

export const GLB_MIME_TYPE = "model/gltf-binary";

/** Un GLB commence par les 4 octets ASCII « glTF » (0x67 0x6C 0x54 0x46). */
export function isGlb(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x67 &&
    bytes[1] === 0x6c &&
    bytes[2] === 0x54 &&
    bytes[3] === 0x46
  );
}

/** Clé proposée par défaut : le nom du fichier sans l'extension .glb. */
export function defaultKey(filename: string): string {
  return filename.replace(/\.glb$/i, "");
}

export function toDataUrl(bytes: Uint8Array): string {
  return `data:${GLB_MIME_TYPE};base64,${bytesToBase64(bytes)}`;
}

export type KeyIssue = "empty" | "duplicate";

/** Problème de chaque clé (vide ou en double, espaces de début et de fin ignorés), par position. */
export function findKeyIssues(keys: readonly string[]): (KeyIssue | undefined)[] {
  const counts = new Map<string, number>();
  for (const key of keys) {
    const trimmed = key.trim();
    counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
  }
  return keys.map((key) => {
    const trimmed = key.trim();
    if (!trimmed) return "empty";
    return (counts.get(trimmed) ?? 0) > 1 ? "duplicate" : undefined;
  });
}

export interface MetadataEntry {
  key: string;
  bytes: Uint8Array;
}

/** JSON à coller dans un style Mapbox : `{ "metadata": { "<clé>": "data:model/gltf-binary;base64,…" } }`. */
export function buildMetadataJson(entries: readonly MetadataEntry[]): string {
  const metadata: Record<string, string> = {};
  for (const entry of entries) metadata[entry.key.trim()] = toDataUrl(entry.bytes);
  return JSON.stringify({ metadata }, null, 2);
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(".", ",")} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}
