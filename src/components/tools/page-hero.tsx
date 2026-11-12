import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  children: ReactNode;
  /** `home` : grand hero de l'accueil ; `compact` : en-tête des pages internes. */
  size?: "home" | "compact";
  align?: "center" | "start";
  /** Réserve l'espace où le panneau de la bande sombre vient chevaucher le hero. */
  overlap?: boolean;
  className?: string;
}

/**
 * Hero en dégradé granuleux (rose-lavande → pervenche), glissé sous l'en-tête transparent.
 * Monde visuel de l'accueil, réutilisé en version compacte sur les pages internes.
 */
export function PageHero({
  children,
  size = "compact",
  align = "center",
  overlap = true,
  className,
}: PageHeroProps) {
  return (
    <section className="hero-surface hero-grain relative -mt-16 overflow-hidden pt-16 text-hero-foreground">
      <Container
        className={cn(
          "relative z-10 flex flex-col",
          align === "center" ? "items-center text-center" : "items-start",
          size === "home" ? "pt-14 sm:pt-20" : "pt-8 sm:pt-12",
          overlap ? (size === "home" ? "pb-28 sm:pb-36" : "pb-24 sm:pb-28") : "pb-12 sm:pb-16",
          className,
        )}
      >
        {children}
      </Container>
    </section>
  );
}
