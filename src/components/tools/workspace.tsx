import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Disposition d'un outil : formulaire puis résultat, côte à côte à partir de `lg`. */
export function WorkspaceGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start", className)}>
      {children}
    </div>
  );
}

interface PaneProps {
  title: string;
  titleId: string;
  children: ReactNode;
  /** Actions affichées à droite du titre (copier, réinitialiser…). */
  actions?: ReactNode;
  /** Mise en avant du panneau de résultat. */
  tone?: "default" | "result";
  className?: string;
}

/** Panneau d'outil titré (zone de saisie ou de résultat). */
export function Pane({
  title,
  titleId,
  children,
  actions,
  tone = "default",
  className,
}: PaneProps) {
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-5 rounded-2xl border p-5 sm:p-6",
        tone === "result"
          ? "border-primary/25 bg-accent/40 shadow-[0_16px_40px_-28px_rgb(109_74_255/0.55)]"
          : "border-border bg-card shadow-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

interface ResultRowProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  /** Valeur principale du calcul, affichée en grand. */
  emphasis?: boolean;
  tone?: "default" | "negative";
}

/** Ligne de résultat (à placer dans un <dl>). Chiffres tabulaires pour l'alignement. */
export function ResultRow({ label, value, hint, emphasis, tone = "default" }: ResultRowProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 py-3 last:border-b-0",
        emphasis && "py-4",
      )}
    >
      <dt className="flex flex-col">
        <span className={cn("text-sm", emphasis ? "font-semibold" : "text-muted-foreground")}>
          {label}
        </span>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </dt>
      <dd
        className={cn(
          "font-semibold tabular-nums",
          emphasis ? "text-3xl tracking-tight" : "text-lg",
          tone === "negative" && "text-destructive",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
