# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Five audiences, served on an equal footing (confirmed by the owner, 2026-11-12):

- **Entrepreneurs, shopkeepers, SMEs**: quotes, invoices, VAT, margin, QR codes. Want clean professional documents without paying for software.
- **Freelancers**: invoicing, calculations, productivity tools. Want to look professional at low cost.
- **Students**: calculations, conversions, JSON, practical utilities. Want free and fast.
- **Developers**: JSON formatting, encoding, test data, passwords. Want instant tools with no install.
- **General public**: conversions, QR codes, passwords, small calculations. Want a one-off task solved easily.

Each visitor arrives with one precise task and leaves when it is done. Most of them use a **smartphone**, often on a slow or costly connection (Madagascar first, then international French-speaking markets, then English).

## Product Purpose

DanaTools is a portal of free online tools that run in the browser, with no installation and no mandatory sign-up. A visitor should calculate, convert, generate, format or download something within seconds.

Success means: tools that people actually use and finish, documents that get downloaded, people who come back, organic search traffic, and, later, Premium conversions and qualified leads for Dana Digit's services.

## Positioning

All four of these are confirmed differentiators:

- **Free, no sign-up**: the essential tools stay free and never require an account.
- **Local processing and privacy**: invoices, JSON, passwords and calculations are processed in the browser and never sent to a server without need.
- **Built for Madagascar too**: Ariary (MGA) support and local invoicing context, which international platforms rarely cover well.
- **Fast and simple**: a result in seconds, understandable at a glance.

## Operating Context

- A visitor usually lands from a search engine directly on a tool page, or browses the home and catalog to find one.
- The visitor is mostly on mobile, so pages must stay light, and heavy libraries such as PDF generation load only on demand.
- Launch language is French. The architecture is ready for English, and for Malagasy if demand justifies it.
- Hosting is on Vercel.

## Capabilities and Constraints

- **MVP**, 8 tools: invoice PDF, quote PDF, VAT calculator, margin calculator, currency converter (MGA/EUR/USD and others), QR code generator, JSON formatter/validator, password generator. The target catalog is about 35 tools, added progressively through a central registry.
- **No fake features**: a tool that is not built must never be presented as working. Planned tools may appear only with an explicit "coming soon" status. No fake buttons and no simulated results.
- **No fake rates**: exchange rates show their source and update date, and are never presented as current when stale.
- **No fiscal advice**: tax rates are user-adjustable, and any default value is labeled.
- **Ads** come later, never between the form and the result, and are never intrusive. Premium (around €4.90/month) and Business (around €9.90/month) are hypotheses to test, not decided.
- **Dana Digit** (custom software, websites, CRM, automation) may be promoted discreetly, clearly separated from the tools.
- **Undecided**: final domain, ad provider, analytics provider, exchange-rate provider, payment provider, Premium scope.

## Brand Commitments

- Name: **DanaTools**. Main tagline: « Tous vos outils. Un seul endroit. Gratuitement. »
- Brand color: violet `#6D4AFF`, described in the spec as indicative.
- Voice: useful, reliable, professional without being complicated, and transparent about limits and privacy.

## Evidence on Hand

None yet: no users, testimonials, usage statistics, press or customer logos. Do not invent any of these, and do not label any tool as "popular" until real usage data exists.

## Product Principles

1. The visitor's task comes first: the tool and its result dominate every tool page.
2. Be honest about status, data and limits: no fake features, rates or popularity.
3. Privacy by default: process locally and say so.
4. Mobile and low-bandwidth first: every byte must justify itself.
5. Grow the catalog through one registry, without duplicated lists.

## Accessibility & Inclusion

Target **WCAG 2.1 AA**: visible focus, full keyboard use, explicit labels, errors tied to their fields, and information never conveyed by color alone. Contrast ratios are verified for the palette tokens in `src/app/globals.css`.
