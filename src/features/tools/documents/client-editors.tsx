"use client";

import dynamic from "next/dynamic";

/**
 * L'éditeur est rendu uniquement dans le navigateur : React Hook Form génère les identifiants
 * des lignes avec `crypto.randomUUID()` pendant le rendu, ce que le prérendu statique refuse,
 * et l'éditeur n'apporte rien au référencement (le contenu de la page est rendu côté serveur).
 */
function EditorPlaceholder() {
  return (
    <div
      role="status"
      aria-label="Chargement de l'éditeur"
      className="grid min-h-[60rem] gap-6 lg:grid-cols-2"
    >
      <div className="animate-pulse rounded-2xl border border-border bg-card" />
      <div className="hidden animate-pulse rounded-2xl border border-border bg-card lg:block" />
    </div>
  );
}

export const InvoiceGeneratorClient = dynamic(
  () => import("./document-editor").then((m) => m.InvoiceGenerator),
  { ssr: false, loading: EditorPlaceholder },
);

export const QuoteGeneratorClient = dynamic(
  () => import("./document-editor").then((m) => m.QuoteGenerator),
  { ssr: false, loading: EditorPlaceholder },
);
