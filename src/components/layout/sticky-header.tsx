"use client";

import { useSyncExternalStore, type ReactNode } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const isScrolled = () => window.scrollY > 8;
const isScrolledOnServer = () => false;

/**
 * En-tête collant : transparent en haut de page (il laisse voir le hero),
 * puis opaque avec une bordure dès que la page défile.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, isScrolled, isScrolledOnServer);

  return (
    <header
      data-scrolled={scrolled}
      className="sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-200 data-[scrolled=true]:border-border data-[scrolled=true]:bg-card/90 data-[scrolled=true]:backdrop-blur-md"
    >
      {children}
    </header>
  );
}
