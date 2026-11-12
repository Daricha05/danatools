"use client";

import { ArrowLeftRightIcon, TriangleAlertIcon } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { FormField } from "@/components/common/form-field";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { parseDecimal, toPlainText } from "@/lib/number";
import {
  convertAmount,
  crossRate,
  CURRENCIES,
  formatMoney,
  formatRate,
  formatRatesDate,
  isStale,
  type CurrencyCode,
  type ExchangeRates,
} from "./currency";

const MAX_AMOUNT = 1_000_000_000_000_000;

interface CurrencyConverterProps {
  /** Taux du marché, ou `null` si la source est indisponible (mode manuel imposé). */
  rates: ExchangeRates | null;
  attribution: { label: string; url: string };
}

const noSubscription = () => () => {};

export function CurrencyConverter({ rates, attribution }: CurrencyConverterProps) {
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState<CurrencyCode>("EUR");
  const [to, setTo] = useState<CurrencyCode>("MGA");
  const [manual, setManual] = useState(rates === null);
  const [manualRate, setManualRate] = useState("");
  const inputTitleId = useId();
  const resultTitleId = useId();
  const fromId = useId();
  const toId = useId();

  // Âge des taux évalué dans le navigateur uniquement (l'heure du serveur ne compte pas).
  const stale = useSyncExternalStore(
    noSubscription,
    () => (rates ? isStale(rates.updatedAt, Date.now()) : false),
    () => false,
  );

  const parsedAmount = parseDecimal(amount);
  let amountError: string | undefined;
  if (amount.trim() !== "") {
    if (Number.isNaN(parsedAmount)) amountError = "Saisissez un nombre, par exemple 1 250,50.";
    else if (parsedAmount < 0) amountError = "Le montant ne peut pas être négatif.";
    else if (parsedAmount > MAX_AMOUNT) amountError = "Le montant est trop élevé.";
  }

  const parsedManualRate = parseDecimal(manualRate);
  let manualRateError: string | undefined;
  if (manual && manualRate.trim() !== "" && !(parsedManualRate > 0)) {
    manualRateError = "Le taux doit être un nombre strictement positif.";
  }

  const rate = manual
    ? parsedManualRate > 0
      ? parsedManualRate
      : null
    : rates
      ? crossRate(rates.rates, from, to)
      : null;
  const result =
    rate !== null && amount.trim() !== "" && !amountError
      ? convertAmount(parsedAmount, rate)
      : null;

  function swap() {
    setFrom(to);
    setTo(from);
    if (manual && parsedManualRate > 0) setManualRate(formatRate(1 / parsedManualRate));
  }

  const currencyOptions = CURRENCIES.map((currency) => (
    <NativeSelectOption key={currency.code} value={currency.code}>
      {currency.code} — {currency.name}
    </NativeSelectOption>
  ));

  const summary =
    result !== null && rate !== null
      ? toPlainText(
          `${formatMoney(parsedAmount, from)} = ${formatMoney(result, to)} (1 ${from} = ${formatRate(rate)} ${to}${manual ? ", taux saisi manuellement" : rates ? `, taux du ${formatRatesDate(rates.updatedAt)} UTC` : ""})`,
        )
      : "";

  return (
    <WorkspaceGrid>
      <Pane title="Conversion" titleId={inputTitleId}>
        <FormField label="Montant" error={amountError}>
          {(control) => (
            <Input
              {...control}
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-11 text-lg tabular-nums md:text-lg"
            />
          )}
        </FormField>

        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div className="flex flex-col gap-2">
            <label htmlFor={fromId} className="text-sm font-medium">
              De
            </label>
            <NativeSelect
              id={fromId}
              value={from}
              onChange={(event) => setFrom(event.target.value as CurrencyCode)}
              className="w-full [&_select]:h-11"
            >
              {currencyOptions}
            </NativeSelect>
          </div>
          <Button
            variant="outline"
            size="icon-lg"
            onClick={swap}
            aria-label="Inverser les devises"
            className="justify-self-center sm:mb-0.5"
          >
            <ArrowLeftRightIcon aria-hidden="true" className="rotate-90 sm:rotate-0" />
          </Button>
          <div className="flex flex-col gap-2">
            <label htmlFor={toId} className="text-sm font-medium">
              Vers
            </label>
            <NativeSelect
              id={toId}
              value={to}
              onChange={(event) => setTo(event.target.value as CurrencyCode)}
              className="w-full [&_select]:h-11"
            >
              {currencyOptions}
            </NativeSelect>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={manual}
              disabled={rates === null}
              onChange={(event) => {
                const enabled = event.target.checked;
                setManual(enabled);
                // Point de départ : le taux du marché, à ajuster selon votre banque.
                if (enabled && rates && manualRate.trim() === "") {
                  setManualRate(formatRate(crossRate(rates.rates, from, to)));
                }
              }}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              Utiliser mon propre taux
              <span className="block text-xs text-muted-foreground">
                Par exemple le taux de votre banque ou de votre bureau de change.
              </span>
            </span>
          </label>
          {manual ? (
            <FormField label={`Taux : 1 ${from} vaut combien de ${to} ?`} error={manualRateError}>
              {(control) => (
                <Input
                  {...control}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={rates ? formatRate(crossRate(rates.rates, from, to)) : "Ex. 5 000"}
                  value={manualRate}
                  onChange={(event) => setManualRate(event.target.value)}
                  className="h-11 tabular-nums"
                />
              )}
            </FormField>
          ) : null}
        </div>
      </Pane>

      <Pane
        title="Résultat"
        titleId={resultTitleId}
        tone="result"
        actions={summary ? <CopyButton value={summary} size="sm" label="Copier" /> : null}
      >
        {rates === null ? (
          <Alert variant="warning">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertTitle>Taux du marché momentanément indisponibles</AlertTitle>
            <AlertDescription>
              Saisissez le taux de votre choix pour effectuer la conversion. Aucun taux n&apos;est
              affiché tant qu&apos;il ne peut pas être vérifié.
            </AlertDescription>
          </Alert>
        ) : stale && !manual ? (
          <Alert variant="warning">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertTitle>Taux possiblement périmés</AlertTitle>
            <AlertDescription>
              Ces taux datent de plus de 48 heures et peuvent ne plus refléter le marché.
            </AlertDescription>
          </Alert>
        ) : null}

        <div aria-live="polite">
          {result !== null && rate !== null ? (
            <div className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground tabular-nums">
                {formatMoney(parsedAmount, from)} =
              </p>
              <p className="text-3xl font-semibold tracking-tight break-words tabular-nums sm:text-4xl">
                {formatMoney(result, to)}
              </p>
              <p className="mt-3 text-sm tabular-nums">
                1 {from} = {formatRate(rate)} {to}
                <span className="text-muted-foreground">
                  {" "}
                  · 1 {to} = {formatRate(1 / rate)} {from}
                </span>
              </p>
            </div>
          ) : (
            <p className="py-4 text-sm leading-relaxed text-muted-foreground">
              {manual
                ? "Saisissez un montant et votre taux pour obtenir la conversion."
                : "Saisissez un montant pour obtenir la conversion."}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1 border-t border-border/70 pt-4 text-xs leading-relaxed text-muted-foreground">
          {manual ? (
            <p>Conversion calculée avec le taux que vous avez saisi.</p>
          ) : rates ? (
            <p>Taux du {formatRatesDate(rates.updatedAt)} (UTC), mis à jour une fois par jour.</p>
          ) : null}
          <p>
            Taux indicatifs du marché, différents des taux appliqués par les banques et les services
            de paiement.
          </p>
          {rates ? (
            <p>
              Source :{" "}
              <a
                href={attribution.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {attribution.label}
              </a>
            </p>
          ) : null}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
