import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Rapports de tests générés :
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    // Skills et outils d'agent tiers (code minifié non maintenu ici) :
    ".claude/**",
  ]),
]);

export default eslintConfig;
