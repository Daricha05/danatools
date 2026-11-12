"use client";

import { RotateCcwIcon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { FormField } from "@/components/common/form-field";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, ResultRow, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNumber, formatPercent, parseDecimal, toPlainText } from "@/lib/number";
import { computeVat, validateVatInput, type VatMode } from "./vat";

const MODES = [
  { value: "ht-to-ttc", label: "Hors taxes (HT)" },
  { value: "ttc-to-ht", label: "Toutes taxes (TTC)" },
] as const;

const RATE_PRESETS = ["20", "10", "5,5", "2,1", "0"];
const DEFAULT_RATE = "20";

export function VatCalculator() {
  const [mode, setMode] = useState<VatMode>("ht-to-ttc");
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState(DEFAULT_RATE);
  const inputTitleId = useId();
  const resultTitleId = useId();

  const validation = validateVatInput(amount, rate);
  const result =
    validation.status === "valid" ? computeVat(validation.amount, validation.rate, mode) : null;
  const rateLabel = validation.status === "valid" ? formatPercent(validation.rate) : "";

  const summary = result
    ? toPlainText(
        [
          `Montant HT : ${formatNumber(result.ht)}`,
          `TVA (${rateLabel}) : ${formatNumber(result.vat)}`,
          `Montant TTC : ${formatNumber(result.ttc)}`,
        ].join("\n"),
      )
    : "";

  function reset() {
    setMode("ht-to-ttc");
    setAmount("");
    setRate(DEFAULT_RATE);
  }

  return (
    <WorkspaceGrid>
      <Pane
        title="Votre montant"
        titleId={inputTitleId}
        actions={
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />
            Réinitialiser
          </Button>
        }
      >
        <SegmentedControl
          legend="Le montant que vous connaissez est"
          value={mode}
          options={MODES}
          onChange={setMode}
        />

        <FormField
          label={mode === "ht-to-ttc" ? "Montant hors taxes" : "Montant toutes taxes comprises"}
          hint="Dans la devise de votre choix : ariary, euro, dollar…"
          error={validation.errors.amount}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex. 1 250,50"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-11 text-lg tabular-nums md:text-lg"
            />
          )}
        </FormField>

        <FormField
          label="Taux de TVA"
          hint="20 % est le taux normal de TVA à Madagascar et en France. Vérifiez le taux qui s'applique à votre activité."
          error={validation.errors.rate}
        >
          {(control) => (
            <div className="flex flex-col gap-3">
              <div className="relative w-36">
                <Input
                  {...control}
                  inputMode="decimal"
                  autoComplete="off"
                  value={rate}
                  onChange={(event) => setRate(event.target.value)}
                  className="h-11 pr-9 text-lg tabular-nums md:text-lg"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                >
                  %
                </span>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Taux courants">
                {RATE_PRESETS.map((preset) => {
                  const active = parseDecimal(preset) === parseDecimal(rate);
                  return (
                    <Button
                      key={preset}
                      variant={active ? "default" : "outline"}
                      size="sm"
                      aria-pressed={active}
                      onClick={() => setRate(preset)}
                      className="min-w-14 tabular-nums"
                    >
                      {preset} %
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
        </FormField>
      </Pane>

      <Pane
        title="Résultat"
        titleId={resultTitleId}
        tone="result"
        actions={result ? <CopyButton value={summary} size="sm" label="Copier le détail" /> : null}
      >
        <div aria-live="polite">
          {result ? (
            <dl>
              <ResultRow
                label="Montant HT"
                value={formatNumber(result.ht)}
                emphasis={mode === "ttc-to-ht"}
              />
              <ResultRow label={`TVA (${rateLabel})`} value={formatNumber(result.vat)} />
              <ResultRow
                label="Montant TTC"
                value={formatNumber(result.ttc)}
                emphasis={mode === "ht-to-ttc"}
              />
            </dl>
          ) : (
            <p className="py-6 text-sm leading-relaxed text-muted-foreground">
              Saisissez un montant pour obtenir le détail hors taxes, TVA et toutes taxes comprises.
              Le calcul se met à jour à chaque saisie.
            </p>
          )}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
