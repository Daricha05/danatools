import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common/json-ld";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { PageHero } from "@/components/tools/page-hero";
import { ToolBand, ToolBandPanel } from "@/components/tools/tool-band";
import { ToolGrid } from "@/components/tools/tool-grid";
import { siteConfig } from "@/config/site";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";
import {
  getCategoriesWithTools,
  getCategoryBySlug,
  getSubcategories,
  getToolsByCategory,
  getTopLevelCategoriesWithTools,
} from "@/lib/tools/registry";

export function generateStaticParams() {
  return getCategoriesWithTools().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: `${category.name} : outils gratuits en ligne`,
    description: category.description,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  const categoryTools = getToolsByCategory(slug);
  if (!category || categoryTools.length === 0) notFound();

  const parent = category.parent ? getCategoryBySlug(category.parent) : undefined;
  const subcategories = getSubcategories(category.slug);
  // Sous-catégorie : ses voisines puis la parente ; sinon les autres catégories principales.
  const otherCategories = parent
    ? [...getSubcategories(parent.slug).filter((c) => c.slug !== category.slug), parent]
    : getTopLevelCategoriesWithTools().filter((c) => c.slug !== category.slug);
  const trail = [
    ...(parent ? [{ name: parent.name, path: `/categories/${parent.slug}` }] : []),
    { name: category.name, path: `/categories/${category.slug}` },
  ];
  const count = `${categoryTools.length} outil${categoryTools.length > 1 ? "s" : ""}`;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [{ name: "Accueil", path: "/" }, { name: "Outils", path: "/tools" }, ...trail],
          siteConfig.url,
        )}
      />
      <PageHero>
        <PageBreadcrumb
          tone="hero"
          items={[
            { label: "Accueil", href: "/" },
            { label: "Outils", href: "/tools" },
            ...(parent ? [{ label: parent.name, href: `/categories/${parent.slug}` }] : []),
            { label: category.name },
          ]}
        />
        <h1 className="mt-5 text-[clamp(2.2rem,5.5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.018em] text-balance">
          {category.name}
        </h1>
        <p className="mt-4 max-w-xl text-base text-pretty text-hero-muted sm:text-lg">
          {category.description}
        </p>
      </PageHero>

      <ToolBand labelledBy="outils-categorie">
        <ToolBandPanel
          title="Outils de la catégorie"
          titleId="outils-categorie"
          aside={<p className="text-sm text-muted-foreground">{count}</p>}
        />
        {subcategories.length > 0 ? (
          <>
            <nav aria-label="Sous-catégories" className="mt-6">
              <ul className="flex flex-wrap gap-2">
                {subcategories.map((sub) => (
                  <li key={sub.slug}>
                    <a
                      href={`#${sub.slug}`}
                      className="inline-flex h-9 items-center rounded-full bg-card px-4 text-sm font-medium ring-1 ring-border transition-colors hover:bg-muted"
                    >
                      {sub.shortName}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            {subcategories.map((sub) => (
              <section
                key={sub.slug}
                id={sub.slug}
                aria-labelledby={`${sub.slug}-titre`}
                className="mt-10 scroll-mt-24"
              >
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id={`${sub.slug}-titre`} className="text-xl font-semibold">
                    <Link href={`/categories/${sub.slug}`} className="hover:underline">
                      {sub.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-muted-foreground">{sub.description}</p>
                </div>
                <ToolGrid tools={getToolsByCategory(sub.slug)} />
              </section>
            ))}
          </>
        ) : (
          <div className="mt-6">
            <ToolGrid tools={categoryTools} />
          </div>
        )}

        {otherCategories.length > 0 ? (
          <nav aria-labelledby="autres-categories" className="mt-14">
            <h2 id="autres-categories" className="text-lg font-semibold">
              Autres catégories
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {otherCategories.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/categories/${other.slug}`}
                    className="inline-flex items-center rounded-full bg-card px-4 py-2 text-sm font-medium ring-1 ring-border transition-colors hover:bg-muted"
                  >
                    {other.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </ToolBand>
    </>
  );
}
