import { parseDecimal, roundTo } from "@/lib/number";

export type VatMode = "ht-to-ttc" | "ttc-to-ht";

export interface VatResult {
  ht: number;
  vat: number;
  ttc: number;
}

/** Montant maximal accepté, pour éviter les débordements d'affichage et de précision. */
export const MAX_AMOUNT = 1_000_000_000_000;

/**
 * Calcule HT, TVA et TTC, arrondis au centime.
 * - HT → TTC : TVA = HT × taux ; TTC = HT + TVA.
 * - TTC → HT : HT = TTC ÷ (1 + taux) ; TVA = TTC − HT.
 * Le montant arrondi de TVA est déduit des deux autres, pour que HT + TVA = TTC exactement.
 */
export function computeVat(amount: number, ratePercent: number, mode: VatMode): VatResult {
  const rate = ratePercent / 100;
  if (mode === "ht-to-ttc") {
    const ht = roundTo(amount);
    const vat = roundTo(ht * rate);
    return { ht, vat, ttc: roundTo(ht + vat) };
  }
  const ttc = roundTo(amount);
  const ht = roundTo(ttc / (1 + rate));
  return { ht, vat: roundTo(ttc - ht), ttc };
}

export interface VatFieldErrors {
  amount?: string;
  rate?: string;
}

export type VatValidation =
  | { status: "empty"; errors: VatFieldErrors }
  | { status: "invalid"; errors: VatFieldErrors }
  | { status: "valid"; amount: number; rate: number; errors: VatFieldErrors };

/** Valide les saisies brutes. Un montant vide n'est pas une erreur : le résultat reste vide. */
export function validateVatInput(amountRaw: string, rateRaw: string): VatValidation {
  const errors: VatFieldErrors = {};
  const amount = parseDecimal(amountRaw);
  const rate = parseDecimal(rateRaw);

  if (rateRaw.trim() === "" || Number.isNaN(rate)) {
    errors.rate = "Saisissez un taux en pourcentage, par exemple 20.";
  } else if (rate < 0 || rate > 100) {
    errors.rate = "Le taux doit être compris entre 0 et 100 %.";
  }

  if (amountRaw.trim() === "") {
    return { status: errors.rate ? "invalid" : "empty", errors };
  }
  if (Number.isNaN(amount)) {
    errors.amount = "Saisissez un nombre, par exemple 1 250,50.";
  } else if (amount < 0) {
    errors.amount = "Le montant ne peut pas être négatif.";
  } else if (amount > MAX_AMOUNT) {
    errors.amount = "Le montant est trop élevé (maximum 1 000 milliards).";
  }

  if (errors.amount || errors.rate) return { status: "invalid", errors };
  return { status: "valid", amount, rate, errors };
}
