"use client";

import { FileUpIcon, Trash2Icon, XIcon } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { DownloadButton } from "@/components/common/download-button";
import { FormField } from "@/components/common/form-field";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  buildMetadataJson,
  defaultKey,
  findKeyIssues,
  formatSize,
  GLB_MIME_TYPE,
  isGlb,
  MAX_GLB_BYTES,
  toDataUrl,
  type KeyIssue,
} from "./glb";

type Compression =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "done"; bytes: Uint8Array; kept: boolean }
  | { status: "error"; message: string };

interface GlbEntry {
  id: number;
  name: string;
  key: string;
  original: Uint8Array;
  compression: Compression;
}

interface Rejection {
  id: number;
  message: string;
}

const KEY_ERRORS: Record<KeyIssue, string> = {
  empty: "La clé est obligatoire.",
  duplicate: "Cette clé est déjà utilisée par un autre fichier.",
};

/** Octets à publier : le fichier compressé (ou d'origine), `null` tant que ce n'est pas prêt. */
function outputBytes(entry: GlbEntry, compress: boolean): Uint8Array | null {
  if (!compress) return entry.original;
  return entry.compression.status === "done" ? entry.compression.bytes : null;
}

export function GlbConverter() {
  const [entries, setEntries] = useState<GlbEntry[]>([]);
  const [rejections, setRejections] = useState<Rejection[]>([]);
  const [compress, setCompress] = useState(true);
  const [dragging, setDragging] = useState(false);
  const nextId = useRef(0);
  const fileInputId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  function updateCompression(id: number, compression: Compression) {
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, compression } : entry)),
    );
  }

  function startCompression(targets: GlbEntry[]) {
    for (const entry of targets) {
      updateCompression(entry.id, { status: "pending" });
      import("./compress")
        .then(({ compressGlb }) => compressGlb(entry.original))
        .then((bytes) => {
          // Si la compression n'allège pas le fichier, on garde l'original.
          const kept = bytes.byteLength >= entry.original.byteLength;
          updateCompression(entry.id, {
            status: "done",
            bytes: kept ? entry.original : bytes,
            kept,
          });
        })
        .catch((error: unknown) =>
          updateCompression(entry.id, {
            status: "error",
            message:
              error instanceof Error && error.message.startsWith("Le module")
                ? error.message
                : "La compression a échoué : le modèle est peut-être endommagé ou utilise une fonction non prise en charge. Décochez « Compresser » pour utiliser le fichier d'origine.",
          }),
        );
    }
  }

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const added: GlbEntry[] = [];
    const refused: Rejection[] = [];
    for (const file of Array.from(list)) {
      const id = nextId.current++;
      if (file.size > MAX_GLB_BYTES) {
        refused.push({
          id,
          message: `« ${file.name} » dépasse 50 Mo, la taille maximale traitée dans le navigateur.`,
        });
        continue;
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!isGlb(bytes)) {
        refused.push({
          id,
          message: `« ${file.name} » n'est pas un fichier GLB valide : il ne commence pas par « glTF ».`,
        });
        continue;
      }
      added.push({
        id,
        name: file.name,
        key: defaultKey(file.name),
        original: bytes,
        compression: { status: "idle" },
      });
    }
    setRejections((current) => [...current, ...refused]);
    setEntries((current) => [...current, ...added]);
    if (compress) startCompression(added);
  }

  function toggleCompress(checked: boolean) {
    setCompress(checked);
    if (checked) {
      startCompression(
        entries.filter((e) => e.compression.status === "idle" || e.compression.status === "error"),
      );
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void addFiles(event.dataTransfer.files);
  }

  function clearAll() {
    setEntries([]);
    setRejections([]);
  }

  const keyIssues = findKeyIssues(entries.map((entry) => entry.key));
  const outputs = entries.map((entry) => outputBytes(entry, compress));
  const hasKeyIssue = keyIssues.some(Boolean);
  const allReady = outputs.every(Boolean);
  const canExport = entries.length > 0 && !hasKeyIssue && allReady;

  const metadataJson = () =>
    buildMetadataJson(
      entries.map((entry, index) => ({ key: entry.key, bytes: outputs[index] as Uint8Array })),
    );

  return (
    <WorkspaceGrid>
      <Pane title="Fichiers .glb" titleId={inputTitleId}>
        <label
          htmlFor={fileInputId}
          onDragOver={(event) => event.preventDefault()}
          onDragEnter={() => setDragging(true)}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setDragging(false);
            }
          }}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-input px-4 py-10 text-center text-sm hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            dragging && "border-primary bg-muted",
          )}
        >
          <FileUpIcon aria-hidden="true" className="size-6 text-accent-foreground" />
          <span className="font-medium">Déposez vos fichiers .glb ou cliquez pour les choisir</span>
          <span className="text-xs text-muted-foreground">
            Plusieurs fichiers possibles, 50 Mo max. chacun. Ils sont traités dans votre navigateur,
            jamais envoyés.
          </span>
          <input
            id={fileInputId}
            type="file"
            accept=".glb,model/gltf-binary"
            multiple
            className="sr-only"
            onChange={(event) => {
              void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>

        {rejections.length > 0 ? (
          <ul role="alert" className="flex flex-col gap-2">
            {rejections.map((rejection) => (
              <li
                key={rejection.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive"
              >
                <span className="min-w-0 break-words">{rejection.message}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Masquer ce message"
                  onClick={() =>
                    setRejections((current) => current.filter((r) => r.id !== rejection.id))
                  }
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={compress}
            onChange={(event) => toggleCompress(event.target.checked)}
            className="mt-0.5 size-4 accent-primary"
          />
          <span>
            Compresser
            <span className="block text-xs text-muted-foreground">
              Géométrie compressée avec Draco et textures PNG réduites à 256 couleurs quand
              c&apos;est plus léger.
            </span>
          </span>
        </label>
      </Pane>

      <Pane title="Résultat" titleId={resultTitleId} tone="result">
        {entries.length === 0 ? (
          <p className="py-6 text-sm leading-relaxed text-muted-foreground">
            Ajoutez un ou plusieurs fichiers .glb : chaque modèle s&apos;affiche ici avec sa clé, sa
            taille et son Base64, puis le JSON metadata est prêt à copier.
          </p>
        ) : (
          <>
            <ul aria-label="Modèles ajoutés" className="flex flex-col gap-3">
              {entries.map((entry, index) => (
                <GlbFileItem
                  key={entry.id}
                  entry={entry}
                  compress={compress}
                  output={outputs[index] ?? null}
                  keyIssue={keyIssues[index]}
                  onKeyChange={(key) =>
                    setEntries((current) =>
                      current.map((e) => (e.id === entry.id ? { ...e, key } : e)),
                    )
                  }
                  onRemove={() => setEntries((current) => current.filter((e) => e.id !== entry.id))}
                />
              ))}
            </ul>

            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-start gap-2">
                <CopyButton
                  value={metadataJson}
                  label="Copier le JSON metadata"
                  variant="default"
                  disabled={!canExport}
                />
                <DownloadButton
                  filename="metadata.json"
                  label="Télécharger metadata.json"
                  variant="outline"
                  disabled={!canExport}
                  getContent={() => new Blob([metadataJson()], { type: "application/json" })}
                />
                <Button variant="ghost" onClick={clearAll}>
                  <Trash2Icon aria-hidden="true" data-icon="inline-start" />
                  Tout effacer
                </Button>
              </div>
              <p aria-live="polite" className="text-sm text-muted-foreground">
                {hasKeyIssue
                  ? "Corrigez les clés vides ou en double pour copier ou télécharger le JSON."
                  : !allReady
                    ? entries.some((e) => e.compression.status === "error")
                      ? "Retirez les fichiers en erreur ou décochez « Compresser » pour exporter le JSON."
                      : "Compression en cours…"
                    : null}
              </p>
            </div>
          </>
        )}
      </Pane>
    </WorkspaceGrid>
  );
}

interface GlbFileItemProps {
  entry: GlbEntry;
  compress: boolean;
  output: Uint8Array | null;
  keyIssue: KeyIssue | undefined;
  onKeyChange: (key: string) => void;
  onRemove: () => void;
}

function GlbFileItem({
  entry,
  compress,
  output,
  keyIssue,
  onKeyChange,
  onRemove,
}: GlbFileItemProps) {
  const { compression } = entry;
  const saving =
    output && output !== entry.original
      ? Math.round((1 - output.byteLength / entry.original.byteLength) * 100)
      : 0;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <p className="min-w-0 truncate text-sm font-semibold" title={entry.name}>
        {entry.name}
      </p>

      <FormField
        label={
          <>
            Clé<span className="sr-only"> de {entry.name}</span>
          </>
        }
        error={keyIssue ? KEY_ERRORS[keyIssue] : undefined}
      >
        {(control) => (
          <Input
            {...control}
            value={entry.key}
            onChange={(event) => onKeyChange(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className="h-10 font-mono text-sm"
          />
        )}
      </FormField>

      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums">
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">Avant :</dt>
          <dd className="font-medium">{formatSize(entry.original.byteLength)}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted-foreground">Après :</dt>
          <dd className="font-medium">
            {output ? (
              <>
                {formatSize(output.byteLength)}
                {saving > 0 ? (
                  <span className="ml-1.5 font-normal text-success">(−{saving} %)</span>
                ) : null}
              </>
            ) : compression.status === "error" ? (
              "—"
            ) : (
              <span className="inline-flex items-center gap-1.5 font-normal text-muted-foreground">
                <Spinner aria-hidden="true" role="presentation" />
                Compression…
              </span>
            )}
          </dd>
        </div>
      </dl>

      {compress && compression.status === "done" && compression.kept ? (
        <p className="text-xs text-muted-foreground">
          La compression n&apos;allège pas ce modèle : le fichier d&apos;origine est conservé.
        </p>
      ) : null}
      {compress && compression.status === "error" ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {compression.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-start gap-2">
        <CopyButton
          value={() => (output ? toDataUrl(output) : "")}
          label="Copier le base64"
          size="sm"
          disabled={!output}
        />
        <DownloadButton
          filename={`${entry.key.trim() || defaultKey(entry.name)}.glb`}
          label="Télécharger le .glb"
          variant="outline"
          size="sm"
          disabled={!output}
          getContent={() => new Blob([output as Uint8Array<ArrayBuffer>], { type: GLB_MIME_TYPE })}
        />
        <Button variant="ghost" size="sm" onClick={onRemove}>
          <XIcon aria-hidden="true" data-icon="inline-start" />
          Retirer
        </Button>
      </div>
    </li>
  );
}
