"use client";

import { ArrowUpDownIcon, FileUpIcon, Trash2Icon, XIcon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { bytesToBase64, decodeBase64, encodeBase64 } from "./base64";

type Mode = "encode" | "decode";

const MODES = [
  { value: "encode", label: "Encoder" },
  { value: "decode", label: "Décoder" },
] as const;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

interface LoadedFile {
  name: string;
  size: number;
  type: string;
  bytes: Uint8Array;
}

const formatSize = (bytes: number) =>
  bytes < 1024
    ? `${bytes} o`
    : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} Ko`
      : `${(bytes / 1024 / 1024).toFixed(1)} Mo`;

export function Base64Converter() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [dataUrl, setDataUrl] = useState(false);
  const [fileError, setFileError] = useState<string>();
  const inputId = useId();
  const fileInputId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  let output = "";
  let error: string | undefined;
  if (mode === "encode" && file) {
    const base64 = bytesToBase64(file.bytes, urlSafe && !dataUrl);
    output = dataUrl ? `data:${file.type || "application/octet-stream"};base64,${base64}` : base64;
  } else if (mode === "encode") {
    output = input ? encodeBase64(input, urlSafe) : "";
  } else if (input.trim()) {
    const decoded = decodeBase64(input.replace(/^data:[^,]*;base64,/, ""));
    if (decoded.ok) output = decoded.value;
    else error = decoded.error;
  }

  async function loadFile(selected: File | undefined) {
    setFileError(undefined);
    if (!selected) return;
    if (selected.size > MAX_FILE_BYTES) {
      setFileError("Le fichier dépasse 10 Mo, la taille maximale encodée.");
      return;
    }
    setFile({
      name: selected.name,
      size: selected.size,
      type: selected.type,
      bytes: new Uint8Array(await selected.arrayBuffer()),
    });
  }

  function swap() {
    setMode(mode === "encode" ? "decode" : "encode");
    setInput(output);
    setFile(null);
  }

  return (
    <WorkspaceGrid>
      <Pane
        title="Entrée"
        titleId={inputTitleId}
        actions={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setInput("");
              setFile(null);
            }}
            disabled={!input && !file}
          >
            <Trash2Icon aria-hidden="true" data-icon="inline-start" />
            Effacer
          </Button>
        }
      >
        <SegmentedControl
          legend="Opération"
          value={mode}
          options={MODES}
          onChange={(value) => {
            setMode(value);
            setFile(null);
          }}
        />

        {file ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm">
            <span className="min-w-0 truncate">
              <span className="font-medium">{file.name}</span>{" "}
              <span className="text-muted-foreground">({formatSize(file.size)})</span>
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Retirer le fichier"
              onClick={() => setFile(null)}
            >
              <XIcon aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-medium">
              {mode === "encode" ? "Texte à encoder" : "Base64 à décoder"}
            </label>
            <Textarea
              id={inputId}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              aria-invalid={error ? true : undefined}
              placeholder={
                mode === "encode" ? "Saisissez ou collez votre texte" : "Ex. RGFuYVRvb2xz"
              }
              className="field-sizing-fixed min-h-56 resize-y font-mono text-sm md:text-sm"
            />
          </div>
        )}

        {mode === "encode" ? (
          <div className="flex flex-col gap-3">
            {!file ? (
              <label
                htmlFor={fileInputId}
                className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2.5 text-sm hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
              >
                <FileUpIcon aria-hidden="true" className="size-4" />
                Encoder un fichier (10 Mo max.)
                <input
                  id={fileInputId}
                  type="file"
                  className="sr-only"
                  onChange={(event) => {
                    void loadFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            ) : (
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={dataUrl}
                  onChange={(event) => setDataUrl(event.target.checked)}
                  className="size-4 accent-primary"
                />
                Produire une data URL (data:…;base64,…) pour HTML ou CSS
              </label>
            )}
            {fileError ? (
              <p role="alert" className="text-sm text-destructive">
                {fileError}
              </p>
            ) : null}
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={urlSafe}
                disabled={file !== null && dataUrl}
                onChange={(event) => setUrlSafe(event.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span>
                Variante pour URL (base64url)
                <span className="block text-xs text-muted-foreground">
                  Remplace + et / par - et _, sans « = » final : pour les URL et les jetons JWT.
                </span>
              </span>
            </label>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Les deux variantes (standard et URL) sont reconnues, avec ou sans « = » final.
          </p>
        )}
      </Pane>

      <Pane
        title="Résultat"
        titleId={resultTitleId}
        tone="result"
        actions={
          output ? (
            <>
              <CopyButton value={output} size="sm" />
              {!file ? (
                <Button variant="outline" size="sm" onClick={swap}>
                  <ArrowUpDownIcon aria-hidden="true" data-icon="inline-start" />
                  Inverser
                </Button>
              ) : null}
            </>
          ) : null
        }
      >
        <div aria-live="polite">
          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm font-medium text-destructive"
            >
              {error}
            </p>
          ) : output ? (
            <pre
              tabIndex={0}
              aria-label={mode === "encode" ? "Texte encodé en Base64" : "Texte décodé"}
              className="max-h-[28rem] overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed break-all whitespace-pre-wrap"
            >
              {output}
            </pre>
          ) : (
            <p className="py-6 text-sm leading-relaxed text-muted-foreground">
              {mode === "encode"
                ? "Saisissez un texte ou choisissez un fichier : sa version Base64 s'affiche ici."
                : "Collez un texte en Base64 : son contenu décodé s'affiche ici."}{" "}
              Tout est traité dans votre navigateur.
            </p>
          )}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
