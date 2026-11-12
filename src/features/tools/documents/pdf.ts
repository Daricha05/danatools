import { jsPDF } from "jspdf";
import { formatMoney } from "@/features/tools/currency/currency";
import { formatNumber, formatPercent } from "@/lib/number";
import { formatDocumentDate } from "./format";
import type { BusinessDocument, Party } from "./model";
import { toPdfText } from "./pdf-text";
import { computeTotals } from "./totals";

/**
 * Génération du PDF dans le navigateur (aucun envoi au serveur). Ce module importe jsPDF :
 * il est chargé à la demande, au clic sur « Télécharger le PDF ».
 */

const PAGE = { width: 210, height: 297, margin: 16 };
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const BOTTOM_LIMIT = PAGE.height - 22;

const INK: [number, number, number] = [17, 24, 39];
const MUTED: [number, number, number] = [90, 106, 128];
const BRAND: [number, number, number] = [109, 74, 255];
const BRAND_SOFT: [number, number, number] = [239, 235, 255];
const RULE: [number, number, number] = [226, 232, 240];

/** Colonnes du tableau (largeurs en mm, total = largeur utile). */
const COLUMNS = [
  { key: "description", label: "Désignation", width: 72, align: "left" },
  { key: "quantity", label: "Qté", width: 16, align: "right" },
  { key: "unitPrice", label: "Prix unit. HT", width: 27, align: "right" },
  { key: "discount", label: "Remise", width: 16, align: "right" },
  { key: "tax", label: "TVA", width: 14, align: "right" },
  { key: "net", label: "Total HT", width: 33, align: "right" },
] as const;

function partyLines(party: Party): string[] {
  return [
    ...party.address.split("\n"),
    party.phone && `Tél. : ${party.phone}`,
    party.email,
    party.taxId,
  ].filter((line): line is string => Boolean(line && line.trim()));
}

