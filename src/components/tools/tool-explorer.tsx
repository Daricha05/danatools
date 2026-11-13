"use client";

import { SearchIcon, SearchXIcon, XIcon } from "lucide-react";
import { useDeferredValue, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isInCategory } from "@/lib/tools/registry";
import { searchTools } from "@/lib/tools/search";
import type { ToolCategory, ToolDefinition } from "@/lib/tools/types";
import { PageHero } from "./page-hero";
import { ToolBand, ToolBandPanel } from "./tool-band";
import { ToolGrid } from "./tool-grid";

const ALL = "all";

type SortOrder = "default" | "alpha";

const tabClass =
  "h-12 min-w-0 flex-1 px-1.5 text-sm sm:flex-none sm:px-4 sm:text-[15px] text-foreground/75 sm:min-w-28 data-active:text-accent-foreground after:bg-primary group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-[3px] focus-visible:ring-inset";

interface ToolExplorerProps {
  /** Titre et accroche du hero, rendus côté serveur. */
  heading: ReactNode;
  tools: readonly ToolDefinition[];
  /** Toutes les catégories non vides ; les sous-catégories (`parent`) s'affichent sous leur onglet. */
  categories: readonly ToolCategory[];
  /** `home` pour l'accueil, `compact` pour le catalogue. */
  size?: "home" | "compact";
  /** Titre du panneau. */
  panelTitle?: string;
  /** Propose un tri alphabétique (catalogue). */
  sortable?: boolean;
}

/**
 * Hero avec recherche + panneau d'outils filtrable par catégorie.
 * Recherche, onglets et tri se combinent ; tout est filtré localement, sans requête réseau.
 */
export function ToolExplorer({
  heading,
  tools,
  categories,
  size = "home",
  panelTitle = "Outils",
  sortable = false,
}: ToolExplorerProps) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<string>(ALL);
  const [subTab, setSubTab] = useState<string>(ALL);
  const [sort, setSort] = useState<SortOrder>("default");
  const deferredQuery = useDeferredValue(query);
  const resultsRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const sortId = useId();
  const titleId = useId();

  const topCategories = categories.filter((c) => !c.parent);
  const subcategories = categories.filter((c) => c.parent !== undefined && c.parent === tab);
  // Filtre effectif : la sous-catégorie choisie, sinon l'onglet principal.
  const filter = subTab !== ALL && subcategories.some((c) => c.slug === subTab) ? subTab : tab;

  const results = useMemo(() => {
    const filtered = searchTools(tools, deferredQuery, categories).filter(
      (tool) => filter === ALL || isInCategory(tool, filter, categories),
    );
    return sort === "alpha"
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name, "fr"))
      : filtered;
  }, [tools, categories, deferredQuery, filter, sort]);

  const activeCategory = categories.find((c) => c.slug === filter);
  const countLabel = `${results.length} outil${results.length > 1 ? "s" : ""}`;

  function changeTab(value: string) {
    setTab(value);
    setSubTab(ALL);
  }

  function reset() {
    setQuery("");
    changeTab(ALL);
  }

  const content =
    results.length > 0 ? (
      <ToolGrid tools={results} />
    ) : (
      <Empty className="border border-dashed border-border py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle className="text-base">
            Aucun outil ne correspond à « {query.trim()} »
            {activeCategory ? ` dans ${activeCategory.name}` : ""}
          </EmptyTitle>
          <EmptyDescription>
            Essayez un autre mot-clé, comme facture, TVA ou QR, ou parcourez toutes les catégories.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="lg" onClick={reset}>
            Voir tous les outils
          </Button>
        </EmptyContent>
      </Empty>
    );

  return (
    <>
      <PageHero size={size}>
        {heading}
        <form
          role="search"
          className={size === "home" ? "mt-9 w-full max-w-xl" : "mt-7 w-full max-w-xl"}
          onSubmit={(event) => {
            event.preventDefault();
            resultsRef.current?.scrollIntoView({ block: "start" });
          }}
        >
          <label htmlFor={searchId} className="sr-only">
            Rechercher un outil
          </label>
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={inputRef}
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Facture, TVA, QR code…"
              autoComplete="off"
              enterKeyHint="search"
              className="h-13 rounded-xl border-white/70 bg-card pr-12 pl-12 text-base shadow-[0_10px_30px_-14px_rgb(35_20_90/0.45)] md:text-base dark:border-border dark:bg-card"
            />
            {query ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Effacer la recherche"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                <XIcon aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </form>
      </PageHero>

      <ToolBand ref={resultsRef} id="outils" labelledBy={titleId}>
        <Tabs value={tab} onValueChange={(value) => changeTab(String(value))} className="gap-6">
          <ToolBandPanel
            title={panelTitle}
            titleId={titleId}
            aside={
              <div className="flex items-center gap-3">
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {countLabel}
                </p>
                {sortable ? (
                  <>
                    <label htmlFor={sortId} className="sr-only">
                      Trier les outils
                    </label>
                    <NativeSelect
                      id={sortId}
                      value={sort}
                      onChange={(event) => setSort(event.target.value as SortOrder)}
                    >
                      <NativeSelectOption value="default">Ordre du catalogue</NativeSelectOption>
                      <NativeSelectOption value="alpha">De A à Z</NativeSelectOption>
                    </NativeSelect>
                  </>
                ) : null}
              </div>
            }
          >
            <TabsList
              variant="line"
              aria-label="Catégories d'outils"
              className="mt-3 -mb-px w-full justify-start gap-1 overflow-x-auto sm:gap-0 group-data-horizontal/tabs:h-auto"
            >
              <TabsTrigger value={ALL} className={tabClass}>
                Tous
              </TabsTrigger>
              {topCategories.map((category) => (
                <TabsTrigger key={category.slug} value={category.slug} className={tabClass}>
                  {category.shortName}
                </TabsTrigger>
              ))}
            </TabsList>
          </ToolBandPanel>

          {[ALL, ...topCategories.map((c) => c.slug)].map((value) => (
            <TabsContent key={value} value={value} className="flex flex-col gap-6">
              {value === tab && subcategories.length > 0 ? (
                <SubcategoryFilter
                  label={`Sous-catégories : ${topCategories.find((c) => c.slug === tab)?.name ?? ""}`}
                  options={subcategories}
                  value={filter === tab ? ALL : filter}
                  onChange={setSubTab}
                />
              ) : null}
              {content}
            </TabsContent>
          ))}
        </Tabs>
      </ToolBand>
    </>
  );
}

interface SubcategoryFilterProps {
  label: string;
  options: readonly ToolCategory[];
  value: string;
  onChange: (value: string) => void;
}

const chipClass =
  "inline-flex h-9 flex-none items-center rounded-full px-4 text-sm font-medium ring-1 ring-border transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:ring-primary";

/** Filtre secondaire en pastilles, affiché sous un onglet qui a des sous-catégories. */
function SubcategoryFilter({ label, options, value, onChange }: SubcategoryFilterProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {[{ slug: ALL, shortName: "Tout" }, ...options].map((option) => (
        <button
          key={option.slug}
          type="button"
          aria-pressed={value === option.slug}
          onClick={() => onChange(option.slug)}
          className={chipClass}
        >
          {option.shortName}
        </button>
      ))}
    </div>
  );
}
