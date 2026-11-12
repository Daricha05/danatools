import { cacheLife } from "next/cache";
import { parseRatesResponse, type ExchangeRates } from "./currency";

/**
 * Source des taux : accès libre d'ExchangeRate-API (sans clé, mis à jour une fois par jour).
 * Conditions : attribution obligatoire (« Rates By Exchange Rate API ») et pas de
 * redistribution des données brutes ; seules les devises utilisées sont transmises à la page.
 */
const SOURCE_URL = "https://open.er-api.com/v6/latest/EUR";

export const RATES_ATTRIBUTION = {
  label: "Rates By Exchange Rate API",
  url: "https://www.exchangerate-api.com",
} as const;

/** Mis en cache une heure côté serveur, comme le recommande la source (au plus un appel par heure). */
async function fetchExchangeRates(): Promise<ExchangeRates> {
  "use cache";
  cacheLife("hours");
  const response = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Source de taux indisponible (HTTP ${response.status}).`);
  return parseRatesResponse(await response.json());
}

/** Taux du marché, ou `null` si la source est indisponible : l'outil passe alors en taux manuel. */
export async function loadExchangeRates(): Promise<ExchangeRates | null> {
  try {
    return await fetchExchangeRates();
  } catch {
    return null;
  }
}
