import { z } from "zod";
import { CURRENCY_CODES, type CurrencyCode } from "@/features/tools/currency/currency";
import { parseDecimal } from "@/lib/number";

/**
 * Modèle commun à la facture et au devis. Le formulaire manipule des chaînes (saisie française,
 * « 1 250,50 ») ; `toBusinessDocument` les convertit en nombres une fois la saisie validée.
 */

export type DocumentKind = "invoice" | "quote";

export const DOCUMENT_LABELS: Record<DocumentKind, { title: string; numberPrefix: string }> = {
  invoice: { title: "Facture", numberPrefix: "FAC" },
  quote: { title: "Devis", numberPrefix: "DEV" },
};

const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères au maximum.`);
const requiredText = (max: number, message: string) => optionalText(max).min(1, message);

const decimalString = (
  label: string,
  check: (value: number) => boolean,
  message: string,
  { optional = false } = {},
) =>
  z.string().superRefine((raw, ctx) => {
    if (raw.trim() === "") {
      if (!optional) ctx.addIssue({ code: "custom", message: `${label} est obligatoire.` });
      return;
    }
    const value = parseDecimal(raw);
    if (Number.isNaN(value))
      ctx.addIssue({ code: "custom", message: `${label} doit être un nombre.` });
    else if (!check(value)) ctx.addIssue({ code: "custom", message });
  });

const partySchema = (nameMessage: string) =>
  z.object({
    name: requiredText(120, nameMessage),
    address: optionalText(300),
    email: z
      .string()
      .trim()
      .max(120)
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Adresse e-mail invalide."),
    phone: optionalText(40),
    taxId: optionalText(120),
  });

export const lineSchema = z.object({
  description: requiredText(500, "Décrivez la prestation ou le produit."),
  quantity: decimalString(
    "La quantité",
    (v) => v > 0 && v <= 1_000_000_000,
    "La quantité doit être supérieure à 0.",
  ),
  unitPrice: decimalString(
    "Le prix unitaire",
    (v) => v >= 0 && v <= 1_000_000_000_000,
    "Le prix doit être positif ou nul.",
  ),
  discountPercent: decimalString(
    "La remise",
    (v) => v >= 0 && v <= 100,
    "Remise entre 0 et 100 %.",
    {
      optional: true,
    },
  ),
  taxRate: decimalString("Le taux de TVA", (v) => v >= 0 && v <= 100, "Taux entre 0 et 100 %.", {
    optional: true,
  }),
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.");

export const documentSchema = z
  .object({
    kind: z.enum(["invoice", "quote"]),
    number: requiredText(40, "Indiquez le numéro du document."),
    issueDate: isoDate,
    /** Échéance (facture) ou fin de validité (devis). Facultative. */
    dueDate: z.union([z.literal(""), isoDate]),
    currency: z.enum(CURRENCY_CODES as [CurrencyCode, ...CurrencyCode[]]),
    seller: partySchema("Indiquez votre nom ou votre raison sociale."),
    client: partySchema("Indiquez le nom du client."),
    lines: z.array(lineSchema).min(1, "Ajoutez au moins une ligne.").max(200),
    /** Acompte déjà versé (facture uniquement), déduit du total. */
    deposit: decimalString("L'acompte", (v) => v >= 0, "L'acompte doit être positif ou nul.", {
      optional: true,
    }),
    paymentTerms: optionalText(500),
    notes: optionalText(1000),
  })
  .superRefine((doc, ctx) => {
    if (doc.dueDate && doc.issueDate && doc.dueDate < doc.issueDate) {
      ctx.addIssue({
        code: "custom",
        path: ["dueDate"],
        message:
          doc.kind === "invoice"
            ? "L'échéance ne peut pas précéder la date d'émission."
            : "La fin de validité ne peut pas précéder la date du devis.",
      });
    }
  });

export type DocumentFormValues = z.infer<typeof documentSchema>;
export type LineFormValues = z.infer<typeof lineSchema>;

export const EMPTY_LINE: LineFormValues = {
  description: "",
  quantity: "1",
  unitPrice: "",
  discountPercent: "",
  taxRate: "20",
};

const emptyParty = { name: "", address: "", email: "", phone: "", taxId: "" };

export function emptyDocument(kind: DocumentKind): DocumentFormValues {
  return {
    kind,
    number: "",
    issueDate: "",
    dueDate: "",
    currency: "MGA",
    seller: { ...emptyParty },
    client: { ...emptyParty },
    lines: [{ ...EMPTY_LINE }],
    deposit: "",
    paymentTerms: "",
    notes: "",
  };
}

/** Date locale au format AAAA-MM-JJ (champ <input type="date">). */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number) as [number, number, number];
  return toIsoDate(new Date(y, m - 1, d + days));
}

/** Valeurs de départ dépendant de la date du jour (calculées dans le navigateur). */
export function dateDefaults(kind: DocumentKind, today: Date) {
  const issueDate = toIsoDate(today);
  return {
    issueDate,
    dueDate: addDays(issueDate, 30),
    number: `${DOCUMENT_LABELS[kind].numberPrefix}-${today.getFullYear()}-001`,
  };
}

export interface Party {
  name: string;
  address: string;
  email: string;
  phone: string;
  taxId: string;
}

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxRate: number;
}

export interface BusinessDocument {
  kind: DocumentKind;
  number: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  seller: Party;
  client: Party;
  lines: LineItem[];
  deposit: number;
  paymentTerms: string;
  notes: string;
  /** Logo du vendeur (data URL PNG ou JPEG), facultatif. */
  logo?: string | undefined;
}

const num = (raw: string, fallback = 0) => {
  const value = parseDecimal(raw);
  return Number.isNaN(value) ? fallback : value;
};

/**
 * Convertit les valeurs du formulaire en document chiffré. Tolérant (valeurs invalides → 0)
 * pour alimenter l'aperçu en direct ; le PDF n'est généré qu'après validation complète.
 */
export function toBusinessDocument(values: DocumentFormValues, logo?: string): BusinessDocument {
  const trimParty = (p: DocumentFormValues["seller"]): Party => ({
    name: p.name.trim(),
    address: p.address.trim(),
    email: p.email.trim(),
    phone: p.phone.trim(),
    taxId: p.taxId.trim(),
  });
  return {
    kind: values.kind,
    number: values.number.trim(),
    issueDate: values.issueDate,
    dueDate: values.dueDate,
    currency: values.currency,
    seller: trimParty(values.seller),
    client: trimParty(values.client),
    lines: values.lines.map((line) => ({
      description: line.description.trim(),
      quantity: num(line.quantity),
      unitPrice: num(line.unitPrice),
      discountPercent: num(line.discountPercent),
      taxRate: num(line.taxRate),
    })),
    deposit: values.kind === "invoice" ? num(values.deposit) : 0,
    paymentTerms: values.paymentTerms.trim(),
    notes: values.notes.trim(),
    logo,
  };
}
