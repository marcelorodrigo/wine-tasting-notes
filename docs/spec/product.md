# v1 product specification

This spec states what the v1 product is, who it serves, what is in scope, and the explicit boundaries. It consolidates the product decisions from the map (`#201`) and points to the owning specs for detail: `docs/spec/domain.md` (domain data and visibility), `docs/spec/flow.md` (wizard, screens, Results), `docs/spec/note-generation.md` (profile and export), `docs/spec/design-system.md` (visual design and theme), `docs/spec/copy.md` (English copy and i18n keys), and `docs/spec/architecture.md` (stack, modules, tooling).

## Product

**Wine Tasting Notes** is a mobile-first, client-side single-page app that guides a taster through a structured Level 2 wine tasting and turns the answers into a deterministic **Tasting note** they can copy, download, or share.

- The taster classifies the wine (Wine style, then Wine colour), then moves through Appearance, Nose, Palate, and Conclusions one question per screen.
- Only the Classification is required. Every Field can be skipped, cleared, or revisited with Back.
- The generated note is produced locally from templates by one default structured Note profile. Nothing leaves the device: no accounts, backend, analytics, or runtime network requests.
- The app is a study aid. It does not replace courses or qualifications, and it carries an in-app legal disclaimer naming the originating wine-education body and its tasting-method trademark (see **Naming rule and disclaimer**).

## Core journey

1. **Home** — explains how the wizard works, shows one example Tasting note card, carries the theme toggle and the legal disclaimer footer, and offers `Start tasting`.
2. **Classification** — two required single-select screens with no defaults: Wine style (Still, Sparkling, Sweet, Fortified), then Wine colour (White, Rosé, Red).
3. **Tasting questions** — 15 optional Level 2 Field screens across four Sections (Appearance, Nose, Palate, Conclusions), filtered and pruned by the Classification. Single-select screens auto-advance on explicit option activation; descriptor screens advance with `Next`; the Wine colour prune-notice state pauses and offers `Next`.
4. **Results** — a structured read-only note card with `Copy`, `Download .md`, and `Share` (when the browser supports Web Share), plus `Edit answers`, `Start over`, the theme toggle, and the legal disclaimer footer.

## v1 scope

- **Wine styles and colours:** all Level 2 styles — Still, Sparkling, Sweet, Fortified — with all three colours White, Rosé, Red offered for every style.
- **Tasting model:** strictly Level 2 — four Sections, 15 Fields, Level 2 Scales and exact option wording, and the shared Level 2 aroma/flavour Lexicon (`Category → Cluster → Descriptor`) filtered by colour. Tannin is hidden for White and Rosé and shown for Red.
- **Classification:** the only required input; no defaults; style first, then colour. Changing Classification recomputes visibility and prunes incompatible picks with an inline notice.
- **Wizard:** one question per screen, mobile-first, stacked-header chrome (Back / Start over / theme, segmented progress, fixed bottom dock), adaptive `Skip` / `Next` / `Clear answer`, B1 auto-advance on single-select screens, linear Back/Next, Back preserving answers and scroll, `Start over` confirmation.
- **Aroma picker:** one shared picker for Nose → Aroma characteristics and Palate → Flavour characteristics — radial cluster wheel, cluster descriptor sheet, selected summary row, Review picks sheet with removable chips and `Clear all`; style suggestion tags only (style never hides descriptors); one-time editable `Same as nose` copy.
- **Study hints:** always-visible inline Level 2 hints on fields, options, clusters, and descriptors; UI-only and never in the generated note.
- **Note generation:** one default structured Note profile (`structured`) using concise narrative prose templates, deterministic ordering, descriptor grouping and duplicate collapse, omission of unanswered fields, no contradiction commentary, and a pure profile contract with a seam for future profiles (no selector or badge in v1).
- **Output:** one Markdown serializer feeding `Copy` (clipboard with legacy fallback), `Download .md` (`tasting-note-<styleId>-<colourId>.md`), and `Share` (`navigator.share({ text })`, non-cancel failure falls back to Copy; hidden when unsupported). Byte-identical payload across all three.
- **Language and theme:** English-only v1 under `vue-i18n` from day 0; dark/light/system theme from day 0 with the only persisted browser value (`wtn-theme`) and no first-paint flash; self-hosted fonts.
- **Platform:** static client-side SPA (Vite + Vue 3.5+ + TypeScript + Tailwind v4 + ui-sdk + Vue Router hash history + vue-i18n); memory-only Tasting session; static onboarding; no runtime third-party requests.
- **Legal disclaimer:** approved in-app copy naming the wine-education body and its tasting-method trademark, rendered as an always-visible muted footer on Home and Results only (`legal.disclaimer` via `LegalDisclaimer.vue`), never in the wizard or generated output.

