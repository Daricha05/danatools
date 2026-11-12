import { describe, expect, it } from "vitest";
import {
  AMBIGUOUS_CHARACTERS,
  CHARACTER_SETS,
  estimateEntropy,
  generatePassword,
  secureRandomInt,
  strengthFromEntropy,
  validatePasswordOptions,
  type PasswordOptions,
} from "./password";

const allSets = { lowercase: true, uppercase: true, digits: true, symbols: true };
const options = (overrides: Partial<PasswordOptions> = {}): PasswordOptions => ({
  length: 16,
  sets: allSets,
  excludeAmbiguous: false,
  ...overrides,
});

describe("generatePassword", () => {
  it("respecte la longueur et contient chaque type coché", () => {
    for (let run = 0; run < 200; run++) {
      const password = generatePassword(options({ length: 4 }));
      expect(password).toHaveLength(4);
      for (const set of Object.values(CHARACTER_SETS)) {
        expect([...password].some((c) => set.includes(c))).toBe(true);
      }
    }
  });

  it("n'utilise que les types cochés", () => {
    const password = generatePassword(
      options({
        length: 64,
        sets: { lowercase: false, uppercase: false, digits: true, symbols: false },
      }),
    );
    expect(password).toMatch(/^\d{64}$/);
  });

  it("exclut les caractères ambigus sur demande", () => {
    for (let run = 0; run < 50; run++) {
      const password = generatePassword(options({ length: 128, excludeAmbiguous: true }));
      expect([...password].some((c) => AMBIGUOUS_CHARACTERS.includes(c))).toBe(false);
    }
  });

  it("refuse des options impossibles", () => {
    const none = { lowercase: false, uppercase: false, digits: false, symbols: false };
    expect(() => generatePassword(options({ sets: none }))).toThrow(/au moins un type/);
    expect(validatePasswordOptions(options({ length: 3 }))).toMatch(/entre 4 et 128/);
    expect(validatePasswordOptions(options({ length: 129 }))).toMatch(/entre 4 et 128/);
  });

  it("produit des mots de passe différents à chaque appel", () => {
    const seen = new Set(Array.from({ length: 100 }, () => generatePassword(options())));
    expect(seen.size).toBe(100);
  });
});

describe("secureRandomInt", () => {
  it("rejette les valeurs qui créeraient un biais de modulo", () => {
    // Pour max = 3, la limite est 2^32 - 1 : la valeur maximale doit être rejetée.
    const values = [2 ** 32 - 1, 7];
    const random = (buffer: Uint32Array) => {
      buffer[0] = values.shift()!;
    };
    expect(secureRandomInt(3, random)).toBe(7 % 3);
    expect(values).toHaveLength(0);
  });

  it("donne une distribution uniforme (test du khi-deux, large tolérance)", () => {
    const buckets = new Array(10).fill(0);
    const draws = 50_000;
    for (let i = 0; i < draws; i++) buckets[secureRandomInt(10)]++;
    const expected = draws / 10;
    const chiSquare = buckets.reduce((sum, count) => sum + (count - expected) ** 2 / expected, 0);
    // Seuil à 99,9 % pour 9 degrés de liberté : 27,88.
    expect(chiSquare).toBeLessThan(27.88);
  });
});

describe("entropie et robustesse", () => {
  it("calcule l'entropie à partir de la taille de l'alphabet", () => {
    const digitsOnly = { lowercase: false, uppercase: false, digits: true, symbols: false };
    expect(estimateEntropy(options({ length: 10, sets: digitsOnly }))).toBeCloseTo(33.22, 2);
  });

  it("classe la robustesse par seuils", () => {
    expect(strengthFromEntropy(40)).toBe("faible");
    expect(strengthFromEntropy(60)).toBe("moyen");
    expect(strengthFromEntropy(90)).toBe("fort");
    expect(strengthFromEntropy(120)).toBe("très fort");
  });
});
