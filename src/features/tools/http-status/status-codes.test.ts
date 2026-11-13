import { describe, expect, it } from "vitest";
import { HTTP_STATUSES, searchStatuses } from "./status-codes";

describe("HTTP_STATUSES", () => {
  it("contient des codes uniques, triés et valides", () => {
    const codes = HTTP_STATUSES.map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect([...codes].sort((a, b) => a - b)).toEqual(codes);
    for (const code of codes) expect(code >= 100 && code < 600).toBe(true);
  });
});

describe("searchStatuses", () => {
  const codes = (query: string) => searchStatuses(query).map((s) => s.code);

  it("cherche par code exact, préfixe ou classe", () => {
    expect(codes("404")).toEqual([404]);
    expect(codes("50")).toEqual([500, 501, 502, 503, 504, 505]);
    expect(codes("3xx")).toEqual([301, 302, 303, 304, 307, 308]);
  });

  it("cherche par mot, sans tenir compte des accents", () => {
    expect(codes("too many")).toEqual([429]);
    expect(codes("redirection definitive")).toEqual([308]);
  });

  it("renvoie tout pour une recherche vide", () => {
    expect(codes("")).toHaveLength(HTTP_STATUSES.length);
  });
});
