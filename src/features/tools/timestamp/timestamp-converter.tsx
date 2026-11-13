"use client";

import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useNow } from "@/lib/use-now";
import {
  formatInTimeZone,
  formatRelative,
  parseTimestamp,
  parseWallTime,
  zonedTimeToEpoch,
  type TimestampUnit,
} from "./timestamp";

const UNITS = [
  { value: "auto", label: "Détection auto" },
  { value: "s", label: "Secondes" },
  { value: "ms", label: "Millisecondes" },
] as const;

/** Fuseaux proposés ; « local » désigne celui du navigateur. */
const ZONES = [
  { value: "local", label: "Votre fuseau" },
  { value: "UTC", label: "UTC" },
  { value: "Indian/Antananarivo", label: "Madagascar (UTC+3)" },
  { value: "Europe/Paris", label: "Paris" },
  { value: "Indian/Reunion", label: "La Réunion (UTC+4)" },
  { value: "America/New_York", label: "New York" },
  { value: "Asia/Tokyo", label: "Tokyo" },
] as const;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border/70 py-3 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="flex items-center gap-2 text-sm font-medium tabular-nums">
        <span className="break-all">{value}</span>
        <CopyButton
          value={value}
          size="icon-sm"
          variant="ghost"
          label=""
          copiedLabel=""
          aria-label={`Copier ${label}`}
        />
      </dd>
    </div>
  );
}

export function TimestampConverter() {
  const now = useNow();
  const [raw, setRaw] = useState("");
  const [unit, setUnit] = useState<TimestampUnit | "auto">("auto");
  const [wall, setWall] = useState("");
  const [zone, setZone] = useState<string>("local");
  const rawId = useId();
  const wallId = useId();
  const zoneId = useId();
  const toDateTitleId = useId();
  const toTimestampTitleId = useId();

  const localZone = now !== null ? Intl.DateTimeFormat().resolvedOptions().timeZone : null;
  const parsed = raw.trim() ? parseTimestamp(raw, unit) : null;

  const wallTime = parseWallTime(wall);
  const targetZone = zone === "local" ? localZone : zone;
  const epoch = wallTime && targetZone ? zonedTimeToEpoch(wallTime, targetZone) : null;

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="Horodatage actuel"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm"
      >
        <div>
          <p className="text-sm text-muted-foreground">Horodatage Unix actuel</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">
            {now !== null ? Math.floor(now / 1000) : "…"}
          </p>
        </div>
        {now !== null ? (
          <div className="flex flex-wrap gap-2">
            <CopyButton
              value={() => String(Math.floor(Date.now() / 1000))}
              size="sm"
              label="Copier (secondes)"
            />
            <CopyButton
              value={() => String(Date.now())}
              size="sm"
              variant="ghost"
              label="Copier (ms)"
            />
          </div>
        ) : null}
      </section>

      <WorkspaceGrid>
        <Pane title="Horodatage → date" titleId={toDateTitleId}>
          <div className="flex flex-col gap-2">
            <label htmlFor={rawId} className="text-sm font-medium">
              Horodatage Unix
            </label>
            <Input
              id={rawId}
              value={raw}
              onChange={(event) => setRaw(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              placeholder="Ex. 1763021400"
              aria-invalid={parsed && !parsed.ok ? true : undefined}
              className="h-11 font-mono text-lg md:text-lg"
            />
          </div>
          <SegmentedControl legend="Unité" value={unit} options={UNITS} onChange={setUnit} />
          <div aria-live="polite">
            {parsed === null ? (
              <p className="text-sm text-muted-foreground">
                Saisissez un horodatage, en secondes (10 chiffres) ou en millisecondes (13
                chiffres).
              </p>
            ) : !parsed.ok ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {parsed.error}
              </p>
            ) : (
              <dl>
                {unit === "auto" ? (
                  <p className="mb-1 text-xs text-muted-foreground">
                    Interprété en {parsed.unit === "s" ? "secondes" : "millisecondes"}.
                  </p>
                ) : null}
                <Row label="UTC" value={formatInTimeZone(parsed.ms, "UTC")} />
                <Row
                  label="Madagascar"
                  value={formatInTimeZone(parsed.ms, "Indian/Antananarivo")}
                />
                {localZone && localZone !== "Indian/Antananarivo" && localZone !== "UTC" ? (
                  <Row
                    label={`Votre fuseau (${localZone})`}
                    value={formatInTimeZone(parsed.ms, localZone)}
                  />
                ) : null}
                <Row label="ISO 8601" value={new Date(parsed.ms).toISOString()} />
                {now !== null ? (
                  <Row label="Par rapport à maintenant" value={formatRelative(parsed.ms, now)} />
                ) : null}
              </dl>
            )}
          </div>
        </Pane>

        <Pane title="Date → horodatage" titleId={toTimestampTitleId} tone="result">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor={wallId} className="text-sm font-medium">
                Date et heure
              </label>
              <Input
                id={wallId}
                type="datetime-local"
                step={1}
                value={wall}
                onChange={(event) => setWall(event.target.value)}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={zoneId} className="text-sm font-medium">
                Fuseau horaire
              </label>
              <NativeSelect
                id={zoneId}
                value={zone}
                onChange={(event) => setZone(event.target.value)}
                className="w-full [&_select]:h-11"
              >
                {ZONES.map((option) => (
                  <NativeSelectOption key={option.value} value={option.value}>
                    {option.value === "local" && localZone
                      ? `Votre fuseau (${localZone})`
                      : option.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div aria-live="polite">
            {epoch === null ? (
              <p className="text-sm text-muted-foreground">
                Choisissez une date et une heure pour obtenir l&apos;horodatage correspondant.
              </p>
            ) : (
              <dl>
                <Row label="Secondes" value={String(Math.floor(epoch / 1000))} />
                <Row label="Millisecondes" value={String(epoch)} />
                <Row label="ISO 8601 (UTC)" value={new Date(epoch).toISOString()} />
              </dl>
            )}
          </div>
        </Pane>
      </WorkspaceGrid>
    </div>
  );
}