## Product boundaries (explicitly out of scope for v1)

- Implementing the app in the spec effort; build tickets cover implementation.
- Wine identity metadata: bottle name, producer, vintage, date, region, grape, price, photo.
- Additional Note profiles (casual, funny, etc.); only the profile seam ships.
- Saved-notes library, shareable URL links, URL-encoded session state, session persistence or history prompts.
- Accounts, auth, backend, database, cloud sync, analytics/telemetry, AI/LLM calls.
- PWA, service worker, offline cache, installability manifest.
- Additional languages (English-only; i18n structure in place).
- Wine styles outside the Level 2 syllabus; Level 3-only fields, scale gradations, lexicon descriptors, ABV teaching bands, and Level 3 study cues.
- Free-text or custom descriptors; fault checklist or fault-guidance flow.
- Copying source grids, artwork, titles, URLs, or marks into the repo; derived structured data and original wording only.
- Runtime third-party requests (fonts, icons, telemetry).

## Product decisions (resolved)

| Decision                                                                                        | Where it is locked                                                                                                  |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Domain vocabulary, sections, fields, scales, styles, colours                                    | `GLOSSARY.md`, `docs/spec/domain.md`, ADR-0001                                                                      |
| Visibility/filtering, clearing rules, lexicon IDs, hints metadata                               | `docs/spec/domain.md`, ADR-0001                                                                                     |
| Wizard screens, chrome, navigation, picker interaction, Results surface, accessibility contract | `docs/spec/flow.md`, prototype branches `prototype/wizard-flow`, `prototype/auto-advance`, `prototype/aroma-picker` |
| Default profile templates, profile seam, Markdown export, filename                              | `docs/spec/note-generation.md`, ADR-0002                                                                            |
| Design tokens, theme strategy, motion, component visuals, Home direction                        | `docs/spec/design-system.md`                                                                                        |
| English copy and vue-i18n keys                                                                  | `docs/spec/copy.md`                                                                                                 |
| Stack, modules, state, routing, i18n tree, ui-sdk setup, tests, CI                              | `docs/spec/architecture.md`, ADR-0003, ADR-0004, ADR-0005                                                           |
| Disclaimer copy and placement                                                                   | issue `#205` resolution comment; key `legal.disclaimer`                                                             |
| Level 2 reference data provenance                                                               | research brief in issue `#202` (branch `research/level2-tasting-model`)                                             |

## Naming rule and disclaimer

No stored artifact produced by this effort — map, tickets, comments, glossary, ADRs, specs, READMEs, code comments, commits, branches, issues, or PRs — may contain the names or marks of the originating wine-education body or its tasting-method trademark. The sole exception is the approved in-app legal disclaimer copy, which must name both explicitly in the non-affiliation statement; that copy lives in the `legal.disclaimer` message rendered by `LegalDisclaimer.vue` on Home and Results and is sourced verbatim from the resolution of issue `#205`. Every other artifact refers to `legal.disclaimer` and the `#205` resolution instead of reproducing the text.

## Definition of done for v1

- A taster can complete classification-only and full-wizard runs on mobile (390×844) and desktop (1280×800) in light and dark themes, with skip/clear/back/edit, Start over confirmation, and colour-change pruning.
- Copy, Download, and Share produce byte-identical locked output; Share falls back per `copy.md`.
- All verification expectations in the specs pass in real browsers (contrast, axe, touch targets, reduced motion, focus/live regions, no third-party requests, bundle budgets) and CI is green.
- All locked i18n keys resolve; no hard-coded English UI text; no forbidden names outside the approved `legal.disclaimer` copy.
