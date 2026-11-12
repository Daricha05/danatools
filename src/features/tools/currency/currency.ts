/**
 * Conversion de devises : logique pure, sans réseau.
 * Les taux viennent d'une source externe (voir `rates.ts`) ; ils sont indicatifs.
 */

export const CURRENCIES = [
  { code: "MGA", name: "Ariary malgache" },
  { code: "EUR", name: "Euro" },
  { code: "USD", name: "Dollar américain" },
  { code: "GBP", name: "Livre sterling" },
  { code: "CAD", name: "Dollar canadien" },
  { code: "CHF", name: "Franc suisse" },
  { code: "XOF", name: "Franc CFA (BCEAO)" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export const CURRENCY_CODES = CURRENCIES.map((c) => c.code) as CurrencyCode[];

export interface ExchangeRates {
  /** Nombre d'unités de chaque devise pour 1 unité de la devise de base. */
  rates: Record<CurrencyCode, number>;
  /** Date de mise à jour des taux par la source (millisecondes Unix). */
  updatedAt: number;
  /** Prochaine mise à jour annoncée par la source (millisecondes Unix). */
  nextUpdateAt: number;
}

/** Au-delà, les taux sont signalés comme possiblement périmés (la source les met à jour chaque jour). */
export const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

/**
 * Valide la réponse de l'API ouverte ExchangeRate-API et n'en garde que les devises utilisées.
 * Lève une erreur si la réponse est incomplète : on n'affiche jamais un taux inventé.
 */
export function parseRatesResponse(json: unknown): ExchangeRates {
  if (typeof json !== "object" || json === null) throw new Error("Réponse de taux invalide.");
  const data = json as Record<string, unknown>;
  if (data.result !== "success") throw new Error("La source de taux a renvoyé une erreur.");

  const source = data.rates as Record<string, unknown> | undefined;
  const rates = {} as Record<CurrencyCode, number>;
  for (const code of CURRENCY_CODES) {
    const value = source?.[code];
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(`Taux manquant ou invalide pour ${code}.`);
    }
    rates[code] = value;
  }

  const updated = data.time_last_update_unix;
  const next = data.time_next_update_unix;
  if (typeof updated !== "number" || typeof next !== "number") {
    throw new Error("Date de mise à jour des taux manquante.");
  }
  return { rates, updatedAt: updated * 1000, nextUpdateAt: next * 1000 };
}

/** Taux croisé : combien de `to` pour 1 `from`. */
export function crossRate(
  rates: Record<CurrencyCode, number>,
  from: CurrencyCode,
  to: CurrencyCode,
) {
  return rates[to] / rates[from];
}

export function convertAmount(amount: number, rate: number): number {
  return amount * rate;
}

export function isStale(updatedAt: number, now: number): boolean {
  return now - updatedAt > STALE_AFTER_MS;
}

const currencyFormatters = new Map<string, Intl.NumberFormat>();

/**
 * Montant avec le nombre de décimales usuel de la devise (0 pour MGA et XOF, 2 sinon),
 * suivi du code ISO : « 1 234,56 EUR », « 5 074 940 MGA ».
 */
export function formatMoney(value: number, code: CurrencyCode): string {
  let formatter = currencyFormatters.get(code);
  if (!formatter) {
    formatter = new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
    });
    currencyFormatters.set(code, formatter);
  }
  return formatter.format(value === 0 ? 0 : value);
}

const rateFormatter = new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: 6 });

/** Taux lisible avec 6 chiffres significatifs : « 5 074,94 », « 0,000197047 » → « 0,000197047 ». */
export function formatRate(rate: number): string {
  return rateFormatter.format(rate);
}

/** Date de mise à jour, identique côté serveur et navigateur (fuseau UTC explicite). */
export function formatRatesDate(timestamp: number): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}
