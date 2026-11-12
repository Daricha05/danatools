import type { Metadata } from "next";
import { ToolExplorer } from "@/components/tools/tool-explorer";
import { siteConfig } from "@/config/site";
import { getCategoriesWithTools, tools } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} — Outils en ligne gratuits, sans inscription` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <ToolExplorer
      tools={tools}
      categories={getCategoriesWithTools()}
      heading={
        <>
          <h1 className="text-[clamp(2.6rem,7.5vw,4.75rem)] leading-[1.03] font-bold tracking-[-0.018em] text-balance">
            Tous vos outils,
            <span className="block">un seul endroit.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-pretty text-hero-muted sm:text-lg">
            Factures, TVA, devises, QR codes… Gratuits, sans inscription et traités dans votre
            navigateur, en ariary comme en euros.
          </p>
        </>
      }
    />
  );
}
