"use client";

import { ThemeScript } from "@/components/layout/theme";
import { Button } from "@/components/ui/button";
import "./globals.css";

/**
 * Dernier recours si le layout racine lui-même échoue : remplace tout le document,
 * d'où les balises <html>/<body>, le CSS et le script de thème inclus ici.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <title>Erreur | DanaTools</title>
      </head>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center font-sans">
        <h1 className="text-3xl font-semibold tracking-tight">Une erreur est survenue</h1>
        <p className="max-w-md text-muted-foreground">
          DanaTools n&apos;a pas pu s&apos;afficher correctement. Veuillez réessayer.
        </p>
        <Button size="lg" onClick={() => retry()}>
          Réessayer
        </Button>
      </body>
    </html>
  );
}
