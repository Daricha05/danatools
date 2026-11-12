import type { DocumentFormValues } from "./model";

/**
 * Stockage local, dans le navigateur uniquement (rien n'est envoyé à un serveur) :
 * - coordonnées du vendeur, seulement si l'utilisateur coche « Mémoriser » ;
 * - transfert ponctuel d'un devis vers le générateur de factures (effacé dès sa lecture).
 * Toutes les lectures et écritures tolèrent un stockage indisponible (navigation privée…).
 */

const SELLER_KEY = "danatools:vendeur";
const HANDOFF_KEY = "danatools:devis-vers-facture";

type Seller = DocumentFormValues["seller"];

const isSeller = (value: unknown): value is Seller =>
  typeof value === "object" &&
  value !== null &&
  ["name", "address", "email", "phone", "taxId"].every(
    (key) => typeof (value as Record<string, unknown>)[key] === "string",
  );

function read(storage: () => Storage, key: string): unknown {
  try {
    const raw = storage().getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: unknown | null): void {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible : la fonctionnalité est simplement ignorée.
  }
}

export function loadSeller(): Seller | null {
  const value = read(() => localStorage, SELLER_KEY);
  return isSeller(value) ? value : null;
}

export function saveSeller(seller: Seller | null): void {
  write(() => localStorage, SELLER_KEY, seller);
}

/** Dépose un devis à reprendre dans le générateur de factures. */
export function handOffQuote(values: DocumentFormValues): void {
  write(() => sessionStorage, HANDOFF_KEY, values);
}

/** Récupère (et efface) le devis déposé, s'il existe et a la bonne forme. */
export function takeQuoteHandOff(): DocumentFormValues | null {
  const value = read(() => sessionStorage, HANDOFF_KEY);
  write(() => sessionStorage, HANDOFF_KEY, null);
  if (
    typeof value === "object" &&
    value !== null &&
    (value as DocumentFormValues).kind === "quote" &&
    Array.isArray((value as DocumentFormValues).lines) &&
    isSeller((value as DocumentFormValues).seller) &&
    isSeller((value as DocumentFormValues).client)
  ) {
    return value as DocumentFormValues;
  }
  return null;
}
