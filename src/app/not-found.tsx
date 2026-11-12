import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { TOOLS_PATH } from "@/config/navigation";

export const metadata: Metadata = {
  title: "Page introuvable",
};

export default function NotFound() {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <SearchX aria-hidden="true" className="size-7" />
      </span>
      <p className="text-sm font-semibold text-accent-foreground">Erreur 404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Page introuvable</h1>
      <p className="max-w-md text-muted-foreground">
        Cette page n&apos;existe pas ou a été déplacée. Vérifiez l&apos;adresse ou parcourez nos
        outils.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Retour à l&apos;accueil
        </Link>
        <Link href={TOOLS_PATH} className={buttonVariants({ variant: "outline", size: "lg" })}>
          Voir les outils
        </Link>
      </div>
    </Container>
  );
}
