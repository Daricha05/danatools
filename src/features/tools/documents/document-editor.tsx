"use client";

import {
  FileOutputIcon,
  ImagePlusIcon,
  PlusIcon,
  PrinterIcon,
  RotateCcwIcon,
  Trash2Icon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useDeferredValue, useEffect, useId, useState, type ReactNode } from "react";
import {
  FormProvider,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
  type FieldErrors,
  type FieldPath,
} from "react-hook-form";
import { FormField } from "@/components/common/form-field";
import { Pane } from "@/components/tools/workspace";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { CURRENCIES } from "@/features/tools/currency/currency";
import { downloadBlob } from "@/lib/download";
import { formatNumber } from "@/lib/number";
import { DocumentPreview } from "./document-preview";
import { documentFilename } from "./format";
import { zodFormResolver } from "./form-resolver";
import {
  dateDefaults,
  documentSchema,
  EMPTY_LINE,
  emptyDocument,
  toBusinessDocument,
  type DocumentFormValues,
  type DocumentKind,
} from "./model";
import { handOffQuote, loadSeller, saveSeller, takeQuoteHandOff } from "./storage";
import { computeTotals } from "./totals";

const MAX_LOGO_BYTES = 1_000_000;

type Name = FieldPath<DocumentFormValues>;

interface FieldOptions {
  hint?: ReactNode;
  type?: "text" | "email" | "tel" | "date";
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  inputMode?: "decimal" | "text";
  required?: boolean;
  className?: string;
}

/** Champ texte relié au formulaire (libellé, aide, erreur et accessibilité). */
function Field({
  name,
  label,
  options = {},
}: {
  name: Name;
  label: string;
  options?: FieldOptions;
}) {
  const { register, getFieldState, formState } = useFormContext<DocumentFormValues>();
  const error = getFieldState(name, formState).error?.message;
  const labelNode = options.required ? (
    <>
      {label}
      <span aria-hidden="true" className="text-destructive">
        *
      </span>
    </>
  ) : (
    label
  );
  return (
    <FormField label={labelNode} hint={options.hint} error={error} className={options.className}>
      {(control) =>
        options.multiline ? (
          <Textarea
            {...control}
            {...register(name)}
            aria-required={options.required || undefined}
            rows={options.rows ?? 3}
            placeholder={options.placeholder}
            className="field-sizing-fixed resize-y"
          />
        ) : (
          <Input
            {...control}
            {...register(name)}
            aria-required={options.required || undefined}
            type={options.type ?? "text"}
            inputMode={options.inputMode}
            placeholder={options.placeholder}
            autoComplete="off"
            className="h-10 tabular-nums"
          />
        )
      }
    </FormField>
  );
}

function LineItemsEditor({ lineTotals }: { lineTotals: string[] }) {
  const { control } = useFormContext<DocumentFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "lines" });

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => (
        <fieldset
          key={field.id}
          className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <legend className="text-sm font-semibold">Ligne {index + 1}</legend>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => remove(index)}
              disabled={fields.length === 1}
              aria-label={`Supprimer la ligne ${index + 1}`}
            >
              <Trash2Icon aria-hidden="true" />
            </Button>
          </div>
          <Field
            name={`lines.${index}.description`}
            label="Désignation"
            options={{
              multiline: true,
              rows: 2,
              required: true,
              placeholder: "Prestation ou produit",
            }}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field
              name={`lines.${index}.quantity`}
              label="Quantité"
              options={{ inputMode: "decimal", required: true }}
            />
            <Field
              name={`lines.${index}.unitPrice`}
              label="Prix unit. HT"
              options={{ inputMode: "decimal", required: true }}
            />
            <Field
              name={`lines.${index}.discountPercent`}
              label="Remise (%)"
              options={{ inputMode: "decimal", placeholder: "0" }}
            />
            <Field
              name={`lines.${index}.taxRate`}
              label="TVA (%)"
              options={{ inputMode: "decimal", placeholder: "0" }}
            />
          </div>
          <p className="text-right text-sm text-muted-foreground tabular-nums">
            Total HT de la ligne :{" "}
            <span className="font-semibold text-foreground">{lineTotals[index]}</span>
          </p>
        </fieldset>
      ))}
      <Button
        variant="outline"
        size="lg"
        onClick={() => append({ ...EMPTY_LINE })}
        className="self-start"
      >
        <PlusIcon aria-hidden="true" data-icon="inline-start" />
        Ajouter une ligne
      </Button>
    </div>
  );
}

