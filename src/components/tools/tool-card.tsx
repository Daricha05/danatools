import { ArrowRightIcon, ClockIcon } from "lucide-react";
import Link from "next/link";
import type { ToolDefinition } from "@/lib/tools/types";
import { cn } from "@/lib/utils";
import { ToolIcon } from "./tool-icon";

/**
 * Carte d'outil. Un outil disponible est entièrement cliquable (lien étendu sur le titre) ;
 * un outil à venir affiche son statut et n'est pas un lien.
 */
export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const available = tool.status === "available";
  const featured = Boolean(tool.featured);

  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl p-6 transition-[translate,box-shadow] duration-300 ease-out",
        featured
          ? "card-dots bg-primary text-primary-foreground shadow-[0_14px_32px_-18px_rgb(109_74_255/0.9)]"
          : "bg-card text-card-foreground ring-1 ring-border",
        available &&
          "hover:-translate-y-1 hover:shadow-[0_18px_36px_-20px_rgb(0_0_0/0.8)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring",
      )}
    >
      {tool.ribbon ? (
        <span className="ribbon-shape absolute top-0 right-6 flex h-14 w-8 justify-center bg-ribbon pt-2 text-[11px] font-bold tracking-wider text-ribbon-foreground [writing-mode:vertical-rl]">
          {tool.ribbon}
        </span>
      ) : null}

      <div className={cn("flex items-center gap-3", tool.ribbon && "pr-10")}>
        <ToolIcon
          name={tool.icon}
          className={cn(
            "size-7 shrink-0",
            featured ? "text-primary-foreground" : "text-accent-foreground",
          )}
        />
        <h3 className="text-lg leading-snug font-semibold">
          {available ? (
            <Link
              href={`/tools/${tool.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {tool.name}
            </Link>
          ) : (
            tool.name
          )}
        </h3>
      </div>

      <p
        className={cn(
          "text-sm leading-relaxed",
          featured ? "text-primary-foreground" : "text-muted-foreground",
        )}
      >
        {tool.description}
      </p>

      <div className="mt-auto pt-1">
        {available ? (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-medium",
              featured ? "text-primary-foreground" : "text-accent-foreground",
            )}
          >
            Ouvrir l&apos;outil
            <ArrowRightIcon className="size-4" />
          </span>
        ) : (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              featured
                ? "bg-primary-hover text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            <ClockIcon aria-hidden="true" className="size-3.5" />
            Bientôt disponible
          </span>
        )}
      </div>
    </article>
  );
}
