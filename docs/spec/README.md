# v1 specification and build handoff

v1 is a mobile-first, client-side wine tasting notes SPA: a guided Level 2 tasting wizard that generates a deterministic Tasting note with Copy, Download, and Share output. This directory holds the decision-complete v1 specification assembled by the final wayfinder assembly ticket (#211), alongside `GLOSSARY.md` and `docs/adr/`.

## Spec documents

| Document                                     | What it locks                                                                                                                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`product.md`](./product.md)                 | Product definition, core journey, v1 scope, explicit boundaries, naming rule and disclaimer, definition of done                                                                                             |
| [`domain.md`](./domain.md)                   | Level 2 fields, scales, options, shared lexicon data and stable IDs, visibility/filtering, clearing rules, Same as nose, hint metadata                                                                      |
| [`flow.md`](./flow.md)                       | Screen inventory/order, Variant A chrome, progress indicator, navigation/editing/restart, B1 auto-advance, picker placement, prune-notice state, Results surface, accessibility/motion                      |
| [`note-generation.md`](./note-generation.md) | Default `structured` profile and seam, sentence templates, descriptor ordering/grouping/collapse, Markdown serialization, filename, export/share rules                                                      |
| [`design-system.md`](./design-system.md)     | Tokens and CSS wiring, theme strategy, colour/typography/layout/radii/shadows, motion, component visuals, Home direction, verification expectations                                                         |
| [`copy.md`](./copy.md)                       | Locked English UI copy and `vue-i18n` keys (`common.*`, `home.*`, `wizard.*`, static metadata), feedback and edge-state copy                                                                                |
| [`architecture.md`](./architecture.md)       | Stack and versions, project structure, data/domain boundaries, store, routing, theme bootstrap, i18n key tree, ui-sdk setup, browser adapters, testing, lint, CI, hosting, performance/accessibility checks |

**Domain vocabulary:** [`GLOSSARY.md`](../../GLOSSARY.md).

**Decision records:** [`docs/adr/0001`](../adr/0001-v1-tasting-domain-model.md) domain model and visibility; [`0002`](../adr/0002-default-note-profile-output.md) default profile output; [`0003`](../adr/0003-client-side-static-spa.md) static SPA and memory-only session; [`0004`](../adr/0004-single-reactive-store-no-pinia.md) single reactive store; [`0005`](../adr/0005-framework-free-domain-and-profile.md) framework-free domain/profile engine.

**Primary sources kept on throwaway branches (never merged):**