/** Nombre de champs en erreur (erreurs imbriquées comprises). */
function countErrors(errors: FieldErrors): number {
  return Object.values(errors).reduce<number>((total, value) => {
    if (!value || typeof value !== "object") return total;
    if ("message" in value && typeof value.message === "string") return total + 1;
    return total + countErrors(value as FieldErrors);
  }, 0);
}

export function DocumentEditor({ kind }: { kind: DocumentKind }) {
  const router = useRouter();
  const isInvoice = kind === "invoice";
  const form = useForm<DocumentFormValues>({
    defaultValues: emptyDocument(kind),
    resolver: zodFormResolver(documentSchema),
    mode: "onTouched",
  });
  const { control, handleSubmit, reset, setValue, getValues, formState } = form;
  const watched = useWatch({ control }) as DocumentFormValues;
  const deferred = useDeferredValue(watched);
  const [logo, setLogo] = useState<string>();
  const [logoError, setLogoError] = useState<string>();
  const [rememberSeller, setRememberSeller] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generationFailed, setGenerationFailed] = useState(false);
  const formId = useId();
  const ids = useId();
  const logoInputId = useId();

  // Valeurs dépendant du navigateur (date du jour, stockage local) : appliquées après le montage.
  useEffect(() => {
    const defaults = dateDefaults(kind, new Date());
    const storedSeller = loadSeller();
    const quote = kind === "invoice" ? takeQuoteHandOff() : null;
    if (quote) {
      reset({ ...quote, kind: "invoice", deposit: "", ...defaults });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage du navigateur après le montage
      setNotice(
        `Facture préremplie à partir du devis ${quote.number || ""}. Vérifiez le numéro, les dates et les conditions.`,
      );
    } else {
      setValue("issueDate", defaults.issueDate);
      setValue("dueDate", defaults.dueDate);
      setValue("number", defaults.number);
      if (storedSeller) setValue("seller", storedSeller);
    }
    if (storedSeller) setRememberSeller(true);
  }, [kind, reset, setValue]);

  const doc = toBusinessDocument(deferred, logo);
  const totals = computeTotals(doc);
  const lineTotals = totals.lines.map((line) => formatNumber(line.net, totals.decimals));

  const errorCount = formState.submitCount > 0 ? countErrors(formState.errors) : 0;

  async function onValid(values: DocumentFormValues) {
    setGenerating(true);
    setGenerationFailed(false);
    try {
      const { buildDocumentPdfBlob } = await import("./pdf");
      downloadBlob(
        buildDocumentPdfBlob(toBusinessDocument(values, logo)),
        documentFilename(values),
      );
      if (rememberSeller) saveSeller(values.seller);
    } catch {
      setGenerationFailed(true);
    } finally {
      setGenerating(false);
    }
  }

  function onLogoChange(file: File | undefined) {
    setLogoError(undefined);
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setLogoError("Choisissez une image PNG ou JPEG.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("L'image dépasse 1 Mo : choisissez un fichier plus léger.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => setLogoError("L'image n'a pas pu être lue.");
    reader.readAsDataURL(file);
  }

  function toggleRemember(enabled: boolean) {
    setRememberSeller(enabled);
    saveSeller(enabled ? getValues("seller") : null);
  }

  function resetAll() {
    if (!window.confirm("Effacer toutes les informations saisies ?")) return;
    const defaults = dateDefaults(kind, new Date());
    const storedSeller = rememberSeller ? loadSeller() : null;
    reset({
      ...emptyDocument(kind),
      ...defaults,
      ...(storedSeller ? { seller: storedSeller } : {}),
    });
    setLogo(undefined);
    setNotice(null);
  }

  function convertToInvoice() {
    handOffQuote(getValues());
    router.push("/tools/generateur-facture");
  }

  return (
    <FormProvider {...form}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <form
          id={formId}
          noValidate
          onSubmit={handleSubmit(onValid)}
          className="flex min-w-0 flex-col gap-6"
          aria-label={isInvoice ? "Informations de la facture" : "Informations du devis"}
        >
          {notice ? (
            <Alert variant="info" role="status">
              <FileOutputIcon aria-hidden="true" />
              <AlertTitle>Devis repris</AlertTitle>
              <AlertDescription>{notice}</AlertDescription>
            </Alert>
          ) : null}

          <Pane title="Vos coordonnées" titleId={`${ids}-vendeur`}>
            <Field name="seller.name" label="Nom ou raison sociale" options={{ required: true }} />
            <Field name="seller.address" label="Adresse" options={{ multiline: true, rows: 2 }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="seller.email" label="E-mail" options={{ type: "email" }} />
              <Field name="seller.phone" label="Téléphone" options={{ type: "tel" }} />
            </div>
            <Field
              name="seller.taxId"
              label="Identifiants légaux"
              options={{ hint: "NIF, STAT, RCS, SIRET, numéro de TVA… selon votre pays." }}
            />
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Logo (facultatif)</span>
              {logo ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- image locale choisie par l'utilisateur */}
                  <img
                    src={logo}
                    alt="Votre logo"
                    className="h-12 max-w-32 rounded border border-border bg-white object-contain p-1"
                  />
                  <Button variant="ghost" size="sm" onClick={() => setLogo(undefined)}>
                    <XIcon aria-hidden="true" data-icon="inline-start" />
                    Retirer
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor={logoInputId}
                  className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2.5 text-sm hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <ImagePlusIcon aria-hidden="true" className="size-4" />
                  Ajouter un logo (PNG ou JPEG, 1 Mo max.)
                  <input
                    id={logoInputId}
                    type="file"
                    accept="image/png,image/jpeg"
                    className="sr-only"
                    onChange={(event) => {
                      onLogoChange(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </label>
              )}
              {logoError ? (
                <p role="alert" className="text-sm text-destructive">
                  {logoError}
                </p>
              ) : null}
            </div>
            <label className="flex cursor-pointer items-start gap-3 border-t border-border pt-4 text-sm">
              <input
                type="checkbox"
                checked={rememberSeller}
                onChange={(event) => toggleRemember(event.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span>
                Mémoriser mes coordonnées sur cet appareil
                <span className="block text-xs text-muted-foreground">
                  Enregistrées uniquement dans ce navigateur, jamais envoyées. Décochez pour les
                  effacer.
                </span>
              </span>
            </label>
          </Pane>

          <Pane title="Client" titleId={`${ids}-client`}>
            <Field name="client.name" label="Nom du client" options={{ required: true }} />
            <Field name="client.address" label="Adresse" options={{ multiline: true, rows: 2 }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="client.email" label="E-mail" options={{ type: "email" }} />
              <Field name="client.phone" label="Téléphone" options={{ type: "tel" }} />
            </div>
            <Field name="client.taxId" label="Identifiants légaux du client" />
          </Pane>

          <Pane title={isInvoice ? "Facture" : "Devis"} titleId={`${ids}-document`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                name="number"
                label={isInvoice ? "Numéro de facture" : "Numéro de devis"}
                options={{ required: true, hint: "Numérotez vos documents sans interruption." }}
              />
              <CurrencySelect />
              <Field name="issueDate" label="Date" options={{ type: "date", required: true }} />
              <Field
                name="dueDate"
                label={isInvoice ? "Échéance de paiement" : "Valable jusqu'au"}
                options={{ type: "date" }}
              />
            </div>
          </Pane>

          <Pane title="Lignes" titleId={`${ids}-lignes`}>
            <LineItemsEditor lineTotals={lineTotals} />
          </Pane>

          <Pane
            title={isInvoice ? "Paiement et notes" : "Conditions et notes"}
            titleId={`${ids}-conditions`}
          >
            {isInvoice ? (
              <Field
                name="deposit"
                label="Acompte déjà versé (facultatif)"
                options={{
                  inputMode: "decimal",
                  hint: "Déduit du total pour afficher le reste à payer.",
                }}
              />
            ) : null}
            <Field
              name="paymentTerms"
              label={isInvoice ? "Conditions de paiement" : "Conditions du devis"}
              options={{
                multiline: true,
                placeholder: isInvoice
                  ? "Ex. Paiement à 30 jours par virement ou Mobile Money."
                  : "Ex. Acompte de 30 % à la commande, solde à la livraison.",
              }}
            />
            <Field name="notes" label="Notes" options={{ multiline: true, rows: 2 }} />
          </Pane>
        </form>

        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-20">
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              form={formId}
              size="lg"
              disabled={generating}
              aria-busy={generating}
            >
              {generating ? (
                <Spinner aria-hidden="true" role="presentation" data-icon="inline-start" />
              ) : (
                <FileOutputIcon aria-hidden="true" data-icon="inline-start" />
              )}
              Télécharger le PDF
            </Button>
            <Button variant="outline" size="lg" onClick={() => window.print()}>
              <PrinterIcon aria-hidden="true" data-icon="inline-start" />
              Imprimer
            </Button>
            {!isInvoice ? (
              <Button variant="outline" size="lg" onClick={convertToInvoice}>
                <FileOutputIcon aria-hidden="true" data-icon="inline-start" />
                Convertir en facture
              </Button>
            ) : null}
            <Button variant="ghost" size="lg" onClick={resetAll}>
              <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />
              Réinitialiser
            </Button>
          </div>

          <div aria-live="polite">
            {errorCount > 0 ? (
              <Alert variant="destructive">
                <TriangleAlertIcon aria-hidden="true" />
                <AlertTitle>
                  {errorCount === 1 ? "1 champ à corriger" : `${errorCount} champs à corriger`}
                </AlertTitle>
                <AlertDescription>
                  Le PDF sera généré une fois les champs signalés en rouge complétés.
                </AlertDescription>
              </Alert>
            ) : generationFailed ? (
              <Alert variant="destructive">
                <TriangleAlertIcon aria-hidden="true" />
                <AlertTitle>Le PDF n&apos;a pas pu être généré</AlertTitle>
                <AlertDescription>
                  Réessayez ; si le problème persiste, retirez le logo.
                </AlertDescription>
              </Alert>
            ) : null}
          </div>

          <DocumentPreview doc={doc} className="lg:max-h-[calc(100dvh-13rem)] lg:overflow-y-auto" />

          {/* Copie dédiée à l'impression, placée directement sous <body> (voir globals.css). */}
          {createPortal(
            <div className="print-sheet" aria-hidden="true">
              <DocumentPreview doc={doc} className="rounded-none p-0 shadow-none ring-0" />
            </div>,
            document.body,
          )}

          <p className="text-xs leading-relaxed text-muted-foreground">
            Aperçu indicatif : le PDF reprend ces informations en A4. Vérifiez les mentions
            obligatoires de votre pays. DanaTools ne fournit pas de conseil fiscal ou juridique.
          </p>
        </div>
      </div>
    </FormProvider>
  );
}

function CurrencySelect() {
  const { register } = useFormContext<DocumentFormValues>();
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Devise
      </label>
      <NativeSelect id={id} {...register("currency")} className="w-full [&_select]:h-10">
        {CURRENCIES.map((currency) => (
          <NativeSelectOption key={currency.code} value={currency.code}>
            {currency.code} — {currency.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

export function InvoiceGenerator() {
  return <DocumentEditor kind="invoice" />;
}

export function QuoteGenerator() {
  return <DocumentEditor kind="quote" />;
}
