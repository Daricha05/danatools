import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "./site-url";

describe("resolveSiteUrl", () => {
  it("utilise localhost par défaut", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });

  it("privilégie l'URL explicite et retire le slash final", () => {
    expect(
      resolveSiteUrl({ explicit: "https://danatools.com/", vercelProduction: "x.vercel.app" }),
    ).toBe("https://danatools.com");
  });

  it("se rabat sur le domaine de production Vercel en https", () => {
    expect(resolveSiteUrl({ vercelProduction: "danatools.vercel.app" })).toBe(
      "https://danatools.vercel.app",
    );
  });

  it("ignore une valeur explicite vide", () => {
    expect(resolveSiteUrl({ explicit: "  ", vercelProduction: "a.vercel.app" })).toBe(
      "https://a.vercel.app",
    );
  });

  it("refuse une URL invalide ou un protocole non web", () => {
    expect(() => resolveSiteUrl({ explicit: "pas une url" })).toThrow(/invalide/);
    expect(() => resolveSiteUrl({ explicit: "ftp://danatools.com" })).toThrow(/http ou https/);
  });
});
