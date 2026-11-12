import type { BusinessDocument } from "./model";

/** Utilitaires d'affichage sans dépendance à jsPDF (importables par l'aperçu). */

/** « 2026-11-12 » → « 12/11/2026 ». */
export function formatDocumentDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : "";
}

/** Nom de fichier sûr : « facture-FAC-2026-001.pdf ». */
export function documentFilename(doc: Pick<BusinessDocument, "kind" | "number">): string {
  const prefix = doc.kind === "invoice" ? "facture" : "devis";
  const safeNumber = doc.number
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}${safeNumber ? `-${safeNumber}` : ""}.pdf`;
}
