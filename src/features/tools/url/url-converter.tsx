"use client";

import { ArrowUpDownIcon, Trash2Icon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { SegmentedControl } from "@/components/common/segmented-control";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { decodeUrl, encodeUrl, parseUrl, type UrlEncodeMode } from "./url-codec";

type Mode = "encode" | "decode";

const MODES = [
  { value: "encode", label: "Encoder" },
  { value: "decode", label: "Décoder" },
] as const;

const ENCODE_TARGETS = [
  { value: "component", label: "Une valeur" },
  { value: "full", label: "Une URL complète" },
] as const;

export function UrlConverter() {
  const [mode, setMode] = useState<Mode>("encode");
  const [target, setTarget] = useState<UrlEncodeMode>("component");
  const [plusAsSpace, setPlusAsSpace] = useState(false);
  const [input, setInput] = useState("");
  const inputId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();
  const partsTitleId = useId();

  let output = "";
  let error: string | undefined;
  if (input) {
    if (mode === "encode") output = encodeUrl(input, target);
    else {
      const decoded = decodeUrl(input, plusAsSpace);
      if (decoded.ok) output = decoded.value;
      else error = decoded.error;
    }
  }

  const parts = parseUrl(mode === "decode" && output ? output : input);

  function swap() {
    setMode(mode === "encode" ? "decode" : "encode");
    setInput(output);
  }

  return (
    <div className="flex flex-col gap-6">
      <WorkspaceGrid>
        <Pane
          title="Entrée"
          titleId={inputTitleId}
          actions={
            <Button variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
              <Trash2Icon aria-hidden="true" data-icon="inline-start" />
              Effacer
            </Button>
          }
        >
          <SegmentedControl legend="Opération" value={mode} options={MODES} onChange={setMode} />
          {mode === "encode" ? (
            <SegmentedControl
              legend="Ce que vous encodez"
              value={target}
              options={ENCODE_TARGETS}
              onChange={setTarget}
            />
          ) : null}
          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-sm font-medium">
              {mode === "encode" ? "Texte ou URL à encoder" : "URL ou texte encodé"}
            </label>
            <Textarea
              id={inputId}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              aria-invalid={error ? true : undefined}
              placeholder={
                mode === "encode"
                  ? "Ex. prix en ariary & TVA"
                  : "Ex. https://exemple.mg/recherche?q=caf%C3%A9"
              }
              className="field-sizing-fixed min-h-40 resize-y font-mono text-sm md:text-sm"
            />
          </div>
          {mode === "encode" ? (
            <>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {target === "component"
                  ? "Pour une valeur de paramètre : tous les caractères spéciaux, y compris / ? & = #, sont encodés."
                  : "Pour une adresse complète : la structure (/, ?, &, =, #) est conservée, seuls les espaces et caractères accentués sont encodés."}
              </p>
              {target === "component" && /^[a-z][a-z\d+.-]*:\/\//i.test(input.trim()) ? (
                <p className="flex flex-wrap items-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm text-accent-foreground">
                  Vous avez saisi une adresse complète : voulez-vous conserver sa structure ?
                  <Button variant="outline" size="sm" onClick={() => setTarget("full")}>
                    Encoder comme URL complète
                  </Button>
                </p>
              ) : null}
            </>
          ) : (
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={plusAsSpace}
                onChange={(event) => setPlusAsSpace(event.target.checked)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span>
                Traiter « + » comme un espace
                <span className="block text-xs text-muted-foreground">
                  Pour les données envoyées par un formulaire HTML.
                </span>
              </span>
            </label>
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
                <Button variant="outline" size="sm" onClick={swap}>
                  <ArrowUpDownIcon aria-hidden="true" data-icon="inline-start" />
                  Inverser
                </Button>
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
                aria-label={mode === "encode" ? "Texte encodé" : "Texte décodé"}
                className="max-h-80 overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed break-all whitespace-pre-wrap"
              >
                {output}
              </pre>
            ) : (
              <p className="py-6 text-sm leading-relaxed text-muted-foreground">
                Le résultat s&apos;affiche ici à chaque saisie. Collez une URL complète pour voir
                aussi le détail de ses paramètres.
              </p>
            )}
          </div>
        </Pane>
      </WorkspaceGrid>

      {parts ? (
        <section
          aria-labelledby={partsTitleId}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h2 id={partsTitleId} className="text-lg font-semibold">
            Analyse de l&apos;URL
          </h2>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
            {[
              ["Protocole", parts.protocol],
              ["Hôte", parts.host],
              ["Port", parts.port || "par défaut"],
              ["Chemin", parts.pathname],
              ["Fragment", parts.hash || "aucun"],
            ].map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-mono break-all">{value}</dd>
              </div>
            ))}
          </dl>
          {parts.params.length > 0 ? (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[20rem] text-left text-sm">
                <caption className="mb-2 text-left font-medium">
                  Paramètres ({parts.params.length}), valeurs décodées
                </caption>
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Nom
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Valeur
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {parts.params.map((param, index) => (
                    <tr
                      key={`${param.key}-${index}`}
                      className="border-b border-border/60 last:border-0"
                    >
                      <td className="py-2 pr-4 align-top font-mono break-all">{param.key}</td>
                      <td className="py-2 font-mono break-all">{param.value || "(vide)"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Cette URL n&apos;a pas de paramètres.
            </p>
          )}
        </section>
      ) : null}
    </div>
  );
}
