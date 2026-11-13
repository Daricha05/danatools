"use client";

import { SearchIcon, SearchXIcon } from "lucide-react";
import { useDeferredValue, useId, useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchStatuses, STATUS_CLASSES } from "./status-codes";

const CLASS_STYLES: Record<number, string> = {
  1: "bg-muted text-muted-foreground",
  2: "bg-success-soft text-success",
  3: "bg-accent text-accent-foreground",
  4: "bg-warning-soft text-warning",
  5: "bg-destructive-soft text-destructive",
};

export function StatusReference() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();
  const results = searchStatuses(deferredQuery);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor={searchId} className="text-sm font-medium">
          Rechercher un code ou un mot
        </label>
        <div className="relative max-w-xl">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex. 404, 5xx, redirection, trop de requêtes…"
            autoComplete="off"
            className="h-11 pl-9 text-base md:text-base"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {results.length} code{results.length > 1 ? "s" : ""}
        </p>
      </div>

      {results.length === 0 ? (
        <Empty className="border border-dashed border-border py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle className="text-base">Aucun code ne correspond</EmptyTitle>
            <EmptyDescription>
              Essayez un numéro (404), une classe (5xx) ou un mot (cache).
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        STATUS_CLASSES.map((statusClass) => {
          const items = results.filter((s) => Math.floor(s.code / 100) === statusClass.digit);
          if (items.length === 0) return null;
          return (
            <section key={statusClass.digit} aria-labelledby={`${searchId}-${statusClass.digit}`}>
              <h2 id={`${searchId}-${statusClass.digit}`} className="text-lg font-semibold">
                {statusClass.label}
              </h2>
              <p className="text-sm text-muted-foreground">{statusClass.summary}</p>
              <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
                {items.map((status) => (
                  <li key={status.code} className="flex gap-4 px-4 py-3 sm:px-5">
                    <span
                      className={cn(
                        "h-fit shrink-0 rounded-md px-2 py-0.5 font-mono text-sm font-semibold tabular-nums",
                        CLASS_STYLES[statusClass.digit],
                      )}
                    >
                      {status.code}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{status.name}</p>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {status.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
