import type { ReactNode, Ref } from "react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

interface ToolBandProps {
  children: ReactNode;
  id?: string;
  labelledBy?: string;
  /** Le contenu remonte pour chevaucher le bas du hero qui précède. */
  overlap?: boolean;
  ref?: Ref<HTMLElement>;
  className?: string;
}

/**
 * Bande anthracite de la maquette, toujours sombre (même en thème clair) :
 * elle porte le panneau « Outils » et les cartes d'outils.
 */
export function ToolBand({
  children,
  id,
  labelledBy,
  overlap = true,
  ref,
  className,
}: ToolBandProps) {
  return (
    <section
      ref={ref}
      id={id}
      data-theme="dark"
      aria-labelledby={labelledBy}
      className={cn(
        "band-charcoal scroll-mt-20 bg-background pb-24 text-foreground [color-scheme:dark]",
        !overlap && "pt-16",
        className,
      )}
    >
      <Container className={cn(overlap && "relative -mt-14 sm:-mt-16")}>{children}</Container>
    </section>
  );
}

interface ToolBandPanelProps {
  title: ReactNode;
  titleId: string;
  /** Contenu à droite du titre (compteur, tri…). */
  aside?: ReactNode;
  /** Contenu sous le titre (onglets…). */
  children?: ReactNode;
  as?: "h1" | "h2";
}

/** En-tête du panneau sombre : titre, compléments et éventuels onglets. */
export function ToolBandPanel({ title, titleId, aside, children, as = "h2" }: ToolBandPanelProps) {
  const Heading = as;
  return (
    <div
      className={cn(
        "animate-in rounded-2xl bg-card px-5 pt-6 shadow-[0_24px_48px_-28px_rgb(8_10_30/0.9)] ring-1 ring-border duration-700 ease-out slide-in-from-bottom-6 sm:px-8 sm:pt-7",
        !children && "pb-6 sm:pb-7",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <Heading id={titleId} className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </div>
  );
}
