import { describe, expect, it } from "vitest";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, serializeJsonLd } from "./structured-data";

const BASE = "https://danatools.example";

describe("absoluteUrl", () => {
  it("construit une URL absolue sans double slash", () => {
    expect(absoluteUrl("/tools", BASE)).toBe("https://danatools.example/tools");
    expect(absoluteUrl("/", BASE)).toBe("https://danatools.example/");
  });
});

describe("breadcrumbJsonLd", () => {
  it("numérote les éléments et utilise des URL absolues", () => {
    const data = breadcrumbJsonLd(
      [
        { name: "Accueil", path: "/" },
        { name: "Outils", path: "/tools" },
      ],
      BASE,
    );
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Accueil", item: "https://danatools.example/" },
      { "@type": "ListItem", position: 2, name: "Outils", item: "https://danatools.example/tools" },
    ]);
  });
});

describe("faqJsonLd", () => {
  it("convertit la FAQ en questions-réponses schema.org", () => {
    const data = faqJsonLd([{ question: "Est-ce gratuit ?", answer: "Oui." }]);
    expect(data.mainEntity[0]).toEqual({
      "@type": "Question",
      name: "Est-ce gratuit ?",
      acceptedAnswer: { "@type": "Answer", text: "Oui." },
    });
  });
});

describe("serializeJsonLd", () => {
  it("échappe « < » pour empêcher de fermer la balise script", () => {
    const output = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(output).not.toContain("</script>");
    expect(JSON.parse(output).name).toBe("</script><script>alert(1)</script>");
  });
});
