import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/seo/structured-data";
import { getAvailableTools, getCategoriesWithTools } from "@/lib/tools/registry";

/**
 * Sitemap généré depuis le registre. Les outils « bientôt disponibles » en sont exclus
 * (leurs pages sont en `noindex` tant qu'ils ne sont pas livrés).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/tools",
    ...getCategoriesWithTools().map((category) => `/categories/${category.slug}`),
    ...getAvailableTools().map((tool) => `/tools/${tool.slug}`),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path, siteConfig.url) }));
}
