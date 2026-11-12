import { parseDecimal, roundTo } from "@/lib/number";

export interface MarginInput {
  /** Prix d'achat ou coût de revient unitaire, HT. */
  cost: number;
  /** Frais additionnels par unité (transport, emballage…), HT. */
  fees: number;
  /** Prix de vente unitaire, HT. */
  price: number;
  quantity: number;
}

export interface MarginResult {
  unitCost: number;
  unitMargin: number;
  /** Taux de marge = marge ÷ coût × 100. `null` si le coût est nul. */
  markupRate: number | null;
  /** Taux de marque = marge ÷ prix de vente × 100. `null` si le prix est nul. */
  marginRate: number | null;
  totalCost: number;
  revenue: number;
  totalMargin: number;
}

/** Calcule marge et taux. Les montants sont arrondis au centime, les taux à 0,01 %. */
export function computeMargin({ cost, fees, price, quantity }: MarginInput): MarginResult {
  const unitCost = roundTo(cost + fees);
  const unitMargin = roundTo(price - unitCost);
  return {
    unitCost,
    unitMargin,
    markupRate: unitCost > 0 ? roundTo((unitMargin / unitCost) * 100) : null,
    marginRate: price > 0 ? roundTo((unitMargin / price) * 100) : null,
    totalCost: roundTo(unitCost * quantity),
    revenue: roundTo(price * quantity),
    totalMargin: roundTo(unitMargin * quantity),
  };
}

export interface MarginRawInput {
  cost: string;
  fees: string;
  price: string;
  quantity: string;
}

export type MarginFieldErrors = Partial<Record<keyof MarginRawInput, string>>;

export type MarginValidation =
  | { status: "empty"; errors: MarginFieldErrors }
  | { status: "invalid"; errors: MarginFieldErrors }
  | { status: "valid"; input: MarginInput; errors: MarginFieldErrors };

const MAX_AMOUNT = 1_000_000_000_000;
const MAX_QUANTITY = 1_000_000_000;

function readAmount(
  raw: string,
  label: string,
  errors: MarginFieldErrors,
  key: keyof MarginRawInput,
) {
  const value = parseDecimal(raw);
  if (Number.isNaN(value)) errors[key] = `Saisissez ${label} sous forme de nombre.`;
  else if (value < 0) errors[key] = "Le montant ne peut pas être négatif.";
  else if (value > MAX_AMOUNT) errors[key] = "Le montant est trop élevé (maximum 1 000 milliards).";
  return value;
}

/** Valide les saisies. Coût et prix sont requis ; frais (0) et quantité (1) ont une valeur par défaut. */
export function validateMarginInput(raw: MarginRawInput): MarginValidation {
  const errors: MarginFieldErrors = {};
  if (raw.cost.trim() === "" || raw.price.trim() === "") {
    return { status: "empty", errors };
  }

  const cost = readAmount(raw.cost, "le coût d'achat", errors, "cost");
  const price = readAmount(raw.price, "le prix de vente", errors, "price");
  const fees = raw.fees.trim() === "" ? 0 : readAmount(raw.fees, "les frais", errors, "fees");

  let quantity = 1;
  if (raw.quantity.trim() !== "") {
    quantity = parseDecimal(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      errors.quantity = "La quantité doit être un nombre entier supérieur ou égal à 1.";
    } else if (quantity > MAX_QUANTITY) {
      errors.quantity = "La quantité est trop élevée (maximum 1 milliard).";
    }
  }

  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  return { status: "valid", input: { cost, fees, price, quantity }, errors };
}
