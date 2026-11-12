import { describe, expect, it } from "vitest";
import { assessQrColors, describeQrError, renderQrPng, renderQrSvg, type QrStyle } from "./render";

const style: QrStyle = { errorCorrection: "M", foreground: "#111827", background: "#ffffff" };

describe("assessQrColors", () => {
  it("accepte un code foncé sur fond clair", () => {
    expect(assessQrColors("#111827", "#ffffff")).toEqual({});
  });

  it("refuse un contraste insuffisant", () => {
    expect(assessQrColors("#cccccc", "#ffffff").error).toMatch(/Contraste insuffisant/);
  });

  it("avertit pour un QR code inversé", () => {
    expect(assessQrColors("#ffffff", "#111827").warning).toMatch(/inversé/);
  });

  it("refuse les couleurs mal formées", () => {
    expect(assessQrColors("rouge", "#ffffff").error).toMatch(/#rrvvbb/);
  });
});

describe("rendu", () => {
  it("produit un SVG aux couleurs choisies", async () => {
    const svg = await renderQrSvg("https://danatools.com", { ...style, foreground: "#6d4aff" });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain("#6d4aff");
  });

  it("produit un PNG", async () => {
    const png = await renderQrPng("Bonjour", style, 256);
    expect(png.type).toBe("image/png");
    const header = new Uint8Array(await png.arrayBuffer()).slice(0, 4);
    expect([...header]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("explique un contenu trop long", async () => {
    const tooLong = "x".repeat(5000);
    const error = await renderQrSvg(tooLong, { ...style, errorCorrection: "H" }).catch((e) => e);
    expect(describeQrError(error)).toMatch(/trop long/);
  });
});
