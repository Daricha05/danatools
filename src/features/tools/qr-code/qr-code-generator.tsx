"use client";

import { QrCodeIcon, TriangleAlertIcon } from "lucide-react";
import { useDeferredValue, useEffect, useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { DownloadButton } from "@/components/common/download-button";
import { FormField } from "@/components/common/form-field";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  buildQrPayload,
  EMPTY_QR_FIELDS,
  type QrContentType,
  type QrFields,
  type WifiSecurity,
} from "./payload";
import {
  assessQrColors,
  describeQrError,
  renderQrPng,
  renderQrSvg,
  type ErrorCorrection,
} from "./render";

const TYPES = [
  { value: "url", label: "Lien" },
  { value: "text", label: "Texte" },
  { value: "phone", label: "Téléphone" },
  { value: "email", label: "E-mail" },
  { value: "wifi", label: "Wi-Fi" },
] as const;

const CORRECTION_LABELS: Record<ErrorCorrection, string> = {
  L: "Faible (7 %)",
  M: "Moyenne (15 %)",
  Q: "Élevée (25 %)",
  H: "Maximale (30 %)",
};

const PNG_SIZES = [256, 512, 1024, 2048] as const;

type Preview = { svg: string; error?: undefined } | { svg?: undefined; error: string } | null;

