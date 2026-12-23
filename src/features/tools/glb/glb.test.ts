import { describe, expect, it } from "vitest";
import { buildMetadataJson, defaultKey, findKeyIssues, formatSize, isGlb, toDataUrl } from "./glb";

const glbHeader = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0]);

describe("isGlb", () => {
  it("reconnaît l'en-tête « glTF »", () => {
    expect(isGlb(glbHeader)).toBe(true);
  });

  it("refuse un autre contenu, un en-tête en minuscules ou un fichier trop court", () => {
    expect(isGlb(new TextEncoder().encode('{"asset":{}}'))).toBe(false);
    expect(isGlb(new TextEncoder().encode("gltf"))).toBe(false);
    expect(isGlb(new Uint8Array([0x67, 0x6c, 0x54]))).toBe(false);
    expect(isGlb(new Uint8Array())).toBe(false);
  });
});

describe("defaultKey", () => {
  it("retire l'extension .glb, quelle que soit la casse", () => {
    expect(defaultKey("maison.glb")).toBe("maison");
    expect(defaultKey("Phare.GLB")).toBe("Phare");
    expect(defaultKey("arbre.v2.glb")).toBe("arbre.v2");
    expect(defaultKey("sans-extension")).toBe("sans-extension");
  });
});

describe("findKeyIssues", () => {
  it("signale les clés vides et toutes les clés en double", () => {
    expect(findKeyIssues(["a", " ", "b", "a ", "c"])).toEqual([
      "duplicate",
      "empty",
      undefined,
      "duplicate",
      undefined,
    ]);
  });

  it("n'a rien à signaler pour des clés distinctes", () => {
    expect(findKeyIssues(["maison", "phare"])).toEqual([undefined, undefined]);
    expect(findKeyIssues([])).toEqual([]);
  });
});

describe("buildMetadataJson", () => {
  it("produit l'objet metadata avec des data URL GLB et des clés nettoyées", () => {
    const json = buildMetadataJson([
      { key: " maison ", bytes: glbHeader },
      { key: "phare", bytes: new Uint8Array([1, 2, 3]) },
    ]);
    expect(JSON.parse(json)).toEqual({
      metadata: {
        maison: "data:model/gltf-binary;base64,Z2xURgIAAAA=",
        phare: "data:model/gltf-binary;base64,AQID",
      },
    });
  });

  it("toDataUrl utilise le type MIME model/gltf-binary", () => {
    expect(toDataUrl(glbHeader)).toBe("data:model/gltf-binary;base64,Z2xURgIAAAA=");
  });
});

describe("formatSize", () => {
  it("affiche octets, Ko et Mo avec une virgule décimale", () => {
    expect(formatSize(512)).toBe("512 o");
    expect(formatSize(1536)).toBe("1,5 Ko");
    expect(formatSize(5 * 1024 * 1024)).toBe("5,0 Mo");
  });
});
