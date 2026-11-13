"use client";

import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  ShieldAlertIcon,
  Trash2Icon,
} from "lucide-react";
import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatRelative } from "@/features/tools/timestamp/timestamp";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { CLAIM_LABELS, decodeJwt, isUnsigned, jwtStatus, TIME_CLAIMS, type JwtStatus } from "./jwt";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "medium" });

const STATUS_DISPLAY: Record<
  JwtStatus,
  { label: string; tone: "success" | "danger" | "warning" | "muted" }
> = {
  valid: { label: "Jeton en cours de validité", tone: "success" },
  expired: { label: "Jeton expiré", tone: "danger" },
  "not-yet-valid": { label: "Jeton pas encore valide", tone: "warning" },
  "no-expiry": { label: "Pas de date d'expiration", tone: "muted" },
};

function JsonBlock({ title, value }: { title: string; value: Record<string, unknown> }) {
  const json = JSON.stringify(value, null, 2);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <CopyButton value={json} size="sm" variant="ghost" />
      </div>
      <pre
        tabIndex={0}
        aria-label={title}
        className="max-h-72 overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-sm leading-relaxed"
      >
        {json}
      </pre>
    </div>
  );
}

export function JwtDecoder() {
  const [token, setToken] = useState("");
  const now = useNow();
  const inputId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const result = token.trim() ? decodeJwt(token) : null;
  const decoded = result?.ok ? result.value : null;
  const status = decoded && now !== null ? jwtStatus(decoded.payload, now) : null;
  const claims = decoded
    ? Object.entries(decoded.payload).filter(([key]) => key in CLAIM_LABELS)
    : [];

  return (
    <WorkspaceGrid>
      <Pane
        title="Jeton"
        titleId={inputTitleId}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setToken("")} disabled={!token}>
            <Trash2Icon aria-hidden="true" data-icon="inline-start" />
            Effacer
          </Button>
        }
      >
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            Jeton JWT
          </label>
          <Textarea
            id={inputId}
            value={token}
            onChange={(event) => setToken(event.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            aria-invalid={result && !result.ok ? true : undefined}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
            className="field-sizing-fixed min-h-48 resize-y font-mono text-sm break-all md:text-sm"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Le préfixe « Bearer » est accepté. Le jeton est décodé dans votre navigateur, jamais
            envoyé. Évitez tout de même de partager un jeton encore valide.
          </p>
        </div>
        <p className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          <ShieldAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Décoder n&apos;est pas vérifier : la signature n&apos;est pas contrôlée. Ne vous fiez
          jamais au contenu d&apos;un jeton sans vérifier sa signature côté serveur.
        </p>
      </Pane>

      <Pane title="Contenu décodé" titleId={resultTitleId} tone="result">
        <div aria-live="polite" className="flex flex-col gap-5">
          {!result ? (
            <p className="py-6 text-sm leading-relaxed text-muted-foreground">
              Collez un jeton JWT : son en-tête, son contenu et ses dates s&apos;affichent ici.
            </p>
          ) : !result.ok ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive-soft p-4 text-sm font-medium text-destructive"
            >
              <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {result.error}
            </p>
          ) : decoded ? (
            <>
              <div className="flex flex-wrap gap-2">
                {status ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium",
                      STATUS_DISPLAY[status].tone === "success" && "bg-success-soft text-success",
                      STATUS_DISPLAY[status].tone === "danger" &&
                        "bg-destructive-soft text-destructive",
                      STATUS_DISPLAY[status].tone === "warning" && "bg-warning-soft text-warning",
                      STATUS_DISPLAY[status].tone === "muted" && "bg-muted text-muted-foreground",
                    )}
                  >
                    {status === "valid" ? (
                      <CircleCheckIcon aria-hidden="true" className="size-4" />
                    ) : (
                      <ClockIcon aria-hidden="true" className="size-4" />
                    )}
                    {STATUS_DISPLAY[status].label}
                  </span>
                ) : null}
                {isUnsigned(decoded.header) ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive-soft px-3 py-1 text-sm font-medium text-destructive">
                    <ShieldAlertIcon aria-hidden="true" className="size-4" />
                    Jeton non signé (alg : none)
                  </span>
                ) : null}
              </div>

              {claims.length > 0 ? (
                <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[12rem_1fr]">
                  {claims.map(([key, value]) => {
                    const isTime =
                      (TIME_CLAIMS as readonly string[]).includes(key) && typeof value === "number";
                    return (
                      <div key={key} className="contents">
                        <dt className="text-muted-foreground">
                          {CLAIM_LABELS[key]} <code className="text-xs">{key}</code>
                        </dt>
                        <dd className="break-all">
                          {isTime ? (
                            <>
                              {dateFormatter.format(new Date((value as number) * 1000))}
                              {now !== null ? (
                                <span className="text-muted-foreground">
                                  {" "}
                                  ({formatRelative((value as number) * 1000, now)})
                                </span>
                              ) : null}
                            </>
                          ) : (
                            <span className="font-mono">{JSON.stringify(value)}</span>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              ) : null}

              <JsonBlock title="En-tête" value={decoded.header} />
              <JsonBlock title="Contenu (payload)" value={decoded.payload} />
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">Signature (non vérifiée)</h3>
                <p className="rounded-xl border border-border bg-card p-3 font-mono text-xs break-all text-muted-foreground">
                  {decoded.signature || "(vide)"}
                </p>
              </div>
            </>
          ) : null}
        </div>
      </Pane>
    </WorkspaceGrid>
  );
}