export function QrCodeGenerator() {
  const [type, setType] = useState<QrContentType>("url");
  const [fields, setFields] = useState<QrFields>(EMPTY_QR_FIELDS);
  const [errorCorrection, setErrorCorrection] = useState<ErrorCorrection>("M");
  const [foreground, setForeground] = useState("#111827");
  const [background, setBackground] = useState("#ffffff");
  const [pngSize, setPngSize] = useState<number>(1024);
  const [preview, setPreview] = useState<Preview>(null);
  const inputTitleId = useId();
  const resultTitleId = useId();
  const correctionId = useId();
  const sizeId = useId();
  const fgId = useId();
  const bgId = useId();

  const payloadResult = buildQrPayload(type, fields);
  const payload = payloadResult.status === "valid" ? payloadResult.payload : null;
  const colors = assessQrColors(foreground, background);
  const style = { errorCorrection, foreground, background };
  const errors = payloadResult.status === "invalid" ? payloadResult.errors : {};

  // Le rendu SVG est asynchrone : on le recalcule sur une valeur différée pour rester fluide.
  const deferredKey = useDeferredValue(
    payload && !colors.error
      ? JSON.stringify([payload, errorCorrection, foreground, background])
      : "",
  );

  useEffect(() => {
    if (!deferredKey) return;
    const [text, level, fg, bg] = JSON.parse(deferredKey) as [
      string,
      ErrorCorrection,
      string,
      string,
    ];
    let cancelled = false;
    renderQrSvg(text, { errorCorrection: level, foreground: fg, background: bg })
      .then((svg) => !cancelled && setPreview({ svg }))
      .catch((error) => !cancelled && setPreview({ error: describeQrError(error) }));
    return () => {
      cancelled = true;
    };
  }, [deferredKey]);

  const shown = deferredKey ? preview : null;

  const set =
    <K extends keyof QrFields>(key: K) =>
    (value: QrFields[K]) =>
      setFields((current) => ({ ...current, [key]: value }));

  const text = (key: Exclude<keyof QrFields, "wifiSecurity" | "wifiHidden">) => ({
    value: fields[key],
    onChange: (event: { target: { value: string } }) => set(key)(event.target.value),
  });

  return (
    <WorkspaceGrid>
      <Pane title="Contenu du QR code" titleId={inputTitleId}>
        <SegmentedControl
          legend="Type de contenu"
          value={type}
          options={TYPES}
          onChange={setType}
          className="[&>div]:grid-flow-row [&>div]:grid-cols-3 sm:[&>div]:grid-cols-5"
        />

        {type === "url" ? (
          <FormField label="Adresse du site" error={errors.url}>
            {(control) => (
              <Input
                {...control}
                {...text("url")}
                inputMode="url"
                autoComplete="off"
                placeholder="danatools.com"
                className="h-11"
              />
            )}
          </FormField>
        ) : null}

        {type === "text" ? (
          <FormField
            label="Texte"
            hint="Jusqu'à quelques centaines de caractères pour rester facile à scanner."
            error={errors.text}
          >
            {(control) => <Textarea {...control} {...text("text")} rows={4} />}
          </FormField>
        ) : null}

        {type === "phone" ? (
          <FormField
            label="Numéro de téléphone"
            hint="Avec l'indicatif international, par exemple +261."
            error={errors.phone}
          >
            {(control) => (
              <Input
                {...control}
                {...text("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="+261 34 12 345 67"
                className="h-11"
              />
            )}
          </FormField>
        ) : null}

        {type === "email" ? (
          <>
            <FormField label="Adresse e-mail" error={errors.email}>
              {(control) => (
                <Input
                  {...control}
                  {...text("email")}
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  placeholder="contact@exemple.mg"
                  className="h-11"
                />
              )}
            </FormField>
            <FormField label="Objet (facultatif)">
              {(control) => (
                <Input {...control} {...text("emailSubject")} autoComplete="off" className="h-11" />
              )}
            </FormField>
            <FormField label="Message (facultatif)">
              {(control) => <Textarea {...control} {...text("emailBody")} rows={3} />}
            </FormField>
          </>
        ) : null}

        {type === "wifi" ? (
          <>
            <FormField label="Nom du réseau (SSID)" error={errors.wifiSsid}>
              {(control) => (
                <Input {...control} {...text("wifiSsid")} autoComplete="off" className="h-11" />
              )}
            </FormField>
            <SegmentedControl<WifiSecurity>
              legend="Sécurité"
              value={fields.wifiSecurity}
              options={[
                { value: "WPA", label: "WPA / WPA2" },
                { value: "WEP", label: "WEP" },
                { value: "nopass", label: "Aucune" },
              ]}
              onChange={set("wifiSecurity")}
            />
            {fields.wifiSecurity !== "nopass" ? (
              <FormField
                label="Mot de passe du réseau"
                hint="Il est encodé dans l'image : partagez le QR code uniquement avec vos invités."
                error={errors.wifiPassword}
              >
                {(control) => (
                  <Input
                    {...control}
                    {...text("wifiPassword")}
                    autoComplete="off"
                    className="h-11"
                  />
                )}
              </FormField>
            ) : null}
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={fields.wifiHidden}
                onChange={(event) => set("wifiHidden")(event.target.checked)}
                className="size-4 accent-primary"
              />
              Réseau masqué
            </label>
          </>
        ) : null}

        <details className="group rounded-xl border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Apparence et export</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor={fgId} className="text-sm font-medium">
                Couleur du code
              </label>
              <input
                id={fgId}
                type="color"
                value={foreground}
                onChange={(event) => setForeground(event.target.value)}
                className="h-10 w-full cursor-pointer rounded-lg border border-input bg-card p-1"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={bgId} className="text-sm font-medium">
                Couleur du fond
              </label>
              <input
                id={bgId}
                type="color"
                value={background}
                onChange={(event) => setBackground(event.target.value)}
                className="h-10 w-full cursor-pointer rounded-lg border border-input bg-card p-1"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={correctionId} className="text-sm font-medium">
                Correction d&apos;erreur
              </label>
              <NativeSelect
                id={correctionId}
                value={errorCorrection}
                onChange={(event) => setErrorCorrection(event.target.value as ErrorCorrection)}
                className="w-full [&_select]:h-10"
              >
                {(Object.keys(CORRECTION_LABELS) as ErrorCorrection[]).map((level) => (
                  <NativeSelectOption key={level} value={level}>
                    {CORRECTION_LABELS[level]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={sizeId} className="text-sm font-medium">
                Taille de l&apos;image PNG
              </label>
              <NativeSelect
                id={sizeId}
                value={String(pngSize)}
                onChange={(event) => setPngSize(Number(event.target.value))}
                className="w-full [&_select]:h-10"
              >
                {PNG_SIZES.map((size) => (
                  <NativeSelectOption key={size} value={String(size)}>
                    {size} × {size} px
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Une correction plus élevée résiste mieux aux salissures ou à un logo posé dessus, mais
            rend le code plus dense.
          </p>
        </details>
      </Pane>

      <Pane title="Votre QR code" titleId={resultTitleId} tone="result">
        {colors.error ? (
          <p role="alert" className="flex items-start gap-2 text-sm font-medium text-destructive">
            <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {colors.error}
          </p>
        ) : colors.warning ? (
          <p className="flex items-start gap-2 text-sm text-warning">
            <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {colors.warning}
          </p>
        ) : null}

        <div aria-live="polite">
          {shown?.svg ? (
            <div className="flex flex-col items-center gap-5">
              <div
                role="img"
                aria-label="Aperçu du QR code"
                className="aspect-square w-full max-w-72 overflow-hidden rounded-xl shadow-sm ring-1 ring-border [&_svg]:size-full"
                dangerouslySetInnerHTML={{ __html: shown.svg }}
              />
              <div className="flex flex-wrap justify-center gap-2">
                <DownloadButton
                  filename="qr-code.png"
                  label="Télécharger en PNG"
                  getContent={() => renderQrPng(payload!, style, pngSize)}
                />
                <DownloadButton
                  variant="outline"
                  filename="qr-code.svg"
                  label="Télécharger en SVG"
                  getContent={() => new Blob([shown.svg], { type: "image/svg+xml" })}
                />
                <CopyButton value={payload!} label="Copier le contenu" />
              </div>
              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                Scannez-le avec votre téléphone pour vérifier qu&apos;il fonctionne avant de
                l&apos;imprimer.
              </p>
            </div>
          ) : shown?.error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {shown.error}
            </p>
          ) : (
            <div className="flex flex-col items-center gap-3 py-10 text-center text-sm text-muted-foreground">
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <QrCodeIcon aria-hidden="true" className="size-6" />
              </span>
              Saisissez un contenu : le QR code apparaît ici, prêt à télécharger.
            </div>
          )}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
