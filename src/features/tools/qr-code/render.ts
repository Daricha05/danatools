import QRCode from "qrcode";
import { contrastRatio, isHexColor, relativeLuminance } from "@/lib/color";

/** Niveau de correction d'erreur : part du code qui peut être abîmée tout en restant lisible. */
export type ErrorCorrection = "L" | "M" | "Q" | "H";

export interface QrStyle {
  errorCorrection: ErrorCorrection;
  foreground: string;
  background: string;
}

/** Marge blanche (« zone calme ») de 4 modules : le minimum exigé par la norme QR. */
const QUIET_ZONE = 4;

/** Contraste minimal accepté entre les modules et le fond. */
export const MIN_QR_CONTRAST = 3;

export interface ColorAssessment {
  /** Couleurs refusées : le QR code ne serait pas lisible de façon fiable. */
  error?: string;
  /** Couleurs acceptées mais déconseillées. */
  warning?: string;
}

export function assessQrColors(foreground: string, background: string): ColorAssessment {
  if (!isHexColor(foreground) || !isHexColor(background)) {
    return { error: "Choisissez des couleurs au format #rrvvbb." };
  }
  if (contrastRatio(foreground, background) < MIN_QR_CONTRAST) {
    return {
      error:
        "Contraste insuffisant entre le code et le fond : le QR code serait difficile à scanner.",
    };
  }
  if (relativeLuminance(foreground) > relativeLuminance(background)) {
    return {
      warning:
        "Code clair sur fond foncé : certains lecteurs ne savent pas lire un QR code inversé.",
    };
  }
  return {};
}

function options(style: QrStyle) {
  return {
    errorCorrectionLevel: style.errorCorrection,
    margin: QUIET_ZONE,
    color: { dark: style.foreground, light: style.background },
  };
}

/** Traduit les erreurs de la bibliothèque en message compréhensible. */
export function describeQrError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/too big|amount of data/i.test(message)) {
    return "Contenu trop long pour un QR code. Raccourcissez-le ou choisissez un niveau de correction plus faible.";
  }
  return "Le QR code n'a pas pu être généré.";
}

export async function renderQrSvg(payload: string, style: QrStyle): Promise<string> {
  return QRCode.toString(payload, { ...options(style), type: "svg" });
}

/** Image PNG carrée de `size` pixels de côté. */
export async function renderQrPng(payload: string, style: QrStyle, size: number): Promise<Blob> {
  const dataUrl = await QRCode.toDataURL(payload, {
    ...options(style),
    width: size,
    type: "image/png",
  });
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: "image/png" });
}
