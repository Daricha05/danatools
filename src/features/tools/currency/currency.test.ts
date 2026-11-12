import { describe, expect, it } from "vitest";
import { toPlainText } from "@/lib/number";
import {
  convertAmount,
  crossRate,
  formatMoney,
  formatRate,
  formatRatesDate,
  isStale,
  parseRatesResponse,
  STALE_AFTER_MS,
} from "./currency";

const apiResponse = {
  result: "success",
  base_code: "EUR",
  time_last_update_unix: 1_794_441_751,
  time_next_update_unix: 1_794_529_261,
  rates: {
    EUR: 1,
    MGA: 5074.93957,
    USD: 1.111287,
    GBP: 0.835919,
    CAD: 1.581517,
    CHF: 0.923315,
    XOF: 655.957,
    JPY: 170,
  },
};

describe("parseRatesResponse", () => {
  it("garde uniquement les devises utilisées et convertit les dates", () => {
    const parsed = parseRatesResponse(apiResponse);
    expect(Object.keys(parsed.rates).sort()).toEqual([
      "CAD",
      "CHF",
      "EUR",
      "GBP",
      "MGA",
      "USD",
      "XOF",
    ]);
    expect(parsed.updatedAt).toBe(1_794_441_751_000);
  });

  it("refuse une réponse en erreur ou incomplète", () => {
    expect(() => parseRatesResponse({ result: "error" })).toThrow(/erreur/);
    expect(() =>
      parseRatesResponse({ ...apiResponse, rates: { ...apiResponse.rates, MGA: undefined } }),
    ).toThrow(/MGA/);
    expect(() =>
      parseRatesResponse({ ...apiResponse, rates: { ...apiResponse.rates, USD: -1 } }),
    ).toThrow(/USD/);
    expect(() => parseRatesResponse({ ...apiResponse, time_last_update_unix: undefined })).toThrow(
      /Date/,
    );
    expect(() => parseRatesResponse(null)).toThrow();
  });
});

describe("conversion", () => {
  const { rates } = parseRatesResponse(apiResponse);

  it("calcule les taux croisés à partir de la devise de base", () => {
    expect(crossRate(rates, "EUR", "MGA")).toBeCloseTo(5074.93957, 5);
    expect(crossRate(rates, "USD", "MGA")).toBeCloseTo(5074.93957 / 1.111287, 5);
    expect(crossRate(rates, "XOF", "XOF")).toBe(1);
  });

  it("est réversible", () => {
    const there = convertAmount(250, crossRate(rates, "EUR", "MGA"));
    expect(convertAmount(there, crossRate(rates, "MGA", "EUR"))).toBeCloseTo(250, 9);
  });
});

describe("affichage", () => {
  it("utilise les décimales usuelles de chaque devise", () => {
    expect(toPlainText(formatMoney(1234.5, "EUR"))).toBe("1 234,50 EUR");
    expect(toPlainText(formatMoney(5074939.57, "MGA"))).toBe("5 074 940 MGA");
    expect(toPlainText(formatMoney(655.957, "XOF"))).toBe("656 XOF");
  });

  it("formate les taux avec 6 chiffres significatifs", () => {
    expect(toPlainText(formatRate(5074.93957))).toBe("5 074,94");
    expect(formatRate(1 / 5074.93957)).toBe("0,000197047");
  });

  it("affiche la date en UTC, de façon stable", () => {
    expect(formatRatesDate(Date.UTC(2026, 10, 12, 0, 2))).toBe("12 novembre 2026 à 00:02");
  });
});

describe("isStale", () => {
  it("signale des taux de plus de 48 heures", () => {
    const now = Date.UTC(2026, 10, 12);
    expect(isStale(now - STALE_AFTER_MS + 1, now)).toBe(false);
    expect(isStale(now - STALE_AFTER_MS - 1, now)).toBe(true);
  });
});
