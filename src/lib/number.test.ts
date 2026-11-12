import { describe, expect, it } from "vitest";
import { formatNumber, formatPercent, parseDecimal, roundTo, toPlainText } from "./number";

describe("parseDecimal", () => {
  it.each([
    ["1234", 1234],
    ["1234,56", 1234.56],
    ["1234.56", 1234.56],
    ["1 234,56", 1234.56],
    ["1 234,56", 1234.56],
    ["1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    [",5", 0.5],
    ["-12,5", -12.5],
    ["  42  ", 42],
  ])("convertit « %s » en %d", (raw, expected) => {
    expect(parseDecimal(raw)).toBe(expected);
  });

  it.each(["", "   ", "abc", "12a", "1,2,3", "--1", "1e5", "."])("refuse « %s »", (raw) => {
    expect(parseDecimal(raw)).toBeNaN();
  });
});

describe("roundTo", () => {
  it("arrondit au centime sans erreur binaire", () => {
    expect(roundTo(1.005)).toBe(1.01);
    expect(roundTo(0.1 + 0.2)).toBe(0.3);
    expect(roundTo(2.675)).toBe(2.68);
    expect(roundTo(83.333333)).toBe(83.33);
  });

  it("arrondit les négatifs symétriquement et évite -0", () => {
    expect(roundTo(-2.5, 0)).toBe(-3);
    expect(roundTo(-1.005)).toBe(-1.01);
    expect(Object.is(roundTo(-0.001), -0)).toBe(false);
  });
});

describe("formatPercent", () => {
  it("retire les zéros inutiles", () => {
    expect(toPlainText(formatPercent(20))).toBe("20 %");
    expect(toPlainText(formatPercent(5.5))).toBe("5,5 %");
    expect(toPlainText(formatPercent(-43.96))).toBe("-43,96 %");
  });
});

describe("formatNumber", () => {
  it("formate à la française avec le nombre de décimales demandé", () => {
    expect(toPlainText(formatNumber(1234.5))).toBe("1 234,50");
    expect(toPlainText(formatNumber(1000000, 0))).toBe("1 000 000");
    expect(formatNumber(-0)).toBe("0,00");
  });
});
