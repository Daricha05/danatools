export const THEME_STORAGE_KEY = "theme";

export type Theme = "light" | "dark";

/**
 * Script exécuté avant le premier rendu : applique le thème enregistré, sinon celui du système,
 * via `data-theme` sur <html>. Évite le flash de thème incorrect (voir le guide Next.js
 * « Preventing flash before hydration »). Sans JavaScript, le CSS suit `prefers-color-scheme`.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