export function buildDocumentPdf(doc: BusinessDocument): jsPDF {
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const totals = computeTotals(doc);
  const isInvoice = doc.kind === "invoice";
  const text = (value: string) => toPdfText(value);
  const amount = (value: number) => text(formatNumber(value, totals.decimals));
  const money = (value: number) => text(formatMoney(value, doc.currency));

  pdf.setProperties({
    title: text(`${isInvoice ? "Facture" : "Devis"} ${doc.number}`),
    subject: text(`${isInvoice ? "Facture" : "Devis"} pour ${doc.client.name}`),
    creator: "DanaTools",
  });

  const setText = (size: number, color = INK, style: "normal" | "bold" = "normal") => {
    pdf.setFont("helvetica", style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
  };

  // En-tête : logo et vendeur à gauche, titre et références à droite.
  let leftY = PAGE.margin;
  if (doc.logo) {
    try {
      const props = pdf.getImageProperties(doc.logo);
      const scale = Math.min(42 / props.width, 18 / props.height);
      const width = props.width * scale;
      const height = props.height * scale;
      pdf.addImage(doc.logo, props.fileType, PAGE.margin, leftY, width, height);
      leftY += height + 5;
    } catch {
      // Image illisible : le document reste généré sans logo.
    }
  }
  setText(12, INK, "bold");
  const sellerName = pdf.splitTextToSize(text(doc.seller.name), 95) as string[];
  pdf.text(sellerName, PAGE.margin, leftY + 4);
  leftY += sellerName.length * 5 + 2;
  setText(9, MUTED);
  for (const line of partyLines(doc.seller)) {
    const wrapped = pdf.splitTextToSize(text(line), 95) as string[];
    pdf.text(wrapped, PAGE.margin, leftY + 3);
    leftY += wrapped.length * 4;
  }

  const right = PAGE.width - PAGE.margin;
  setText(24, BRAND, "bold");
  pdf.text(isInvoice ? "FACTURE" : "DEVIS", right, PAGE.margin + 8, { align: "right" });
  setText(10, INK, "bold");
  pdf.text(text(`N° ${doc.number}`), right, PAGE.margin + 15, { align: "right" });
  setText(9, MUTED);
  let rightY = PAGE.margin + 20;
  const meta = [
    `Date : ${formatDocumentDate(doc.issueDate)}`,
    doc.dueDate
      ? isInvoice
        ? `Échéance : ${formatDocumentDate(doc.dueDate)}`
        : `Valable jusqu'au : ${formatDocumentDate(doc.dueDate)}`
      : "",
    `Devise : ${doc.currency}`,
  ].filter(Boolean);
  for (const line of meta) {
    pdf.text(text(line), right, rightY, { align: "right" });
    rightY += 4.5;
  }

  // Client.
  let y = Math.max(leftY, rightY) + 8;
  const clientX = PAGE.width / 2 + 6;
  const clientWidth = right - clientX;
  const clientDetails = partyLines(doc.client).flatMap(
    (line) => pdf.splitTextToSize(text(line), clientWidth - 8) as string[],
  );
  setText(11, INK, "bold");
  const clientName = pdf.splitTextToSize(text(doc.client.name), clientWidth - 8) as string[];
  const boxHeight = 10 + clientName.length * 5 + clientDetails.length * 4;
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(...RULE);
  pdf.roundedRect(clientX, y, clientWidth, boxHeight, 2, 2, "FD");
  setText(8, MUTED, "bold");
  pdf.text(isInvoice ? "FACTURÉ À" : "DESTINATAIRE", clientX + 4, y + 6);
  setText(11, INK, "bold");
  pdf.text(clientName, clientX + 4, y + 11.5);
  setText(9, MUTED);
  pdf.text(clientDetails, clientX + 4, y + 11.5 + clientName.length * 5);
  y += boxHeight + 10;

  // Tableau des lignes, paginé.
  const drawHeader = () => {
    pdf.setFillColor(...BRAND_SOFT);
    pdf.rect(PAGE.margin, y, CONTENT_WIDTH, 8, "F");
    setText(8.5, INK, "bold");
    let x = PAGE.margin;
    for (const column of COLUMNS) {
      const tx = column.align === "right" ? x + column.width - 2 : x + 2;
      pdf.text(column.label, tx, y + 5.3, { align: column.align });
      x += column.width;
    }
    y += 8;
  };
  drawHeader();

  doc.lines.forEach((line, index) => {
    const lineTotals = totals.lines[index]!;
    setText(9, INK);
    const description = pdf.splitTextToSize(
      text(line.description),
      COLUMNS[0].width - 4,
    ) as string[];
    const rowHeight = Math.max(7, description.length * 4 + 3);
    if (y + rowHeight > BOTTOM_LIMIT) {
      pdf.addPage();
      y = PAGE.margin;
      drawHeader();
      setText(9, INK);
    }
    const cells = [
      description,
      text(formatNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)),
      amount(line.unitPrice),
      line.discountPercent ? text(formatPercent(line.discountPercent)) : "-",
      text(formatPercent(line.taxRate)),
      amount(lineTotals.net),
    ];
    let x = PAGE.margin;
    COLUMNS.forEach((column, columnIndex) => {
      const tx = column.align === "right" ? x + column.width - 2 : x + 2;
      pdf.text(cells[columnIndex]!, tx, y + 4.8, { align: column.align });
      x += column.width;
    });
    y += rowHeight;
    pdf.setDrawColor(...RULE);
    pdf.line(PAGE.margin, y, right, y);
  });

  // Totaux.
  const totalRows: { label: string; value: string; strong?: boolean }[] = [
    { label: "Total HT", value: money(totals.subtotal) },
    ...(totals.totalDiscount > 0
      ? [{ label: "dont remises accordées", value: money(totals.totalDiscount) }]
      : []),
    ...totals.taxes.map((group) => ({
      label: `TVA ${formatPercent(group.rate)} sur ${amount(group.base)}`,
      value: money(group.amount),
    })),
    {
      label: isInvoice ? "Total TTC" : "Total estimatif TTC",
      value: money(totals.total),
      strong: true,
    },
    ...(isInvoice && totals.deposit > 0
      ? [
          { label: "Acompte versé", value: `- ${money(totals.deposit)}` },
          { label: "Reste à payer", value: money(totals.balanceDue), strong: true },
        ]
      : []),
  ];
  const totalsHeight = totalRows.length * 7 + 4;
  if (y + totalsHeight + 6 > BOTTOM_LIMIT) {
    pdf.addPage();
    y = PAGE.margin;
  }
  y += 6;
  const labelX = PAGE.width / 2 + 6;
  for (const row of totalRows) {
    if (row.strong) {
      pdf.setFillColor(...BRAND_SOFT);
      pdf.rect(labelX - 3, y - 4.8, right - labelX + 3, 7, "F");
    }
    setText(row.strong ? 10.5 : 9.5, row.strong ? INK : MUTED, row.strong ? "bold" : "normal");
    pdf.text(text(row.label), labelX, y);
    setText(row.strong ? 10.5 : 9.5, INK, row.strong ? "bold" : "normal");
    pdf.text(row.value, right - 2, y, { align: "right" });
    y += 7;
  }

  // Conditions et notes.
  const blocks = [
    doc.paymentTerms && {
      title: isInvoice ? "Conditions de paiement" : "Conditions",
      body: doc.paymentTerms,
    },
    doc.notes && { title: "Notes", body: doc.notes },
  ].filter((block): block is { title: string; body: string } => Boolean(block));
  y += 6;
  for (const block of blocks) {
    setText(9, MUTED);
    const body = pdf.splitTextToSize(text(block.body), CONTENT_WIDTH) as string[];
    if (y + 6 + body.length * 4 > BOTTOM_LIMIT) {
      pdf.addPage();
      y = PAGE.margin;
    }
    setText(9, INK, "bold");
    pdf.text(text(block.title), PAGE.margin, y);
    setText(9, MUTED);
    pdf.text(body, PAGE.margin, y + 5);
    y += 9 + body.length * 4;
  }

  // Devis : zone d'acceptation par le client.
  if (!isInvoice) {
    if (y + 34 > BOTTOM_LIMIT) {
      pdf.addPage();
      y = PAGE.margin;
    }
    const boxX = PAGE.width / 2 + 6;
    pdf.setDrawColor(...RULE);
    pdf.roundedRect(boxX, y, right - boxX, 30, 2, 2, "S");
    setText(9, INK, "bold");
    pdf.text("Bon pour accord", boxX + 4, y + 6);
    setText(8, MUTED);
    pdf.text(
      pdf.splitTextToSize(
        text("Date, signature et cachet du client, précédés de la mention « Bon pour accord »."),
        right - boxX - 8,
      ) as string[],
      boxX + 4,
      y + 11,
    );
  }

  // Pied de page : numérotation.
  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    pdf.setPage(page);
    setText(8, MUTED);
    pdf.text(
      text(`${isInvoice ? "Facture" : "Devis"} ${doc.number} - Page ${page} / ${pageCount}`),
      PAGE.width / 2,
      PAGE.height - 10,
      { align: "center" },
    );
  }

  return pdf;
}

export function buildDocumentPdfBlob(doc: BusinessDocument): Blob {
  return buildDocumentPdf(doc).output("blob");
}
