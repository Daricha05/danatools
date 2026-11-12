import type { CurrencyCode } from "@/features/tools/currency/currency";
import { roundTo } from "@/lib/number";
import type { BusinessDocument, LineItem } from "./model";

/** Nombre de décimales usuel de la devise : 0 pour MGA et XOF, 2 pour EUR, USD… */
export function currencyDecimals(currency: CurrencyCode): number {
  return (
    new Intl.NumberFormat("fr-FR", { style: "currency", currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

export interface LineTotals {
  gross: number;
  discount: number;
  /** Total HT de la ligne, remise déduite. */
  net: number;
  tax: number;
  total: number;
}

/**
 * Total d'une ligne : quantité × prix unitaire − remise, puis TVA.
 * Chaque montant est arrondi à l'unité monétaire de la devise.
 */
export function computeLine(line: LineItem, decimals: number): LineTotals {
  const gross = roundTo(line.quantity * line.unitPrice, decimals);
  const discount = roundTo((gross * line.discountPercent) / 100, decimals);
  const net = roundTo(gross - discount, decimals);
  const tax = roundTo((net * line.taxRate) / 100, decimals);
  return { gross, discount, net, tax, total: roundTo(net + tax, decimals) };
}

export interface TaxGroup {
  rate: number;
  base: number;
  amount: number;
}

export interface DocumentTotals {
  lines: LineTotals[];
  /** Somme des totaux HT des lignes. */
  subtotal: number;
  totalDiscount: number;
  /** TVA ventilée par taux (taux nul exclu), triée par taux croissant. */
  taxes: TaxGroup[];
  totalTax: number;
  /** Total TTC. */
  total: number;
  deposit: number;
  /** Reste à payer (facture) : total TTC − acompte, jamais négatif. */
  balanceDue: number;
  decimals: number;
}

export function computeTotals(doc: BusinessDocument): DocumentTotals {
  const decimals = currencyDecimals(doc.currency);
  const lines = doc.lines.map((line) => computeLine(line, decimals));

  const groups = new Map<number, TaxGroup>();
  doc.lines.forEach((line, index) => {
    if (line.taxRate === 0) return;
    const group = groups.get(line.taxRate) ?? { rate: line.taxRate, base: 0, amount: 0 };
    group.base = roundTo(group.base + lines[index]!.net, decimals);
    group.amount = roundTo(group.amount + lines[index]!.tax, decimals);
    groups.set(line.taxRate, group);
  });

  const sum = (values: number[]) =>
    roundTo(
      values.reduce((a, b) => a + b, 0),
      decimals,
    );
  const subtotal = sum(lines.map((l) => l.net));
  const totalTax = sum(lines.map((l) => l.tax));
  const total = roundTo(subtotal + totalTax, decimals);
  const deposit = roundTo(Math.max(0, doc.deposit), decimals);

  return {
    lines,
    subtotal,
    totalDiscount: sum(lines.map((l) => l.discount)),
    taxes: [...groups.values()].sort((a, b) => a.rate - b.rate),
    totalTax,
    total,
    deposit,
    balanceDue: roundTo(Math.max(0, total - deposit), decimals),
    decimals,
  };
}
