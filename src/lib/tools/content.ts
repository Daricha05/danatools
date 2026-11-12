/**
 * Contenu éditorial des pages outils (mode d'emploi, exemple, FAQ).
 * Il est rédigé outil par outil, à côté du code de l'outil (`src/features/tools/<outil>/content.ts`),
 * et rassemblé dans `src/features/tools/content.ts`. Le SEO ne doit pas reposer sur des textes
 * génériques : une FAQ n'est publiée que si elle répond à de vraies questions.
 */

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolContent {
  /** Explication courte de l'utilité de l'outil. */
  intro: string;
  /** Étapes du mode d'emploi. */
  steps: string[];
  example?: { title: string; body: string };
  faq: ToolFaqItem[];
}
