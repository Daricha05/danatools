"use client";

import { RotateCcwIcon, TrendingDownIcon } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { FormField } from "@/components/common/form-field";
import { Pane, ResultRow, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNumber, formatPercent, toPlainText } from "@/lib/number";
import { computeMargin, validateMarginInput, type MarginRawInput } from "./margin";

const EMPTY: MarginRawInput = { cost: "", fees: "", price: "", quantity: "" };

const inputClass = "h-11 text-lg tabular-nums md:text-lg";

export function MarginCalculator() {
  const [raw, setRaw] = useState<MarginRawInput>(EMPTY);
  const inputTitleId = useId();
  const resultTitleId = useId();

  const validation = validateMarginInput(raw);
  const result = validation.status === "valid" ? computeMargin(validation.input) : null;
  const quantity = validation.status === "valid" ? validation.input.quantity : 1;
  const loss = result !== null && result.unitMargin < 0;

  const update = (key: keyof MarginRawInput) => (event: ChangeEvent<HTMLInputElement>) =>
    setRaw((current) => ({ ...current, [key]: event.target.value }));

  const rate = (value: number | null) => (value === null ? "Non calculable" : formatPercent(value));

  const summary = result
    ? toPlainText(
        [
          `Coût unitaire : ${formatNumber(result.unitCost)}`,
          `Marge unitaire : ${formatNumber(result.unitMargin)}`,
          `Taux de marge : ${rate(result.markupRate)}`,
          `Taux de marque : ${rate(result.marginRate)}`,
          ...(quantity > 1
            ? [
                `Quantité : ${quantity}`,
                `Coût total : ${formatNumber(result.totalCost)}`,
                `Chiffre d'affaires : ${formatNumber(result.revenue)}`,
                `Marge totale : ${formatNumber(result.totalMargin)}`,
              ]
            : []),
        ].join("\n"),
      )
    : "";

  return (
    <WorkspaceGrid>
      <Pane
        title="Vos prix"
        titleId={inputTitleId}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setRaw(EMPTY)}>
            <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />
            Réinitialiser
          </Button>
        }
      >
        <p className="-mt-2 text-sm text-muted-foreground">
          Saisissez des montants hors taxes, dans la même devise.
        </p>
        <FormField
          label="Prix d'achat ou coût de revient (par unité)"
          error={validation.errors.cost}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex. 80"
              value={raw.cost}
              onChange={update("cost")}
              className={inputClass}
            />
          )}
        </FormField>
        <FormField
          label="Frais par unité (facultatif)"
          hint="Transport, emballage, commission… Ils s'ajoutent au coût."
          error={validation.errors.fees}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={raw.fees}
              onChange={update("fees")}
              className={inputClass}
            />
          )}
        </FormField>
        <FormField label="Prix de vente (par unité)" error={validation.errors.price}>
          {(control) => (
            <Input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex. 100"
              value={raw.price}
              onChange={update("price")}
              className={inputClass}
            />
          )}
        </FormField>
        <FormField
          label="Quantité vendue (facultatif)"
          hint="Pour obtenir aussi le chiffre d'affaires et la marge totale."
          error={validation.errors.quantity}
        >
          {(control) => (
            <Input
              {...control}
              inputMode="numeric"
              autoComplete="off"
              placeholder="1"
              value={raw.quantity}
              onChange={update("quantity")}
              className={`${inputClass} w-36`}
            />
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
            <>
              {loss ? (
                <p className="mb-2 flex items-center gap-2 rounded-lg bg-destructive-soft px-3 py-2 text-sm font-medium text-destructive">
                  <TrendingDownIcon aria-hidden="true" className="size-4 shrink-0" />
                  Vente à perte : le prix de vente est inférieur au coût.
                </p>
              ) : null}
              <dl>
                <ResultRow
                  label={loss ? "Perte par unité" : "Marge par unité"}
                  value={formatNumber(result.unitMargin)}
                  emphasis
                  tone={loss ? "negative" : "default"}
                />
                <ResultRow
                  label="Taux de marge"
                  hint="Marge ÷ coût d'achat"
                  value={rate(result.markupRate)}
                />
                <ResultRow
                  label="Taux de marque"
                  hint="Marge ÷ prix de vente"
                  value={rate(result.marginRate)}
                />
                <ResultRow
                  label="Coût unitaire (frais compris)"
                  value={formatNumber(result.unitCost)}
                />
                {quantity > 1 ? (
                  <>
                    <ResultRow
                      label={`Coût total (× ${quantity})`}
                      value={formatNumber(result.totalCost)}
                    />
                    <ResultRow label="Chiffre d'affaires" value={formatNumber(result.revenue)} />
                    <ResultRow
                      label={loss ? "Perte totale" : "Marge totale"}
                      value={formatNumber(result.totalMargin)}
                      tone={loss ? "negative" : "default"}
                    />
                  </>
                ) : null}
              </dl>
            </>
          ) : (
            <p className="py-6 text-sm leading-relaxed text-muted-foreground">
              Saisissez un coût d&apos;achat et un prix de vente pour obtenir votre marge, votre
              taux de marge et votre taux de marque.
            </p>
          )}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
