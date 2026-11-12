/**
 * Les polices standard de jsPDF n'encodent que le Latin-1 (accents français compris).
 * Hors de cet alphabet, jsPDF supprime le caractère (’ – … €) ou corrompt toute la ligne
 * (espace insécable étroite U+202F produite par `Intl` en français, emoji, alphabets non latins).
 * Tout texte écrit dans le PDF passe donc par `toPdfText`.
 */

const REPLACEMENTS: Record<string, string> = {
  "‘": "'",
  "’": "'",
  "‚": "'",
  "‛": "'",
  "“": '"',
  "”": '"',
  "„": '"',
  "–": "-",
  "—": "-",
  "−": "-",
  "…": "...",
  "€": "EUR",
  "•": "-",
  " ": " ",
  " ": " ",
  " ": " ",
  " ": " ",
  "\t": " ",
};

export function toPdfText(value: string): string {
  let result = "";
  for (const char of value.normalize("NFC")) {
    const replacement = REPLACEMENTS[char];
    if (replacement !== undefined) result += replacement;
    else if (char === "\n" || (char.codePointAt(0)! >= 0x20 && char.codePointAt(0)! <= 0xff)) {
      result += char;
    } else result += "?";
  }
  return result;
}
