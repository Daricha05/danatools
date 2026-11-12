"use client";

import { DownloadIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { downloadBlob } from "@/lib/download";

export interface DownloadButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "onClick" | "children"
> {
  /** Nom du fichier proposé au téléchargement (ex. `facture-2026-001.pdf`). */
  filename: string;
  /**
   * Produit le contenu au moment du clic. Peut être asynchrone, ce qui permet de charger
   * à la demande une bibliothèque lourde (ex. jsPDF).
   */
  getContent: () => Blob | Promise<Blob>;
  label?: string;
}

/** Déclenche le téléchargement d'un fichier généré localement dans le navigateur. */
export function DownloadButton({
  filename,
  getContent,
  label = "Télécharger",
  disabled,
  ...props
}: DownloadButtonProps) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setPending(true);
    setFailed(false);
    try {
      downloadBlob(await getContent(), filename);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <Button onClick={handleClick} disabled={disabled || pending} aria-busy={pending} {...props}>
        {pending ? (
          <Spinner aria-hidden="true" role="presentation" data-icon="inline-start" />
        ) : (
          <DownloadIcon aria-hidden="true" data-icon="inline-start" />
        )}
        {label}
      </Button>
      <span aria-live="polite" className="text-sm text-destructive">
        {failed ? "Le fichier n'a pas pu être généré. Réessayez." : null}
      </span>
    </span>
  );
}
