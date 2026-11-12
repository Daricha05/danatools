import { CurrencyConverter } from "./currency-converter";
import { loadExchangeRates, RATES_ATTRIBUTION } from "./rates";

/** Charge les taux côté serveur (en cache) puis affiche le convertisseur interactif. */
export async function CurrencyWorkspace() {
  const rates = await loadExchangeRates();
  return <CurrencyConverter rates={rates} attribution={RATES_ATTRIBUTION} />;
}
