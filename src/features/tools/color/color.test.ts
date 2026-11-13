import { describe, expect, it } from "vitest";
import {
  hslToRgb,
  parseColor,
  rgbToOklch,
  toHex,
  toHslString,
  toOklchString,
  toRgbString,
} from "./color";

describe("parseColor", () => {
  it("lit les formats hexadécimaux", () => {
    expect(parseColor("#6d4aff")).toEqual({ r: 109, g: 74, b: 255, a: 1 });
    expect(parseColor("6D4AFF")).toEqual({ r: 109, g: 74, b: 255, a: 1 });
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor("#00000080")).toEqual({ r: 0, g: 0, b: 0, a: 0.502 });
  });

  it("lit rgb() et hsl() en syntaxe moderne ou historique", () => {
    expect(parseColor("rgb(109, 74, 255)")).toEqual({ r: 109, g: 74, b: 255, a: 1 });
    expect(parseColor("rgb(109 74 255 / 50%)")).toEqual({ r: 109, g: 74, b: 255, a: 0.5 });
    expect(parseColor("rgba(0,0,0,0.25)")).toEqual({ r: 0, g: 0, b: 0, a: 0.25 });
    expect(parseColor("hsl(0, 100%, 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor("hsl(120deg 100% 25%)")).toEqual({ r: 0, g: 128, b: 0, a: 1 });
  });

  it("refuse les couleurs invalides", () => {
    for (const bad of ["", "#12", "#ggg", "rgb(1,2)", "violet", "hsl(a, b, c)"]) {
      expect(parseColor(bad)).toBeNull();
    }
  });
});

describe("conversions", () => {
  const violet = { r: 109, g: 74, b: 255, a: 1 };

  it("produit HEX, RGB et HSL", () => {
    expect(toHex(violet)).toBe("#6d4aff");
    expect(toHex({ ...violet, a: 0.5 })).toBe("#6d4aff80");
    expect(toRgbString(violet)).toBe("rgb(109 74 255)");
    expect(toHslString(violet)).toBe("hsl(251.6 100% 64.5%)");
  });

  it("fait l'aller-retour HSL ↔ RGB", () => {
    expect(hslToRgb(251.6, 100, 64.5)).toEqual({ r: 109, g: 74, b: 255 });
  });

  it("calcule OKLCH comme les références CSS", () => {
    expect(rgbToOklch({ r: 255, g: 255, b: 255, a: 1 })).toEqual({ l: 1, c: 0, h: 0 });
    // Rouge pur sRGB : oklch(62.8% 0.2577 29.23).
    const red = rgbToOklch({ r: 255, g: 0, b: 0, a: 1 });
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);
    expect(toOklchString({ r: 0, g: 0, b: 0, a: 1 })).toBe("oklch(0% 0 0)");
  });
});
