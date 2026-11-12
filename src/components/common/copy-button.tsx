"use client";

import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type CopyStatus = "idle" | "copied" | "error";

export interface CopyButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "onClick" | "children" | "value"
> {
  /** Texte à copier, ou fonction qui le calcule au moment du clic. */
  value: string | (() => string);
  label?: string;
  copiedLabel?: string;
}

const RESET_DELAY_MS = 2000;

/**
 * Copie un texte dans le presse-papiers. Le résultat est annoncé aux lecteurs d'écran.
 * Le contenu copié n'est ni journalisé ni transmis.
 */
export function CopyButton({
  value,
  label = "Copier",
  copiedLabel = "Copié",
  variant = "outline",
  ...props
}: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    clearTimeout(timer.current);
    try {
      const text = typeof value === "function" ? value() : value;
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    timer.current = setTimeout(() => setStatus("idle"), RESET_DELAY_MS);
  }

  const Icon = status === "copied" ? CheckIcon : status === "error" ? XIcon : CopyIcon;
  const text = status === "copied" ? copiedLabel : status === "error" ? "Échec de la copie" : label;

  return (
    <Button variant={variant} onClick={handleClick} {...props}>
      <Icon aria-hidden="true" data-icon="inline-start" />
      <span aria-live="polite">{text}</span>
    </Button>
  );
}
