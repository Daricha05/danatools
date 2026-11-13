import { describe, expect, it } from "vitest";
import { digestHex, findMatchingAlgorithm, hashText, normalizeHash } from "./hash";

describe("hashText", () => {
  it("correspond aux vecteurs de test officiels pour « abc »", async () => {
    const hashes = await hashText("abc");
    expect(hashes["SHA-1"]).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(hashes["SHA-256"]).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    expect(hashes["SHA-512"]).toBe(
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
    );
    expect(hashes["SHA-384"]).toBe(
      "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7",
    );
  });

  it("encode le texte en UTF-8 (« é » = octets C3 A9)", async () => {
    const expected = await digestHex("SHA-256", new Uint8Array([0xc3, 0xa9]));
    expect((await hashText("é"))["SHA-256"]).toBe(expected);
    expect(expected).not.toBe(await digestHex("SHA-256", new Uint8Array([0xe9])));
  });
});

describe("comparaison", () => {
  it("normalise et retrouve l'algorithme correspondant", async () => {
    const hashes = await hashText("abc");
    expect(normalizeHash(" A9993E36 4706816ABA3E25717850C26C9CD0D89D ")).toBe(hashes["SHA-1"]);
    expect(findMatchingAlgorithm(hashes, hashes["SHA-256"].toUpperCase())).toBe("SHA-256");
    expect(findMatchingAlgorithm(hashes, "0000")).toBeNull();
    expect(findMatchingAlgorithm(hashes, "  ")).toBeNull();
  });
});
