"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { highlightSegments, MAX_MATCHES, type RegexFlag } from "./regex";
import { useRegexWorker } from "./use-regex-worker";

const FLAG_LABELS: Record<RegexFlag, string> = {
  g: "Toutes les correspondances",
  i: "Ignorer la casse",
  m: "Multiligne (^ et $ par ligne)",
  s: "Le point inclut les retours à la ligne",
  u: "Unicode",
};

const EXAMPLE_PATTERN = "(?<jour>\\d{2})/(?<mois>\\d{2})/(?<annee>\\d{4})";
const EXAMPLE_TEXT =
  "Facture FAC-2026-014 émise le 13/11/2026, échéance le 13/12/2026.\nDevis DEV-2026-009 du 02/11/2026.";

/** Nombre de correspondances détaillées dans le tableau (toutes restent surlignées). */
const LISTED_MATCHES = 50;

export function RegexTester() {
  const [pattern, setPattern] = useState(EXAMPLE_PATTERN);
  const [flags, setFlags] = useState<RegexFlag[]>(["g"]);
  const [text, setText] = useState(EXAMPLE_TEXT);
  const [replacement, setReplacement] = useState("");
  const patternId = useId();
  const textId = useId();
  const replacementId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const flagString = flags.join("");
  const { result, pending } = useRegexWorker({
    pattern,
    flags: flagString,
    text,
    ...(replacement !== "" ? { replacement } : {}),
  });

  const matches = result?.ok ? result.matches : [];
  const segments = result?.ok ? highlightSegments(text, matches) : [];

  function toggleFlag(flag: RegexFlag, enabled: boolean) {
    setFlags((current) => (enabled ? [...current, flag] : current.filter((f) => f !== flag)));
  }

  return (
    <WorkspaceGrid>
      <Pane title="Expression et texte" titleId={inputTitleId}>
        <div className="flex flex-col gap-2">
          <label htmlFor={patternId} className="text-sm font-medium">
            Expression régulière
          </label>
          <div className="flex items-center rounded-lg border border-input bg-transparent font-mono focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
            <span aria-hidden="true" className="pl-3 text-muted-foreground">
              /
            </span>
            <input
              id={patternId}
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-invalid={result && !result.ok ? true : undefined}
              className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"
            />
            <span aria-hidden="true" className="pr-3 text-muted-foreground">
              /{flagString}
            </span>
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Options</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(FLAG_LABELS) as RegexFlag[]).map((flag) => (
              <label key={flag} className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={flags.includes(flag)}
                  onChange={(event) => toggleFlag(flag, event.target.checked)}
                  className="size-4 accent-primary"
                />
                <span>
                  {FLAG_LABELS[flag]} <code className="text-xs text-muted-foreground">{flag}</code>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor={textId} className="text-sm font-medium">
            Texte à tester
          </label>
          <Textarea
            id={textId}
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            className="field-sizing-fixed min-h-40 resize-y font-mono text-sm md:text-sm"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={replacementId} className="text-sm font-medium">
            Remplacer par (facultatif)
          </label>
          <Input
            id={replacementId}
            value={replacement}
            onChange={(event) => setReplacement(event.target.value)}
            placeholder="Ex. $<annee>-$<mois>-$<jour>"
            spellCheck={false}
            autoComplete="off"
            className="h-10 font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            $1, $2… pour les groupes numérotés, $&lt;nom&gt; pour les groupes nommés, $&amp; pour la
            correspondance entière.
          </p>
        </div>
      </Pane>

      <Pane title="Résultat" titleId={resultTitleId} tone="result">
        <div aria-live="polite" className="flex flex-col gap-4">
          {result && !result.ok ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm font-medium text-destructive"
            >
              <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {result.error}
            </p>
          ) : (
            <p className="flex items-center gap-2 text-sm font-medium">
              {pending ? <Spinner aria-hidden="true" role="presentation" /> : null}
              {pattern === ""
                ? "Saisissez une expression régulière."
                : result
                  ? matches.length === 0
                    ? "Aucune correspondance."
                    : `${matches.length}${result.truncated ? "+" : ""} correspondance${matches.length > 1 ? "s" : ""}`
                  : "Analyse…"}
            </p>
          )}
          {result?.ok && result.truncated ? (
            <p className="text-xs text-warning">
              Affichage limité aux {MAX_MATCHES} premières correspondances.
            </p>
          ) : null}
        </div>

        {result?.ok && text ? (
          <pre
            tabIndex={0}
            aria-label="Texte avec les correspondances surlignées"
            className="max-h-72 overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap"
          >
            {segments.map((segment, index) =>
              segment.match === null ? (
                <span key={index}>{segment.text}</span>
              ) : (
                <mark
                  key={index}
                  className={cn(
                    "rounded-sm px-0.5 text-foreground",
                    segment.match % 2 === 0 ? "bg-primary/25" : "bg-warning/30",
                  )}
                >
                  {segment.text}
                </mark>
              ),
            )}
          </pre>
        ) : null}

        {matches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-left text-sm">
              <caption className="mb-2 text-left font-medium">
                Détail{matches.length > LISTED_MATCHES ? ` des ${LISTED_MATCHES} premières` : ""}
              </caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    #
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Position
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Correspondance
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Groupes
                  </th>
                </tr>
              </thead>
              <tbody>
                {matches.slice(0, LISTED_MATCHES).map((match, index) => (
                  <tr key={index} className="border-b border-border/60 align-top last:border-0">
                    <td className="py-2 pr-3 tabular-nums">{index + 1}</td>
                    <td className="py-2 pr-3 tabular-nums">
                      {match.start}–{match.end}
                    </td>
                    <td className="py-2 pr-3 font-mono break-all">{match.text || "(vide)"}</td>
                    <td className="py-2 font-mono text-xs">
                      {match.groups.length === 0
                        ? "-"
                        : match.groups.map((group) => (
                            <div key={group.index} className="break-all">
                              <span className="text-muted-foreground">
                                {group.name ?? group.index} :
                              </span>{" "}
                              {group.value ?? "(non capturé)"}
                            </div>
                          ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {result?.ok && result.replaced !== undefined ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">Texte après remplacement</h3>
              <CopyButton value={result.replaced} size="sm" />
            </div>
            <pre
              tabIndex={0}
              aria-label="Texte après remplacement"
              className="max-h-60 overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap"
            >
              {result.replaced}
            </pre>
          </div>
        ) : null}
      </Pane>
    </WorkspaceGrid>
  );
}
