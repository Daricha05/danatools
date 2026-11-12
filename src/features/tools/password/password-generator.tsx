"use client";

import { RefreshCwIcon } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  estimateEntropy,
  generatePassword,
  MAX_LENGTH,
  MIN_LENGTH,
  strengthFromEntropy,
  validatePasswordOptions,
  type CharacterSet,
  type PasswordOptions,
  type Strength,
} from "./password";

const SET_LABELS: Record<CharacterSet, string> = {
  lowercase: "Minuscules (a-z)",
  uppercase: "Majuscules (A-Z)",
  digits: "Chiffres (0-9)",
  symbols: "Symboles (!#$%…)",
};

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
  sets: { lowercase: true, uppercase: true, digits: true, symbols: true },
  excludeAmbiguous: false,
};

const STRENGTH_STYLE: Record<Strength, { segments: number; className: string }> = {
  faible: { segments: 1, className: "bg-destructive" },
  moyen: { segments: 2, className: "bg-warning" },
  fort: { segments: 3, className: "bg-success" },
  "très fort": { segments: 4, className: "bg-success" },
};

export function PasswordGenerator() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [lengthInput, setLengthInput] = useState(String(DEFAULT_OPTIONS.length));
  const [password, setPassword] = useState("");
  const outputTitleId = useId();
  const optionsTitleId = useId();
  const rangeId = useId();
  const lengthId = useId();

  const problem = validatePasswordOptions(options);

  const regenerate = useCallback((next: PasswordOptions) => {
    setPassword(validatePasswordOptions(next) ? "" : generatePassword(next));
  }, []);

  // Génération uniquement dans le navigateur (aléa cryptographique local), après le montage :
  // le serveur ne produit ni ne voit jamais de mot de passe.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- première génération côté client uniquement
    regenerate(DEFAULT_OPTIONS);
  }, [regenerate]);

  function apply(next: PasswordOptions) {
    setOptions(next);
    regenerate(next);
  }

  function setLength(value: string) {
    setLengthInput(value);
    const length = Number(value);
    if (Number.isInteger(length)) apply({ ...options, length });
  }

  const bits = problem ? 0 : estimateEntropy(options);
  const strength = strengthFromEntropy(bits);
  const style = STRENGTH_STYLE[strength];

  return (
    <WorkspaceGrid>
      <Pane title="Votre mot de passe" titleId={outputTitleId} tone="result" className="lg:order-2">
        <output
          aria-live="polite"
          className="min-h-20 rounded-xl border border-border bg-card px-4 py-4 font-mono text-xl leading-snug break-all sm:text-2xl"
        >
          {password || (problem ? "" : "…")}
        </output>

        {problem ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {problem}
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={password} disabled={!password} variant="default" size="lg" />
              <Button variant="outline" size="lg" onClick={() => regenerate(options)}>
                <RefreshCwIcon aria-hidden="true" data-icon="inline-start" />
                Générer un autre
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>
                  Robustesse estimée : <strong className="font-semibold">{strength}</strong>
                </span>
                <span className="text-muted-foreground tabular-nums">
                  ≈ {Math.round(bits)} bits
                </span>
              </div>
              <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((segment) => (
                  <span
                    key={segment}
                    className={cn(
                      "h-2 rounded-full",
                      segment <= style.segments ? style.className : "bg-muted",
                    )}
                  />
                ))}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Estimation indicative fondée sur la longueur et les caractères utilisés. Utilisez un
                mot de passe différent pour chaque compte.
              </p>
            </div>
          </>
        )}
      </Pane>

      <Pane title="Options" titleId={optionsTitleId} className="lg:order-1">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={lengthId} className="text-sm font-medium">
              Longueur
            </label>
            <Input
              id={lengthId}
              type="number"
              inputMode="numeric"
              min={MIN_LENGTH}
              max={MAX_LENGTH}
              value={lengthInput}
              onChange={(event) => setLength(event.target.value)}
              className="h-10 w-24 text-center tabular-nums"
            />
          </div>
          <input
            id={rangeId}
            type="range"
            min={8}
            max={64}
            value={Math.min(Math.max(options.length, 8), 64)}
            onChange={(event) => setLength(event.target.value)}
            aria-label="Longueur du mot de passe"
            className="w-full accent-primary"
          />
          <p className="text-xs text-muted-foreground">
            De {MIN_LENGTH} à {MAX_LENGTH} caractères. 16 ou plus est recommandé.
          </p>
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-medium">Caractères inclus</legend>
          {(Object.keys(SET_LABELS) as CharacterSet[]).map((set) => (
            <label key={set} className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={options.sets[set]}
                onChange={(event) =>
                  apply({ ...options, sets: { ...options.sets, [set]: event.target.checked } })
                }
                className="size-4 accent-primary"
              />
              {SET_LABELS[set]}
            </label>
          ))}
          <label className="mt-2 flex cursor-pointer items-start gap-3 border-t border-border pt-4 text-sm">
            <input
              type="checkbox"
              checked={options.excludeAmbiguous}
              onChange={(event) => apply({ ...options, excludeAmbiguous: event.target.checked })}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              Exclure les caractères ambigus
              <span className="block text-xs text-muted-foreground">
                I, l, 1, |, O, 0 et o, faciles à confondre.
              </span>
            </span>
          </label>
        </fieldset>
      </Pane>
    </WorkspaceGrid>
  );
}
