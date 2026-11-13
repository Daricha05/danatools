/**
 * Conversion de couleurs CSS : HEX, RGB, HSL et OKLCH (espace perceptuel utilisé par
 * Tailwind CSS 4). Valeurs RGB de 0 à 255, opacité de 0 à 1.
 */

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number, decimals = 0) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

/** Lit une couleur : #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba(), hsl()/hsla(). */
export function parseColor(input: string): Rgba | null {
  const text = input.trim().toLowerCase();

  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
  if (hex) {
    let digits = hex[1]!;
    if (digits.length <= 4)
      digits = digits
        .split("")
        .map((d) => d + d)
        .join("");
    const value = (i: number) => parseInt(digits.slice(i, i + 2), 16);
    return {
      r: value(0),
      g: value(2),
      b: value(4),
      a: digits.length === 8 ? round(value(6) / 255, 3) : 1,
    };
  }

  const fn = /^(rgba?|hsla?)\((.*)\)$/.exec(text);
  if (!fn) return null;
  const parts = fn[2]!.split(/\s*[,/]\s*|\s+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;

  const alpha = (raw: string | undefined) => {
    if (raw === undefined) return 1;
    const value = raw.endsWith("%") ? Number(raw.slice(0, -1)) / 100 : Number(raw);
    return Number.isFinite(value) ? clamp(value, 0, 1) : NaN;
  };

  if (fn[1]!.startsWith("rgb")) {
    const channel = (raw: string) => {
      const value = raw.endsWith("%") ? (Number(raw.slice(0, -1)) / 100) * 255 : Number(raw);
      return Number.isFinite(value) ? round(clamp(value, 0, 255)) : NaN;
    };
    const [r, g, b] = parts.slice(0, 3).map(channel) as [number, number, number];
    const a = alpha(parts[3]);
    return [r, g, b, a].some(Number.isNaN) ? null : { r, g, b, a };
  }

  const hue = Number(parts[0]!.replace(/deg$/, ""));
  const percent = (raw: string) => (raw.endsWith("%") ? Number(raw.slice(0, -1)) : Number(raw));
  const s = percent(parts[1]!);
  const l = percent(parts[2]!);
  const a = alpha(parts[3]);
  if ([hue, s, l, a].some(Number.isNaN)) return null;
  return { ...hslToRgb(hue, clamp(s, 0, 100), clamp(l, 0, 100)), a };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const light = l / 100;
  const chroma = (1 - Math.abs(2 * light - 1)) * sat;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - chroma / 2;
  const [r, g, b] =
    hue < 60
      ? [chroma, x, 0]
      : hue < 120
        ? [x, chroma, 0]
        : hue < 180
          ? [0, chroma, x]
          : hue < 240
            ? [0, x, chroma]
            : hue < 300
              ? [x, 0, chroma]
              : [chroma, 0, x];
  return { r: round((r + m) * 255), g: round((g + m) * 255), b: round((b + m) * 255) };
}

export function rgbToHsl({ r, g, b }: Rgba): { h: number; s: number; l: number } {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l: round(l * 100, 1) };
  const s = delta / (1 - Math.abs(2 * l - 1));
  const h =
    max === rn
      ? 60 * (((gn - bn) / delta) % 6)
      : max === gn
        ? 60 * ((bn - rn) / delta + 2)
        : 60 * ((rn - gn) / delta + 4);
  return { h: round((h + 360) % 360, 1), s: round(s * 100, 1), l: round(l * 100, 1) };
}

/** OKLCH (Björn Ottosson) : clarté 0-1, chroma, teinte en degrés. */
export function rgbToOklch({ r, g, b }: Rgba): { l: number; c: number; h: number } {
  const linear = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)];
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.sqrt(A * A + B * B);
  const h = c < 1e-4 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return { l: round(L, 4), c: round(c, 4), h: round(h, 2) };
}

const hex2 = (value: number) => round(value).toString(16).padStart(2, "0");

export function toHex(color: Rgba): string {
  const base = `#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}`;
  return color.a < 1 ? `${base}${hex2(color.a * 255)}` : base;
}

/** Hex sans transparence, pour les calculs de contraste. */
export function toOpaqueHex(color: Rgba): string {
  return `#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}`;
}

const alphaPart = (a: number) => (a < 1 ? ` / ${round(a, 3)}` : "");

export function toRgbString(color: Rgba): string {
  return `rgb(${color.r} ${color.g} ${color.b}${alphaPart(color.a)})`;
}

export function toHslString(color: Rgba): string {
  const { h, s, l } = rgbToHsl(color);
  return `hsl(${h} ${s}% ${l}%${alphaPart(color.a)})`;
}

export function toOklchString(color: Rgba): string {
  const { l, c, h } = rgbToOklch(color);
  return `oklch(${round(l * 100, 2)}% ${round(c, 4)} ${round(h, 2)}${alphaPart(color.a)})`;
}
