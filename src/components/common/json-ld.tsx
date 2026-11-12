import { serializeJsonLd } from "@/lib/seo/structured-data";

/** Données structurées JSON-LD, sérialisées de façon sûre. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
