import type { Metadata } from "next";
import { JsonLd } from "@/components/common/json-ld";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { ToolExplorer } from "@/components/tools/tool-explorer";
import { siteConfig } from "@/config/site";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";
import { getCategoriesWithTools, tools } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "Tous les outils en ligne gratuits",
  description:
    "Le catalogue DanaTools : factures, devis, TVA, marge, devises, QR code, JSON et mots de passe. Gratuits, sans inscription.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: "Accueil", path: "/" },
            { name: "Outils", path: "/tools" },
          ],
          siteConfig.url,
        )}
      />
      <ToolExplorer
        size="compact"
        sortable
        panelTitle="Catalogue"
        tools={tools}
        categories={getCategoriesWithTools()}
        heading={
          <>
            <PageBreadcrumb
              tone="hero"
              items={[{ label: "Accueil", href: "/" }, { label: "Outils" }]}
            />
            <h1 className="mt-5 text-[clamp(2.2rem,5.5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.018em] text-balance">
              Tous les outils
            </h1>
            <p className="mt-4 max-w-xl text-base text-pretty text-hero-muted sm:text-lg">
              Cherchez par nom ou par usage, ou filtrez par catégorie. Chaque outil est gratuit et
              sans inscription.
            </p>
          </>
        }
      />
    </>
  );
}
