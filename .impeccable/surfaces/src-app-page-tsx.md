---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

# Surface brief — Accueil (`/`)

## Scope and mode

Home page of the portal. Mode: **Persuade** (the home page of a tools portal). The visitor arrives with a task: they must understand what DanaTools is and reach the right tool within seconds, mostly on mobile.

## Audience, action, proof, constraints

- Audience: all five personas from PRODUCT.md, on an equal footing.
- Primary action: find a tool, by searching from the hero or by browsing the category tabs.
- Proof: the real catalog (the 8 MVP tools from the registry), with an honest status. No usage stats, no "popular" label, no testimonials.
- Constraints:
  - Tools not yet built show « Bientôt disponible » and are not links.
  - The featured cards are Facture and Devis, with a « PDF » ribbon. This ribbon is factual: both tools produce a PDF.
  - The header has no language switcher and no "Ads" link.
  - The page stays light on mobile: CSS gradient and grain, no images.

## Direction contract

THESIS: one toolbox, organized as a dark panel that rises out of a luminous hero. Search is the action. The page refuses the bland centered hero followed by flat white cards.

OWN-WORLD:
- Hero: grained gradient, pink-lavender (#E9B8EC) to periwinkle (#9C8CF6), with navy headline type.
- Lower band and panel: navy dark (`--background` / `--card` of the dark theme).
- Brand violet #6D4AFF carries the active tabs, the icons and the featured cards. The PDF ribbon is pink.
- Line icons in Lucide. Type in Geist bold.

STORY: "everything I need, free, right here". The visitor types or picks a category, sees the matching tool with its status, then opens it.

FIRST VIEWPORT:
- Header transparent over the gradient.
- Centered H1 on 2 lines, display size: « Tous vos outils, / un seul endroit. »
- A short line of promises, then a white search field (about 560px wide on desktop).
- The « Outils » panel with its tabs overlaps the bottom edge of the hero.
- The card grid starts in the dark band: 3 columns on desktop, 1 on mobile.

FORM: user-pinned mockup. seed: none (pinned). Pin quoted: « voici en le design pour la page d'accueil » (mockup image provided by the user on 2026-11-12: grained gradient hero, centered 2-line title, white search, dark "Tools" panel with underlined tabs, dark cards plus violet featured cards with a ribbon).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved decisions

- Other home sections from the spec (benefits, discreet Premium, Dana Digit CTA, FAQ): not covered by the mockup, to be built later in the same system.
