import { formatMoney } from "@/features/tools/currency/currency";
import { formatNumber, formatPercent } from "@/lib/number";
import { cn } from "@/lib/utils";
import type { BusinessDocument, Party } from "./model";
import { formatDocumentDate } from "./format";
import { computeTotals } from "./totals";

function PartyDetails({ party }: { party: Party }) {
  const lines = [
    ...party.address.split("\n"),
    party.phone && `Tél. : ${party.phone}`,
    party.email,
    party.taxId,
  ].filter((line) => line && line.trim());
  return (
    <div className="text-[11px] leading-snug text-[#5a6a80]">
      {lines.map((line, index) => (
        <p key={index}>{line}</p>
      ))}
    </div>
  );
}

/**
 * Aperçu fidèle au PDF, en « papier » blanc quel que soit le thème : c'est aussi la zone
 * imprimée par le bouton « Imprimer » (copie placée sous <body> par l'éditeur).
 */
export function DocumentPreview({ doc, className }: { doc: BusinessDocument; className?: string }) {
  const totals = computeTotals(doc);
  const isInvoice = doc.kind === "invoice";
  const amount = (value: number) => formatNumber(value, totals.decimals);
  const money = (value: number) => formatMoney(value, doc.currency);
  const placeholder = "text-[#94a3b8] italic";

  return (
    <article
      aria-label={`Aperçu ${isInvoice ? "de la facture" : "du devis"}`}
      className={cn(
        "overflow-hidden rounded-xl bg-white p-5 text-[#111827] [color-scheme:light] shadow-[0_18px_40px_-24px_rgb(17_24_39/0.45)] ring-1 ring-black/5 sm:p-7",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-[60%] min-w-0">
          {doc.logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- image locale (data URL) choisie par l'utilisateur
            <img src={doc.logo} alt="Logo" className="mb-2 max-h-12 max-w-36 object-contain" />
          ) : null}
          <p className={cn("text-sm font-bold break-words", !doc.seller.name && placeholder)}>
            {doc.seller.name || "Votre entreprise"}
          </p>
          <PartyDetails party={doc.seller} />
        </div>
        <div className="text-right">
          <p className="text-2xl font-extrabold tracking-tight text-[#6d4aff]">
            {isInvoice ? "FACTURE" : "DEVIS"}
          </p>
          <p className={cn("text-xs font-semibold", !doc.number && placeholder)}>
            N° {doc.number || "…"}
          </p>
          <div className="mt-1 text-[11px] leading-snug text-[#5a6a80]">
            {doc.issueDate ? <p>Date : {formatDocumentDate(doc.issueDate)}</p> : null}
            {doc.dueDate ? (
              <p>
                {isInvoice ? "Échéance" : "Valable jusqu'au"} : {formatDocumentDate(doc.dueDate)}
              </p>
            ) : null}
            <p>Devise : {doc.currency}</p>
          </div>
        </div>
      </header>

      <div className="mt-5 ml-auto w-full max-w-64 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5">
        <p className="text-[9px] font-bold tracking-wide text-[#5a6a80] uppercase">
          {isInvoice ? "Facturé à" : "Destinataire"}
        </p>
        <p className={cn("text-xs font-bold break-words", !doc.client.name && placeholder)}>
          {doc.client.name || "Nom du client"}
        </p>
        <PartyDetails party={doc.client} />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#efebff] text-left">
              <th scope="col" className="px-2 py-1.5 font-semibold">
                Désignation
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Qté
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Prix unit. HT
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Remise
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                TVA
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Total HT
              </th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((line, index) => (
              <tr key={index} className="border-b border-[#e2e8f0] align-top tabular-nums">
                <td
                  className={cn(
                    "px-2 py-1.5 break-words whitespace-pre-line",
                    !line.description && placeholder,
                  )}
                >
                  {line.description || "Désignation"}
                </td>
                <td className="px-2 py-1.5 text-right">
                  {formatNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)}
                </td>
                <td className="px-2 py-1.5 text-right">{amount(line.unitPrice)}</td>
                <td className="px-2 py-1.5 text-right">
                  {line.discountPercent ? formatPercent(line.discountPercent) : "-"}
                </td>
                <td className="px-2 py-1.5 text-right">{formatPercent(line.taxRate)}</td>
                <td className="px-2 py-1.5 text-right">{amount(totals.lines[index]?.net ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-3 ml-auto w-full max-w-72 text-xs tabular-nums">
        <div className="flex justify-between gap-3 px-2 py-1 text-[#5a6a80]">
          <dt>Total HT</dt>
          <dd className="text-[#111827]">{money(totals.subtotal)}</dd>
        </div>
        {totals.totalDiscount > 0 ? (
          <div className="flex justify-between gap-3 px-2 py-1 text-[#5a6a80]">
            <dt>dont remises accordées</dt>
            <dd className="text-[#111827]">{money(totals.totalDiscount)}</dd>
          </div>
        ) : null}
        {totals.taxes.map((group) => (
          <div key={group.rate} className="flex justify-between gap-3 px-2 py-1 text-[#5a6a80]">
            <dt>
              TVA {formatPercent(group.rate)} sur {amount(group.base)}
            </dt>
            <dd className="text-[#111827]">{money(group.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 bg-[#efebff] px-2 py-1.5 text-sm font-bold">
          <dt>{isInvoice ? "Total TTC" : "Total estimatif TTC"}</dt>
          <dd>{money(totals.total)}</dd>
        </div>
        {isInvoice && totals.deposit > 0 ? (
          <>
            <div className="flex justify-between gap-3 px-2 py-1 text-[#5a6a80]">
              <dt>Acompte versé</dt>
              <dd className="text-[#111827]">- {money(totals.deposit)}</dd>
            </div>
            <div className="flex justify-between gap-3 bg-[#efebff] px-2 py-1.5 text-sm font-bold">
              <dt>Reste à payer</dt>
              <dd>{money(totals.balanceDue)}</dd>
            </div>
          </>
        ) : null}
      </dl>

      {doc.paymentTerms || doc.notes ? (
        <div className="mt-5 space-y-3 text-[11px]">
          {doc.paymentTerms ? (
            <div>
              <p className="font-bold">{isInvoice ? "Conditions de paiement" : "Conditions"}</p>
              <p className="whitespace-pre-line text-[#5a6a80]">{doc.paymentTerms}</p>
            </div>
          ) : null}
          {doc.notes ? (
            <div>
              <p className="font-bold">Notes</p>
              <p className="whitespace-pre-line text-[#5a6a80]">{doc.notes}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      {!isInvoice ? (
        <div className="mt-5 ml-auto h-24 w-full max-w-64 rounded-lg border border-[#e2e8f0] p-3">
          <p className="text-xs font-bold">Bon pour accord</p>
          <p className="mt-1 text-[10px] leading-snug text-[#5a6a80]">
            Date, signature et cachet du client, précédés de la mention « Bon pour accord ».
          </p>
        </div>
      ) : null}
    </article>
  );
}
