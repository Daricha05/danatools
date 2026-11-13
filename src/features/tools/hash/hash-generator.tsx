"use client";

import { CircleCheckIcon, CircleXIcon, FileUpIcon, XIcon } from "lucide-react";
import { useDeferredValue, useEffect, useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  findMatchingAlgorithm,
  HASH_ALGORITHMS,
  hashAll,
  MAX_HASH_FILE_BYTES,
  type HashAlgorithm,
} from "./hash";

type Source = "text" | "file";

const SOURCES = [
  { value: "text", label: "Texte" },
  { value: "file", label: "Fichier" },
] as const;

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} Ko`
    : `${(bytes / 1024 / 1024).toFixed(1)} Mo`;

type HashState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "done"; hashes: Record<HashAlgorithm, string>; key: string }
  | { status: "error"; message: string };

export function HashGenerator() {
  const [source, setSource] = useState<Source>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [expected, setExpected] = useState("");
  const [state, setState] = useState<HashState>({ status: "idle" });
  const deferredText = useDeferredValue(text);
  const textId = useId();
  const fileInputId = useId();
  const expectedId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const key =
    source === "text"
      ? deferredText
        ? `t:${deferredText}`
        : ""
      : file
        ? `f:${file.name}:${file.size}:${file.lastModified}`
        : "";

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const run = async () => {
      if (typeof crypto === "undefined" || !crypto.subtle) {
        throw new Error(
          "Votre navigateur ne permet pas de calculer des empreintes sur cette page.",
        );
      }
      const data =
        source === "text"
          ? new TextEncoder().encode(deferredText)
          : new Uint8Array(await file!.arrayBuffer());
      return hashAll(data);
    };
    const timer = setTimeout(() => {
      if (!cancelled) setState({ status: "pending" });
    }, 150);
    run()
      .then((hashes) => !cancelled && setState({ status: "done", hashes, key }))
      .catch(
        (error: unknown) =>
          !cancelled &&
          setState({
            status: "error",
            message:
              error instanceof Error ? error.message : "L'empreinte n'a pas pu être calculée.",
          }),
      )
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, source, deferredText, file]);

  const hashes = state.status === "done" && state.key === key ? state.hashes : null;
  const match = hashes && expected.trim() ? findMatchingAlgorithm(hashes, expected) : undefined;

  function chooseFile(selected: File | undefined) {
    setFileError(undefined);
    if (!selected) return;
    if (selected.size > MAX_HASH_FILE_BYTES) {
      setFileError("Le fichier dépasse 200 Mo, la taille maximale traitée dans le navigateur.");
      return;
    }
    setFile(selected);
  }

  return (
    <WorkspaceGrid>
      <Pane title="Contenu à hacher" titleId={inputTitleId}>
        <SegmentedControl legend="Source" value={source} options={SOURCES} onChange={setSource} />
        {source === "text" ? (
          <div className="flex flex-col gap-2">
            <label htmlFor={textId} className="text-sm font-medium">
              Texte (encodé en UTF-8)
            </label>
            <Textarea
              id={textId}
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              placeholder="Saisissez ou collez le texte à hacher"
              className="field-sizing-fixed min-h-48 resize-y font-mono text-sm md:text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Un espace ou un retour à la ligne en plus change complètement l&apos;empreinte.
            </p>
          </div>
        ) : file ? (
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
          <label
            htmlFor={fileInputId}
            className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-input px-4 py-10 text-center text-sm hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <FileUpIcon aria-hidden="true" className="size-6 text-accent-foreground" />
            <span className="font-medium">Choisir un fichier</span>
            <span className="text-xs text-muted-foreground">
              200 Mo max. Le fichier est lu dans votre navigateur, jamais envoyé.
            </span>
            <input
              id={fileInputId}
              type="file"
              className="sr-only"
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        )}
        {fileError ? (
          <p role="alert" className="text-sm text-destructive">
            {fileError}
          </p>
        ) : null}
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          <label htmlFor={expectedId} className="text-sm font-medium">
            Comparer avec une empreinte attendue (facultatif)
          </label>
          <Input
            id={expectedId}
            value={expected}
            onChange={(event) => setExpected(event.target.value)}
            placeholder="Collez l'empreinte publiée par l'éditeur du fichier"
            spellCheck={false}
            autoComplete="off"
            className="h-10 font-mono text-sm"
          />
        </div>
      </Pane>

      <Pane title="Empreintes" titleId={resultTitleId} tone="result">
        <div aria-live="polite" className="flex flex-col gap-4">
          {state.status === "error" ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {state.message}
            </p>
          ) : !key ? (
            <p className="py-6 text-sm leading-relaxed text-muted-foreground">
              {source === "text"
                ? "Saisissez un texte : ses empreintes SHA s'affichent ici à chaque saisie."
                : "Choisissez un fichier : ses empreintes SHA s'affichent ici."}
            </p>
          ) : !hashes ? (
            <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Spinner aria-hidden="true" role="presentation" />
              Calcul en cours…
            </p>
          ) : (
            <>
              {match !== undefined ? (
                match ? (
                  <p className="flex items-center gap-2 rounded-lg bg-success-soft px-3 py-2 text-sm font-medium text-success">
                    <CircleCheckIcon aria-hidden="true" className="size-4 shrink-0" />
                    L&apos;empreinte attendue correspond ({match}).
                  </p>
                ) : (
                  <p className="flex items-center gap-2 rounded-lg bg-destructive-soft px-3 py-2 text-sm font-medium text-destructive">
                    <CircleXIcon aria-hidden="true" className="size-4 shrink-0" />
                    Aucune empreinte ne correspond : le contenu diffère ou l&apos;algorithme
                    n&apos;est pas proposé.
                  </p>
                )
              ) : null}
              <dl className="flex flex-col gap-3">
                {HASH_ALGORITHMS.map((algorithm) => (
                  <div
                    key={algorithm}
                    className={
                      match === algorithm
                        ? "rounded-xl border border-success/40 bg-card p-3"
                        : "rounded-xl border border-border bg-card p-3"
                    }
                  >
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-sm font-semibold">
                        {algorithm}
                        {algorithm === "SHA-1" ? (
                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            déconseillé pour la sécurité
                          </span>
                        ) : null}
                      </dt>
                      <CopyButton value={hashes[algorithm]} size="sm" variant="ghost" />
                    </div>
                    <dd className="mt-1 font-mono text-xs leading-relaxed break-all">
                      {hashes[algorithm]}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {state.status === "pending" && hashes ? (
            <span className="sr-only">Mise à jour…</span>
          ) : null}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
