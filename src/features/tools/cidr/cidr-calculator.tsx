"use client";

import { useId, useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import { Pane, WorkspaceGrid } from "@/components/tools/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computeSubnet, formatIPv4, parseCidr, toBinary } from "./cidr";

const EXAMPLES = ["192.168.1.10/24", "10.0.0.0/8", "172.16.5.130/26", "192.168.1.10 255.255.255.0"];

const count = new Intl.NumberFormat("fr-FR");

export function CidrCalculator() {
  const [input, setInput] = useState("192.168.1.10/24");
  const inputId = useId();
  const inputTitleId = useId();
  const resultTitleId = useId();

  const parsed = parseCidr(input);
  const subnet = parsed.ok ? computeSubnet(parsed.ip, parsed.prefix) : null;

  const rows: [string, string][] = subnet
    ? [
        ["Adresse réseau", `${formatIPv4(subnet.network)}/${subnet.prefix}`],
        ["Masque", formatIPv4(subnet.mask)],
        ["Masque inversé (wildcard)", formatIPv4(subnet.wildcard)],
        [
          "Adresse de diffusion (broadcast)",
          subnet.prefix >= 31 ? "aucune" : formatIPv4(subnet.broadcast),
        ],
        ["Première adresse utilisable", formatIPv4(subnet.firstHost)],
        ["Dernière adresse utilisable", formatIPv4(subnet.lastHost)],
        ["Adresses utilisables", count.format(subnet.usableHosts)],
        ["Total d'adresses", count.format(subnet.totalAddresses)],
        ["Type d'adresse", subnet.scope],
      ]
    : [];

  const summary = rows.map(([label, value]) => `${label} : ${value}`).join("\n");

  return (
    <WorkspaceGrid>
      <Pane title="Adresse" titleId={inputTitleId}>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-sm font-medium">
            Adresse IPv4 et préfixe (ou masque)
          </label>
          <Input
            id={inputId}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            inputMode="decimal"
            aria-invalid={!parsed.ok && input.trim() ? true : undefined}
            aria-describedby={!parsed.ok ? `${inputId}-erreur` : undefined}
            placeholder="192.168.1.10/24"
            className="h-11 font-mono text-lg md:text-lg"
          />
          {!parsed.ok ? (
            <p id={`${inputId}-erreur`} role="alert" className="text-sm text-destructive">
              {parsed.error}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Exemples</span>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <Button
                key={example}
                variant="outline"
                size="sm"
                onClick={() => setInput(example)}
                className="font-mono"
              >
                {example}
              </Button>
            ))}
          </div>
        </div>
        {subnet && parsed.ok ? (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">En binaire</span>
            <pre className="overflow-x-auto rounded-xl border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
              {`Adresse ${toBinary(parsed.ip)}\nMasque  ${toBinary(subnet.mask)}\nRéseau  ${toBinary(subnet.network)}`}
            </pre>
          </div>
        ) : null}
        <p className="text-xs text-muted-foreground">IPv4 uniquement pour le moment.</p>
      </Pane>

      <Pane
        title="Sous-réseau"
        titleId={resultTitleId}
        tone="result"
        actions={subnet ? <CopyButton value={summary} size="sm" label="Copier le détail" /> : null}
      >
        <div aria-live="polite">
          {subnet ? (
            <dl>
              {rows.map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 py-2.5 last:border-b-0"
                >
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-mono text-sm font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="py-6 text-sm text-muted-foreground">
              Saisissez une adresse comme 192.168.1.10/24 pour obtenir le détail du sous-réseau.
            </p>
          )}
        </div>
        {subnet && subnet.prefix >= 31 ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {subnet.prefix === 31
              ? "Un /31 sert aux liaisons point à point (RFC 3021) : ses deux adresses sont utilisables, sans adresse réseau ni broadcast."
              : "Un /32 désigne une seule adresse, par exemple une règle de pare-feu pour un hôte précis."}
          </p>
        ) : null}
      </Pane>
    </WorkspaceGrid>
  );
}
