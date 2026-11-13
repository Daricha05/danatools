"use client";

import { CircleCheckIcon, CircleXIcon, RefreshCwIcon } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { DownloadButton } from "@/components/common/download-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  generateUuids,
  inspectUuid,
  MAX_UUID_COUNT,
  type UuidFormat,
  type UuidVersion,
} from "./uuid";

const VERSIONS = [
  { value: "4", label: "v4 : aléatoire" },
  { value: "7", label: "v7 : horodaté" },
] as const;

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeStyle: "medium",
  timeZone: "UTC",
});

export function UuidGenerator() {
  const [version, setVersion] = useState<UuidVersion>(4);
  const [countInput, setCountInput] = useState("5");
  const [format, setFormat] = useState<UuidFormat>({ uppercase: false, hyphens: true });
  const [uuids, setUuids] = useState<string[]>([]);
  const [inspected, setInspected] = useState("");
  const countId = useId();
  const inspectId = useId();
  const optionsTitleId = useId();
  const resultTitleId = useId();
  const inspectTitleId = useId();

  const count = Number(countInput);
  const countError =
    !Number.isInteger(count) || count < 1 || count > MAX_UUID_COUNT
      ? `Choisissez un nombre entier entre 1 et ${MAX_UUID_COUNT}.`
      : undefined;

  const generate = useCallback(
    (nextVersion: UuidVersion, nextCount: number, nextFormat: UuidFormat) => {
      if (!Number.isInteger(nextCount) || nextCount < 1 || nextCount > MAX_UUID_COUNT) return;
      setUuids(generateUuids(nextVersion, nextCount, nextFormat));
    },
    [],
  );

  // Génération dans le navigateur uniquement (aléa cryptographique local), après le montage.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- première génération côté client uniquement
    generate(4, 5, { uppercase: false, hyphens: true });
  }, [generate]);

  const list = uuids.join("\n");
  const inspection = inspected.trim() ? inspectUuid(inspected) : null;

  return (
    <div className="flex flex-col gap-6">
      <WorkspaceGrid>
        <Pane title="Options" titleId={optionsTitleId}>
          <SegmentedControl
            legend="Version"
            value={String(version) as "4" | "7"}
            options={VERSIONS}
            onChange={(value) => {
              const next = Number(value) as UuidVersion;
              setVersion(next);
              generate(next, count, format);
            }}
          />
          <p className="-mt-2 text-xs leading-relaxed text-muted-foreground">
            {version === 4
              ? "La version 4 est entièrement aléatoire : le choix le plus courant."
              : "La version 7 commence par la date de création : les UUID se trient dans l'ordre chronologique, idéal pour les clés de base de données."}
          </p>
          <div className="flex flex-col gap-2">
            <label htmlFor={countId} className="text-sm font-medium">
              Nombre d&apos;UUID
            </label>
            <Input
              id={countId}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_UUID_COUNT}
              value={countInput}
              aria-invalid={countError ? true : undefined}
              aria-describedby={countError ? `${countId}-erreur` : undefined}
              onChange={(event) => {
                setCountInput(event.target.value);
                generate(version, Number(event.target.value), format);
              }}
              className="h-10 w-32 tabular-nums"
            />
            {countError ? (
              <p id={`${countId}-erreur`} className="text-sm text-destructive">
                {countError}
              </p>
            ) : null}
          </div>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-sm font-medium">Format</legend>
            {(
              [
                ["uppercase", "Majuscules"],
                ["hyphens", "Avec tirets"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={format[key]}
                  onChange={(event) => {
                    const next = { ...format, [key]: event.target.checked };
                    setFormat(next);
                    generate(version, count, next);
                  }}
                  className="size-4 accent-primary"
                />
                {label}
              </label>
            ))}
          </fieldset>
        </Pane>

        <Pane
          title={uuids.length > 1 ? `${uuids.length} UUID générés` : "UUID généré"}
          titleId={resultTitleId}
          tone="result"
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => generate(version, count, format)}
              disabled={Boolean(countError)}
            >
              <RefreshCwIcon aria-hidden="true" data-icon="inline-start" />
              Régénérer
            </Button>
          }
        >
          <pre
            tabIndex={0}
            aria-label="Liste des UUID"
            aria-live="polite"
            className="max-h-96 min-h-24 overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed"
          >
            {list}
          </pre>
          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={list}
              disabled={!list}
              variant="default"
              label={uuids.length > 1 ? "Tout copier" : "Copier"}
            />
            <DownloadButton
              variant="outline"
              filename="uuid.txt"
              label="Télécharger (.txt)"
              disabled={!list}
              getContent={() => new Blob([`${list}\n`], { type: "text/plain" })}
            />
          </div>
        </Pane>
      </WorkspaceGrid>

      <section
        aria-labelledby={inspectTitleId}
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <h2 id={inspectTitleId} className="text-lg font-semibold">
          Analyser un UUID
        </h2>
        <div className="mt-4 flex flex-col gap-2">
          <label htmlFor={inspectId} className="text-sm font-medium">
            UUID à vérifier
          </label>
          <Input
            id={inspectId}
            value={inspected}
            onChange={(event) => setInspected(event.target.value)}
            placeholder="Ex. 550e8400-e29b-41d4-a716-446655440000"
            spellCheck={false}
            autoComplete="off"
            className="h-10 font-mono"
          />
        </div>
        <div aria-live="polite" className="mt-4 text-sm">
          {inspection === null ? null : inspection.valid ? (
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-2 font-medium text-success">
                <CircleCheckIcon aria-hidden="true" className="size-4" />
                UUID valide
              </p>
              <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted-foreground">Forme canonique</dt>
                <dd className="font-mono break-all">{inspection.canonical}</dd>
                <dt className="text-muted-foreground">Version</dt>
                <dd>{inspection.nil ? "UUID nul (que des zéros)" : inspection.version}</dd>
                <dt className="text-muted-foreground">Variante</dt>
                <dd>
                  {inspection.rfcVariant ? "RFC 9562 (standard)" : "Autre (ancienne ou spécifique)"}
                </dd>
                {inspection.timestamp !== undefined ? (
                  <>
                    <dt className="text-muted-foreground">Créé le</dt>
                    <dd>{dateFormatter.format(new Date(inspection.timestamp))} (UTC)</dd>
                  </>
                ) : null}
              </dl>
            </div>
          ) : (
            <p className="flex items-center gap-2 font-medium text-destructive">
              <CircleXIcon aria-hidden="true" className="size-4" />
              Ce n&apos;est pas un UUID : 32 chiffres hexadécimaux attendus, avec ou sans tirets.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
