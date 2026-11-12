"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Erreur inattendue dans une page. Aucun détail technique n'est affiché ni journalisé côté
 * navigateur : les erreurs serveur sont tracées par l'hébergeur via `error.digest`.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-destructive-soft text-destructive">
        <TriangleAlert aria-hidden="true" className="size-7" />
      </span>
      <h1 className="text-3xl font-semibold tracking-tight">Une erreur est survenue</h1>
      <p className="max-w-md text-muted-foreground">
        Un problème inattendu a empêché l&apos;affichage de cette page. Vous pouvez réessayer ou
        revenir à l&apos;accueil.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={() => retry()}>
          Réessayer
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Retour à l&apos;accueil
        </Link>
      </div>
    </Container>
  );
}
