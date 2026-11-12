import { describe, expect, it } from "vitest";
import { contrastRatio, isHexColor, relativeLuminance } from "./color";

describe("couleurs", () => {
  it("valide le format #rrggbb", () => {
    expect(isHexColor("#6D4AFF")).toBe(true);
    expect(isHexColor("#fff")).toBe(false);
    expect(isHexColor("6d4aff")).toBe(false);
  });

  it("calcule luminance et contraste WCAG", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBe(1);
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(contrastRatio("#ffffff", "#6d4aff")).toBeCloseTo(5.15, 2);
  });
});
