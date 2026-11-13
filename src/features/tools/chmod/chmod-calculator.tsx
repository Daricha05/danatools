"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CLASSES,
  fromOctal,
  parsePermissions,
  permissionWarnings,
  symbolicCommand,
  toOctal,
  toSymbolic,
  type PermissionClass,
  type Permissions,
  type Triplet,
} from "./chmod";

const CLASS_LABELS: Record<PermissionClass, string> = {
  owner: "Propriétaire (u)",
  group: "Groupe (g)",
  others: "Autres (o)",
};

const RIGHTS: { key: keyof Triplet; label: string }[] = [
  { key: "read", label: "Lecture" },
  { key: "write", label: "Écriture" },
  { key: "execute", label: "Exécution" },
];

const SPECIAL: { key: "setuid" | "setgid" | "sticky"; label: string; hint: string }[] = [
  { key: "setuid", label: "setuid", hint: "S'exécute avec les droits du propriétaire" },
  { key: "setgid", label: "setgid", hint: "S'exécute avec les droits du groupe" },
  {
    key: "sticky",
    label: "sticky",
    hint: "Dossier partagé : seul le propriétaire supprime ses fichiers",
  },
];

const PRESETS = [
  { value: "644", hint: "Fichier standard" },
  { value: "755", hint: "Script ou dossier" },
  { value: "600", hint: "Fichier privé" },
  { value: "700", hint: "Dossier privé" },
  { value: "664", hint: "Fichier partagé avec le groupe" },
  { value: "775", hint: "Dossier partagé avec le groupe" },
];

export function ChmodCalculator() {
  const [permissions, setPermissions] = useState<Permissions>(fromOctal("755")!);
  const [notation, setNotation] = useState("755");
  const notationId = useId();
  const editorTitleId = useId();
  const resultTitleId = useId();

  const parsedNotation = parsePermissions(notation);
  const notationError =
    notation.trim() && !parsedNotation
      ? "Notation invalide : 3 ou 4 chiffres de 0 à 7 (ex. 755) ou 9 caractères (ex. rwxr-xr-x)."
      : undefined;

  function apply(next: Permissions) {
    setPermissions(next);
    setNotation(toOctal(next));
  }

  function toggle(cls: PermissionClass, right: keyof Triplet, value: boolean) {
    apply({ ...permissions, [cls]: { ...permissions[cls], [right]: value } });
  }

  const octal = toOctal(permissions);
  const symbolic = toSymbolic(permissions);
  const warnings = permissionWarnings(permissions);

  return (
    <WorkspaceGrid>
      <Pane title="Permissions" titleId={editorTitleId}>
        <div className="flex flex-col gap-2">
          <label htmlFor={notationId} className="text-sm font-medium">
            Notation octale ou symbolique
          </label>
          <Input
            id={notationId}
            value={notation}
            onChange={(event) => {
              setNotation(event.target.value);
              const parsed = parsePermissions(event.target.value);
              if (parsed) setPermissions(parsed);
            }}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={notationError ? true : undefined}
            aria-describedby={notationError ? `${notationId}-erreur` : undefined}
            className="h-11 w-48 font-mono text-lg md:text-lg"
          />
          {notationError ? (
            <p id={`${notationId}-erreur`} className="text-sm text-destructive">
              {notationError}
            </p>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] text-sm">
            <caption className="sr-only">Droits par catégorie d&apos;utilisateurs</caption>
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="py-2 text-left font-medium">
                  <span className="sr-only">Utilisateurs</span>
                </th>
                {RIGHTS.map((right) => (
                  <th key={right.key} scope="col" className="py-2 font-medium">
                    {right.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CLASSES.map((cls) => (
                <tr key={cls} className="border-t border-border/70">
                  <th scope="row" className="py-3 text-left font-medium">
                    {CLASS_LABELS[cls]}
                  </th>
                  {RIGHTS.map((right) => (
                    <td key={right.key} className="py-3 text-center">
                      <input
                        type="checkbox"
                        checked={permissions[cls][right.key]}
                        onChange={(event) => toggle(cls, right.key, event.target.checked)}
                        aria-label={`${right.label} pour ${CLASS_LABELS[cls].replace(/ \(.\)$/, "").toLowerCase()}`}
                        className="size-5 accent-primary"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <details className="rounded-xl border border-border px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Bits spéciaux</summary>
          <div className="mt-3 flex flex-col gap-3">
            {SPECIAL.map((bit) => (
              <label key={bit.key} className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={permissions[bit.key]}
                  onChange={(event) => apply({ ...permissions, [bit.key]: event.target.checked })}
                  className="mt-0.5 size-4 accent-primary"
                />
                <span>
                  <code>{bit.label}</code>
                  <span className="block text-xs text-muted-foreground">{bit.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </details>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Permissions courantes</span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.value}
                variant={octal === preset.value ? "default" : "outline"}
                size="sm"
                aria-pressed={octal === preset.value}
                title={preset.hint}
                onClick={() => apply(fromOctal(preset.value)!)}
                className="font-mono"
              >
                {preset.value}
              </Button>
            ))}
          </div>
        </div>
      </Pane>

      <Pane title="Résultat" titleId={resultTitleId} tone="result">
        <dl className="flex flex-col gap-4" aria-live="polite">
          {[
            ["Octal", octal],
            ["Symbolique (ls -l)", symbolic],
            ["Commande octale", `chmod ${octal} fichier`],
            ["Commande symbolique", `chmod ${symbolicCommand(permissions)} fichier`],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
                <code className="font-mono text-base break-all">{value}</code>
                <CopyButton value={value!} size="sm" variant="ghost" />
              </dd>
            </div>
          ))}
        </dl>
        {warnings.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {warnings.map((warning) => (
              <li
                key={warning}
                className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning"
              >
                <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {warning}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="text-xs leading-relaxed text-muted-foreground">
          Pour un dossier, l&apos;exécution (x) permet d&apos;y entrer et d&apos;accéder à son
          contenu. Remplacez « fichier » par le chemin voulu ; ajoutez -R pour appliquer à tout un
          dossier.
        </p>
      </Pane>
    </WorkspaceGrid>
  );
}
