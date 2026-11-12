"use client";

import { CircleAlertIcon, CircleCheckIcon, CrosshairIcon, Trash2Icon } from "lucide-react";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { DownloadButton } from "@/components/common/download-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { formatJson, minifyJson, parseJson, type JsonIndent } from "./json";

type OutputMode = "format" | "minify";

const MODES = [
  { value: "format", label: "Formater" },
  { value: "minify", label: "Minifier" },
] as const;

const SAMPLE = `{"facture":{"numero":"2026-042","client":"Société Exemple","devise":"MGA","lignes":[{"designation":"Création de site web","quantite":1,"prixUnitaire":2500000},{"designation":"Maintenance mensuelle","quantite":3,"prixUnitaire":150000}],"payee":false}}`;

/** Au-delà, la sortie est affichée sans numéros de ligne pour rester fluide. */
const MAX_NUMBERED_LINES = 3000;

export function JsonFormatter() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<OutputMode>("format");
  const [indent, setIndent] = useState<JsonIndent>("2");
  const deferredInput = useDeferredValue(input);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const indentId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const parsed = useMemo(
    () => (deferredInput.trim() === "" ? null : parseJson(deferredInput)),
    [deferredInput],
  );
  const output = useMemo(() => {
    if (!parsed?.ok) return "";
    return mode === "format" ? formatJson(parsed.value, indent) : minifyJson(parsed.value);
  }, [parsed, mode, indent]);

  const error = parsed && !parsed.ok ? parsed.error : null;
  const errorLine =
    error?.line !== undefined ? (deferredInput.split("\n")[error.line - 1] ?? "") : null;

  function goToError() {
    const textarea = textareaRef.current;
    if (!textarea || error?.position === undefined) return;
    textarea.focus();
    textarea.setSelectionRange(error.position, error.position + 1);
  }

  const outputLines = output.split("\n");

  return (
    <WorkspaceGrid>
      <Pane
        title="Votre JSON"
        titleId={inputTitleId}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setInput(SAMPLE)}>
              Exemple
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
              <Trash2Icon aria-hidden="true" data-icon="inline-start" />
              Effacer
            </Button>
          </>
        }
      >
        <label htmlFor={inputId} className="sr-only">
          JSON à valider
        </label>
        <Textarea
          ref={textareaRef}
          id={inputId}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder='Collez votre JSON ici, par exemple {"nom": "DanaTools"}'
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={error ? true : undefined}
          className="field-sizing-fixed min-h-80 resize-y font-mono text-sm leading-relaxed md:text-sm lg:min-h-[28rem]"
        />
        <div aria-live="polite">
          {error ? (
            <div className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm text-destructive">
              <p className="flex items-start gap-2 font-medium">
                <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>
                  {error.line !== undefined
                    ? `Erreur ligne ${error.line}, colonne ${error.column} : `
                    : ""}
                  {error.message}
                </span>
              </p>
              {errorLine !== null && error.column !== undefined ? (
                <pre
                  aria-hidden="true"
                  className="overflow-x-auto rounded-md bg-card px-3 py-2 font-mono text-xs text-foreground"
                >
                  {errorLine.length > 200 ? `${errorLine.slice(0, 200)}…` : errorLine}
                  {"\n"}
                  <span className="text-destructive">
                    {" ".repeat(Math.min(error.column - 1, 200))}^
                  </span>
                </pre>
              ) : null}
              {error.position !== undefined ? (
                <Button variant="outline" size="sm" className="self-start" onClick={goToError}>
                  <CrosshairIcon aria-hidden="true" data-icon="inline-start" />
                  Aller à l&apos;erreur
                </Button>
              ) : null}
            </div>
          ) : parsed?.ok ? (
            <p className="flex items-center gap-2 text-sm font-medium text-success">
              <CircleCheckIcon aria-hidden="true" className="size-4" />
              JSON valide
            </p>
          ) : null}
        </div>
      </Pane>

      <Pane
        title="Résultat"
        titleId={resultTitleId}
        tone="result"
        actions={
          output ? (
            <>
              <CopyButton value={output} size="sm" />
              <DownloadButton
                size="sm"
                variant="outline"
                filename={mode === "format" ? "donnees-formatees.json" : "donnees-minifiees.json"}
                getContent={() => new Blob([output], { type: "application/json" })}
              />
            </>
          ) : null
        }
      >
        <div className="flex flex-wrap items-end gap-4">
          <SegmentedControl
            legend="Présentation"
            value={mode}
            options={MODES}
            onChange={setMode}
            className="min-w-56 flex-1"
          />
          {mode === "format" ? (
            <div className="flex flex-col gap-2">
              <label htmlFor={indentId} className="text-sm font-medium">
                Indentation
              </label>
              <NativeSelect
                id={indentId}
                value={indent}
                onChange={(event) => setIndent(event.target.value as JsonIndent)}
                className="[&_select]:h-10"
              >
                <NativeSelectOption value="2">2 espaces</NativeSelectOption>
                <NativeSelectOption value="4">4 espaces</NativeSelectOption>
                <NativeSelectOption value="tab">Tabulation</NativeSelectOption>
              </NativeSelect>
            </div>
          ) : null}
        </div>

        {output ? (
          <pre
            tabIndex={0}
            aria-label="JSON obtenu"
            className="max-h-[32rem] overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed [tab-size:2]"
          >
            {outputLines.length <= MAX_NUMBERED_LINES && mode === "format" ? (
              <code className="grid grid-cols-[auto_1fr] gap-x-4">
                {outputLines.map((line, index) => (
                  <span key={index} className="contents">
                    <span
                      aria-hidden="true"
                      className="text-right text-muted-foreground select-none"
                    >
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </span>
                ))}
              </code>
            ) : (
              <code className="break-all whitespace-pre-wrap">{output}</code>
            )}
          </pre>
        ) : (
          <p className="py-6 text-sm leading-relaxed text-muted-foreground">
            Collez un JSON à gauche : il est validé à chaque saisie, puis formaté ou minifié ici.
            Tout est traité dans votre navigateur, rien n&apos;est envoyé.
          </p>
        )}
      </Pane>
    </WorkspaceGrid>
  );
}