- `research/level2-tasting-model` — `docs/research/level2-tasting-model.md` (issue #202 research brief; consolidated into `domain.md`).
- `research/ui-sdk-vite-vue` — `docs/research/ui-sdk-vite-vue.md` (issue #203 ui-sdk baseline; summarized in `architecture.md`).
- `prototype/aroma-picker` — `prototype/aroma-picker.html` (issue #204 variant A wheel and sheets; `Same as nose` mirroring superseded by ADR-0001).
- `prototype/wizard-flow` — `prototype/wizard-flow.html` (issue #207 chrome, commit `1520e33`).
- `prototype/auto-advance` — `prototype/auto-advance.html` (issue #212 variant B1 motion and option cards, commit `3a643e4`).

**Approved disclaimer copy:** resolution comment on issue #205. By the hard naming rule the verbatim text lives only in the in-app `legal.disclaimer` message (and its approval record), never in specs, ADRs, tests, or issues.

## Implementation tickets

Standalone build-ready issues (not `wayfinder:*` tickets), in dependency order. Blocking edges use GitHub native issue dependencies.

| Issue                                                                   | Title                                                                       | Blocked by       | Label             |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------- | ----------------- |
| [#216](https://github.com/marcelorodrigo/wine-tasting-notes/issues/216) | Build: foundation scaffold, tooling, and CI                                 | —                | `ready-for-agent` |
| [#217](https://github.com/marcelorodrigo/wine-tasting-notes/issues/217) | Build: design system tokens, theme bootstrap, and Home screen               | #216             | `ready-for-agent` |
| [#218](https://github.com/marcelorodrigo/wine-tasting-notes/issues/218) | Build: Level 2 domain data, rules engine, and note profile                  | #216             | `ready-for-agent` |
| [#219](https://github.com/marcelorodrigo/wine-tasting-notes/issues/219) | Build: wizard shell, navigation, and classification screens                 | #217, #218       | `ready-for-agent` |
| [#220](https://github.com/marcelorodrigo/wine-tasting-notes/issues/220) | Build: single-select tasting field screens                                  | #219             | `ready-for-agent` |
| [#221](https://github.com/marcelorodrigo/wine-tasting-notes/issues/221) | Build: aroma picker and Same as nose                                        | #219             | `ready-for-agent` |
| [#222](https://github.com/marcelorodrigo/wine-tasting-notes/issues/222) | Build: Results screen and output actions                                    | #217, #218, #219 | `ready-for-agent` |
| [#223](https://github.com/marcelorodrigo/wine-tasting-notes/issues/223) | Content: Level 2 study hints for fields, options, clusters, and descriptors | #218             | `ready-for-human` |
| [#224](https://github.com/marcelorodrigo/wine-tasting-notes/issues/224) | Verify: v1 end-to-end acceptance, accessibility, and naming-rule audit      | #217–#223        | `ready-for-agent` |

### Required areas → tickets

| Area               | Covered by                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Foundation         | #216 (scaffold, tooling, test/CI setup, ui-sdk setup)                                                                                                                                            |
| Domain data/engine | #218 (fields/lexicon data, visibility/session rules, profile, serializer), #223 (hint copy)                                                                                                      |
| Design system      | #217 (tokens, theme wiring, Home visuals, shared `ThemeToggle`/`LegalDisclaimer`/`StartOverDialog`) + component specs implemented in #219–#222                                                   |
| Wizard steps       | #219 (chrome, progress, classification, prune notice), #220 (13 single-select screens)                                                                                                           |
| Aroma picker       | #221 (wheel, cluster sheet, Review picks, `Same as nose`)                                                                                                                                        |
| Results/actions    | #222 (note card, Copy/Download/Share and fallbacks, Edit/Start over)                                                                                                                             |
| i18n               | #216 (vue-i18n instance, namespace layout, translator adapter), per-feature locked keys in #217–#222, #224 (key-completeness audit)                                                              |
| Tests/CI           | #216 (Vitest, V8 coverage to lcov, Playwright, bundle budgets, GitHub Actions on PRs and master, SonarQube Cloud scan with quality gate), per-ticket test expectations, #224 (full verification) |
| Final verification | #224 (e2e, axe/computed styles, copy/i18n audit, naming-rule audit, acceptance)                                                                                                                  |

## Naming-rule audit

Audit performed during assembly across the v1 tracked files (`master` and all v1 work branches), v1 commit messages, branch names, and v1 tracker artifacts (issues #201–#224 and merged PRs #214/#215): **zero occurrences** of the originating wine-education body name or its tasting-method trademark outside the approved in-app disclaimer copy. The only permitted occurrence is the approved `legal.disclaimer` copy, whose verbatim text lives in the issue #205 resolution comment until the foundation/design-system ticket writes it into the single English `legal.disclaimer` message. `copy.md` and every other spec reference `legal.disclaimer` without reproducing it.

## Residual risks

1. **Disclaimer copy is stored only on the tracker.** The verbatim `legal.disclaimer` copy lives in issue #205's resolution comment by design. #217 must transcribe it exactly into the single English `legal.disclaimer` message and nowhere else; #224 re-verifies it verbatim and audits for stray occurrences.
2. **Pre-existing legacy artifacts contain the forbidden names.** The historical `/backup` branch (visual reference for Home), older repository history, and pre-v1 issues/PRs (#89, #135, #156–#158) still contain them. They predate this effort and are left untouched as out of v1 scope; deleting or rewriting history is an owner decision.
3. **Study hints need owner content review.** Full hint copy is a `ready-for-human` deliverable (#223). Screens render no hint when a key is missing, so v1 is not complete until #223 lands and #224 verifies coverage.
4. **Beta dependency and skill advisory.** `@ui-sdk/vue` and `@ui-sdk/core` are pinned exactly at `0.1.0-beta.25` in lockstep; APIs can change between betas. The ui-sdk skill install showed a CLI advisory (#203); #216 includes the review step and documented bundled-copy fallback if the owner declines the skill artifacts.
5. **Research branches are unmerged throwaway primary sources.** The Level 2 research data is consolidated into `docs/spec/domain.md`, so deleting those branches later would not lose the locked data; the derived data remains on `master` and in issue #202.
6. **Derived option-ID convention.** `domain.md` records the option-ID slug convention (matching locked IDs such as `lemon-green`, `pink-orange`, `off-dry`) where the earlier specs did not enumerate every ID. #218 implements from `domain.md`; adjust there first if the owner prefers another scheme before data freeze.
7. **Deployment/release automation is out of v1 scope.** Any HTTPS static host serving `dist/` works under the architecture assumptions; publishing and any deploy workflow remain owner-owned.
8. **SonarQube Cloud analysis starts with #216.** The project `marcelorodrigo_wine-tasting-notes` (organization `marcelorodrigo`) and repository secret `SONAR_TOKEN` already exist, but no workflow or app code is on `master` yet. #216 adds the CI workflow, Vitest coverage (lcov), and SonarQube Cloud scan, and its acceptance criteria require passing PR and master analyses before the ticket closes.
9. **Wording may be tuned during build.** Copy and design values can still be corrected if implementation review finds an issue, provided locked keys and product behaviour stay intact.
