import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Pictogramme DanaTools : une grille d'outils. Synchronisé avec `src/app/icon.svg`. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="8" fill="#6D4AFF" />
      <rect x="8" y="8" width="7" height="7" rx="2" fill="#FFFFFF" />
      <rect x="17" y="8" width="7" height="7" rx="2" fill="#FFFFFF" fillOpacity="0.6" />
      <rect x="8" y="17" width="7" height="7" rx="2" fill="#FFFFFF" fillOpacity="0.6" />
      <rect x="17" y="17" width="7" height="7" rx="2" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 rounded-lg text-lg font-bold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      <span>{siteConfig.name}</span>
    </Link>
  );
}
