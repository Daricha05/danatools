/**
 * Construction du contenu encodé dans le QR code selon son type.
 * Formats reconnus par les lecteurs courants : URL, texte, `tel:`, `mailto:` et `WIFI:`.
 */

export type QrContentType = "url" | "text" | "phone" | "email" | "wifi";

export type WifiSecurity = "WPA" | "WEP" | "nopass";

export interface QrFields {
  url: string;
  text: string;
  phone: string;
  email: string;
  emailSubject: string;
  emailBody: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiSecurity: WifiSecurity;
  wifiHidden: boolean;
}

export const EMPTY_QR_FIELDS: QrFields = {
  url: "",
  text: "",
  phone: "",
  email: "",
  emailSubject: "",
  emailBody: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiSecurity: "WPA",
  wifiHidden: false,
};

export type QrFieldErrors = Partial<Record<keyof QrFields, string>>;

export type QrPayloadResult =
  | { status: "empty" }
  | { status: "invalid"; errors: QrFieldErrors }
  | { status: "valid"; payload: string };

/** Ajoute `https://` si l'adresse n'a pas de protocole, puis vérifie qu'elle est bien formée. */
export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Numéro au format international compact : « +261 34 12 345 67 » → « +261341234567 ». */
export function normalizePhone(raw: string): string | null {
  const compact = raw.replace(/[\s.\-()]/g, "");
  return /^\+?\d{4,15}$/.test(compact) ? compact : null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Échappe les caractères spéciaux du format Wi-Fi (\ ; , : "). */
export function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildQrPayload(type: QrContentType, fields: QrFields): QrPayloadResult {
  switch (type) {
    case "url": {
      if (fields.url.trim() === "") return { status: "empty" };
      const url = normalizeUrl(fields.url);
      return url
        ? { status: "valid", payload: url }
        : {
            status: "invalid",
            errors: { url: "Saisissez une adresse web valide, par exemple danatools.com/tools." },
          };
    }
    case "text":
      return fields.text.trim() === ""
        ? { status: "empty" }
        : { status: "valid", payload: fields.text };
    case "phone": {
      if (fields.phone.trim() === "") return { status: "empty" };
      const phone = normalizePhone(fields.phone);
      return phone
        ? { status: "valid", payload: `tel:${phone}` }
        : {
            status: "invalid",
            errors: {
              phone: "Saisissez un numéro avec son indicatif, par exemple +261 34 12 345 67.",
            },
          };
    }
    case "email": {
      const email = fields.email.trim();
      if (email === "") return { status: "empty" };
      if (!EMAIL.test(email)) {
        return { status: "invalid", errors: { email: "Saisissez une adresse e-mail valide." } };
      }
      const query = [
        fields.emailSubject.trim() && `subject=${encodeURIComponent(fields.emailSubject.trim())}`,
        fields.emailBody.trim() && `body=${encodeURIComponent(fields.emailBody.trim())}`,
      ].filter(Boolean);
      return {
        status: "valid",
        payload: `mailto:${email}${query.length ? `?${query.join("&")}` : ""}`,
      };
    }
    case "wifi": {
      if (fields.wifiSsid.trim() === "") return { status: "empty" };
      if (fields.wifiSecurity !== "nopass" && fields.wifiPassword === "") {
        return {
          status: "invalid",
          errors: { wifiPassword: "Saisissez le mot de passe du réseau, ou choisissez « Aucun »." },
        };
      }
      const parts = [
        `T:${fields.wifiSecurity}`,
        `S:${escapeWifiValue(fields.wifiSsid)}`,
        fields.wifiSecurity !== "nopass" ? `P:${escapeWifiValue(fields.wifiPassword)}` : null,
        fields.wifiHidden ? "H:true" : null,
      ].filter(Boolean);
      return { status: "valid", payload: `WIFI:${parts.join(";")};;` };
    }
  }
}
