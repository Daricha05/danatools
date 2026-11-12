import type { ToolFaqItem } from "@/lib/tools/content";

/** URL absolue à partir d'un chemin du site (`/tools` → `https://exemple.com/tools`). */
export function absoluteUrl(path: string, baseUrl: string): string {
  return new URL(path, `${baseUrl}/`).toString();
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

/** Données structurées schema.org `BreadcrumbList`, à partir du même fil d'Ariane que la page. */
export function breadcrumbJsonLd(entries: BreadcrumbEntry[], baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: absoluteUrl(entry.path, baseUrl),
    })),
  };
}

/** Données structurées schema.org `FAQPage`. À n'utiliser que si la FAQ est visible sur la page. */
export function faqJsonLd(faq: ToolFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Sérialise du JSON-LD sans permettre de fermer la balise <script> (protection XSS). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
