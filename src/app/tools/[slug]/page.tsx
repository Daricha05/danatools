import { ClockIcon, ShieldCheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common/json-ld";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/tools/page-hero";
import { ToolBand } from "@/components/tools/tool-band";
import { ToolContentSections } from "@/components/tools/tool-content";
import { ToolGrid } from "@/components/tools/tool-grid";
import { ToolIcon } from "@/components/tools/tool-icon";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { toolWorkspaces } from "@/features/tools/workspaces";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/structured-data";
import { getToolContent } from "@/features/tools/content";
import { getCategoryBySlug, getRelatedTools, getToolBySlug, tools } from "@/lib/tools/registry";

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  const available = tool.status === "available";
  return {
    title: available ? `${tool.name} gratuit en ligne` : `${tool.name} (bientôt disponible)`,
    description: tool.description,
    alternates: { canonical: `/tools/${tool.slug}` },
    // Une page d'outil non livré ne doit pas être indexée : elle n'apporte pas encore de service.
    robots: available ? undefined : { index: false, follow: true },
  };
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const category = getCategoryBySlug(tool.category);
  const parentCategory = category?.parent ? getCategoryBySlug(category.parent) : undefined;
  const content = getToolContent(tool.slug);
  const related = getRelatedTools(tool, 3);
  const Workspace = tool.status === "available" ? toolWorkspaces[tool.slug] : undefined;

  const crumbs = [
    { name: "Accueil", path: "/" },
    { name: "Outils", path: "/tools" },
    ...(parentCategory
      ? [{ name: parentCategory.name, path: `/categories/${parentCategory.slug}` }]
      : []),
    ...(category ? [{ name: category.name, path: `/categories/${category.slug}` }] : []),
    { name: tool.name, path: `/tools/${tool.slug}` },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs, siteConfig.url)} />
      {content && content.faq.length > 0 ? <JsonLd data={faqJsonLd(content.faq)} /> : null}

      <PageHero align="start" overlap={false}>
        <PageBreadcrumb
          tone="hero"
          items={crumbs.map((crumb, index) =>
            index === crumbs.length - 1
              ? { label: crumb.name }
              : { label: crumb.name, href: crumb.path },
          )}
        />
        <div className="mt-6 flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_rgb(109_74_255/0.9)]">
            <ToolIcon name={tool.icon} className="size-6" />
          </span>
          <h1 className="text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.018em] text-balance">
            {tool.name}
          </h1>
        </div>
        <p className="mt-4 max-w-2xl text-base text-pretty text-hero-muted sm:text-lg">
          {tool.description}
        </p>
      </PageHero>

      <Container className="py-12 sm:py-16">
        {Workspace ? (
          <>
            <Workspace />
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheckIcon aria-hidden="true" className="size-4 shrink-0" />
              Vos données sont traitées dans votre navigateur et ne sont envoyées à aucun serveur.
            </p>
          </>
        ) : (
          <section
            aria-labelledby="statut-outil"
            className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <ClockIcon aria-hidden="true" className="size-6" />
            </span>
            <h2 id="statut-outil" className="text-xl font-semibold">
              Cet outil arrive bientôt
            </h2>
            <p className="max-w-md leading-relaxed text-muted-foreground">
              Le {tool.name.charAt(0).toLowerCase() + tool.name.slice(1)} est en cours de
              développement. Il sera gratuit, sans inscription, et fonctionnera directement dans
              votre navigateur.
            </p>
            <Link href="/tools" className={buttonVariants({ size: "lg" })}>
              Voir tous les outils
            </Link>
          </section>
        )}

        {content ? (
          <div className="mt-16">
            <ToolContentSections content={content} />
          </div>
        ) : null}
      </Container>

      {related.length > 0 ? (
        <ToolBand overlap={false} labelledBy="outils-connexes">
          <h2 id="outils-connexes" className="text-2xl font-bold tracking-tight sm:text-3xl">
            Outils connexes
          </h2>
          <div className="mt-6">
            <ToolGrid tools={related} />
          </div>
        </ToolBand>
      ) : null}
    </>
  );
}
