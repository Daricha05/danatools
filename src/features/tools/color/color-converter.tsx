"use client";

import { CircleCheckIcon, CircleXIcon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Input } from "@/components/ui/input";
import { contrastRatio } from "@/lib/color";
import { formatNumber } from "@/lib/number";
import {
  parseColor,
  toHex,
  toHslString,
  toOklchString,
  toOpaqueHex,
  toRgbString,
  type Rgba,
} from "./color";

const DEFAULT_COLOR = "#6d4aff";

function ContrastCheck({
  color,
  background,
  label,
}: {
  color: Rgba;
  background: string;
  label: string;
}) {
  const ratio = contrastRatio(toOpaqueHex(color), background);
  const levels = [
    { name: "AA texte normal", threshold: 4.5 },
    { name: "AA grand texte", threshold: 3 },
    { name: "AAA texte normal", threshold: 7 },
  ];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
      <div
        className="flex h-14 items-center justify-center rounded-lg text-lg font-semibold"
        style={{ backgroundColor: background, color: toOpaqueHex(color) }}
      >
        Texte d&apos;exemple
      </div>
      <p className="text-sm">
        {label} : <strong className="tabular-nums">{formatNumber(ratio, 2)}:1</strong>
      </p>
      <ul className="flex flex-col gap-1 text-xs">
        {levels.map((level) => {
          const pass = ratio >= level.threshold;
          return (
            <li
              key={level.name}
              className={
                pass
                  ? "flex items-center gap-1.5 text-success"
                  : "flex items-center gap-1.5 text-destructive"
              }
            >
              {pass ? (
                <CircleCheckIcon aria-hidden="true" className="size-3.5" />
              ) : (
                <CircleXIcon aria-hidden="true" className="size-3.5" />
              )}
              {level.name} ({level.threshold}:1) : {pass ? "conforme" : "insuffisant"}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ColorConverter() {
  const [input, setInput] = useState(DEFAULT_COLOR);
  const [lastValid, setLastValid] = useState<Rgba>(parseColor(DEFAULT_COLOR)!);
  const inputId = useId();
  const pickerId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const parsed = parseColor(input);
  const color = parsed ?? lastValid;

  function update(value: string) {
    setInput(value);
    const next = parseColor(value);
    if (next) setLastValid(next);
  }

  const formats = [
    { label: "HEX", value: toHex(color) },
    { label: "RGB", value: toRgbString(color) },
    { label: "HSL", value: toHslString(color) },
    { label: "OKLCH", value: toOklchString(color) },
  ];

  return (
    <WorkspaceGrid>
      <Pane title="Couleur" titleId={inputTitleId}>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            Couleur au format HEX, RGB ou HSL
          </label>
          <div className="flex gap-3">
            <Input
              id={inputId}
              value={input}
              onChange={(event) => update(event.target.value)}
              spellCheck={false}
              autoComplete="off"
              aria-invalid={!parsed ? true : undefined}
              aria-describedby={!parsed ? `${inputId}-erreur` : undefined}
              className="h-11 flex-1 font-mono text-base md:text-base"
            />
            <label htmlFor={pickerId} className="sr-only">
              Choisir la couleur dans le sélecteur
            </label>
            <input
              id={pickerId}
              type="color"
              value={toOpaqueHex(color)}
              onChange={(event) => update(event.target.value)}
              className="h-11 w-14 cursor-pointer rounded-lg border border-input bg-card p-1"
            />
          </div>
          {!parsed ? (
            <p id={`${inputId}-erreur`} className="text-sm text-destructive">
              Format non reconnu. Exemples : #6d4aff, rgb(109 74 255), hsl(252 100% 65%).
            </p>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className="h-40 rounded-2xl border border-border bg-[conic-gradient(#e2e8f0_25%,transparent_0_50%,#e2e8f0_0_75%,transparent_0)] bg-[length:16px_16px]"
        >
          <div className="size-full rounded-2xl" style={{ backgroundColor: toRgbString(color) }} />
        </div>
      </Pane>

      <Pane title="Conversions" titleId={resultTitleId} tone="result">
        <dl className="flex flex-col gap-3" aria-live="polite">
          {formats.map((format) => (
            <div
              key={format.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3"
            >
              <dt className="w-16 shrink-0 text-sm font-semibold">{format.label}</dt>
              <dd className="min-w-0 flex-1 font-mono text-sm break-all">{format.value}</dd>
              <CopyButton
                value={format.value}
                size="sm"
                variant="ghost"
                aria-label={`Copier la valeur ${format.label}`}
              />
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">Contraste du texte (WCAG)</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <ContrastCheck color={color} background="#ffffff" label="Sur fond blanc" />
            <ContrastCheck color={color} background="#000000" label="Sur fond noir" />
          </div>
          {color.a < 1 ? (
            <p className="text-xs text-muted-foreground">
              Contraste calculé sans tenir compte de la transparence.
            </p>
          ) : null}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
