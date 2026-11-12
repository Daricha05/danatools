/**
 * Saisie, arrondi et affichage des nombres, pensés pour un public francophone
 * (virgule décimale, espaces de milliers) tout en acceptant la notation anglaise.
 */

/**
 * Convertit une saisie utilisateur en nombre. Accepte « 1 234,56 », « 1234.56 », « 1,234.56 »,
 * « 1.234,56 » et les espaces insécables. Renvoie `NaN` si la saisie n'est pas un nombre.
 */
export function parseDecimal(raw: string): number {
  let text = raw.trim().replace(/[\s  ]/g, "");
  if (text === "") return Number.NaN;

  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  if (lastComma !== -1 && lastDot !== -1) {
    // Le dernier séparateur est le séparateur décimal, l'autre sépare les milliers.
    const decimal = lastComma > lastDot ? "," : ".";
    const thousands = decimal === "," ? "." : ",";
    text = text.split(thousands).join("").replace(decimal, ".");
  } else if (lastComma !== -1) {
    if (text.indexOf(",") !== lastComma) return Number.NaN;
    text = text.replace(",", ".");
  }

  return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : Number.NaN;
}

/**
 * Arrondi « au plus proche, moitié vers l'extérieur » (1,005 → 1,01 ; −2,5 → −3), sans les
 * erreurs binaires de `Math.round(x * 100) / 100` (qui donne 1,00 pour 1,005).
 */
export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** decimals;
  const scaled = Number((Math.abs(value) * factor).toPrecision(15));
  const rounded = Math.round(scaled) / factor;
  const result = value < 0 ? -rounded : rounded;
  return result === 0 ? 0 : result; // Normalise -0 en 0 (sinon affiché « -0,00 »).
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Affichage français : « 1 234,50 ». */
export function formatNumber(value: number, decimals = 2): string {
  const key = String(decimals);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(value === 0 ? 0 : value);
}

const percentFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

/** Pourcentage sans zéros inutiles : « 20 % », « 5,5 % », « 43,96 % ». */
export function formatPercent(value: number): string {
  return `${percentFormatter.format(value === 0 ? 0 : value)} %`;
}

/** Variante pour le presse-papiers : espaces ordinaires au lieu d'espaces insécables. */
export function toPlainText(formatted: string): string {
  return formatted.replace(/[  ]/g, " ");
}
