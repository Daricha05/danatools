export interface SiteUrlSources {
  /** `NEXT_PUBLIC_SITE_URL` : URL explicite, prioritaire. */
  explicit?: string | undefined;
  /** `VERCEL_PROJECT_PRODUCTION_URL` : domaine de production fourni par Vercel (sans protocole). */
  vercelProduction?: string | undefined;
}

const DEFAULT_URL = "http://localhost:3000";

/**
 * Détermine l'URL publique canonique du site (sans slash final).
 * Lève une erreur si `NEXT_PUBLIC_SITE_URL` est définie mais invalide, pour échouer au build
 * plutôt que publier des URL canoniques erronées.
 */
export function resolveSiteUrl({ explicit, vercelProduction }: SiteUrlSources): string {
  const candidate = explicit?.trim()
    ? explicit.trim()
    : vercelProduction?.trim()
      ? `https://${vercelProduction.trim()}`
      : DEFAULT_URL;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error(`URL du site invalide : « ${candidate} ». Vérifiez NEXT_PUBLIC_SITE_URL.`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`L'URL du site doit utiliser http ou https : « ${candidate} ».`);
  }
  return url.origin + url.pathname.replace(/\/+$/, "");
}
