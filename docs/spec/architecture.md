# v1 technical architecture and conventions

This spec locks the v1 application architecture, module boundaries, routing, state management, theme bootstrap, i18n key structure, ui-sdk setup, browser output actions, tooling, testing, CI, and static hosting assumptions. It implements the technical obligations deferred by `docs/spec/flow.md` (#207, #212), `docs/spec/note-generation.md` (#208), and `docs/spec/design-system.md` (#209), and uses the findings from the ui-sdk research ticket (#203, branch `research/ui-sdk-vite-vue`, `docs/research/ui-sdk-vite-vue.md`). Copy strings and their UI keys belong to #213; implementation tickets belong to #211.

## Stack and scope

The app is a client-side static single-page application built with Vite, Vue 3.5+, TypeScript, Tailwind CSS v4, ui-sdk (`@ui-sdk/vue`, `@ui-sdk/core`), Vue Router, and `vue-i18n` (ADR-0003). It has no SSR, backend, API, accounts, analytics, or runtime network calls.

Verified baseline versions from research #203 (use these for the foundation build; pin `@ui-sdk/*` exactly and commit the lockfile for the rest):

| Package                                                                                  | Version                                                                                       | Role                                                                 |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `vue`                                                                                    | `^3.5` (verified 3.5.47)                                                                      | UI framework, required by ui-sdk                                     |
| `vue-router`                                                                             | current stable                                                                                | Three-route SPA router                                               |
| `vue-i18n`                                                                               | `^11` (verified 11.5.0)                                                                       | Message lookup, English-only v1                                      |
| `@ui-sdk/vue`                                                                            | `0.1.0-beta.25` exact                                                                         | Headless component primitives                                        |
| `@ui-sdk/core`                                                                           | `0.1.0-beta.25` exact                                                                         | CSS layers, web.css defaults, preferences, testing helpers           |
| `tailwindcss` + `@tailwindcss/vite`                                                      | `^4` (verified 4.3.5)                                                                         | Tokens, utilities, global CSS pipeline                               |
| `vite` + `@vitejs/plugin-vue`                                                            | Vite `^8` (verified 8.4.3), plugin 6.1.1                                                      | Build and dev server                                                 |
| `typescript` + `vue-tsc`                                                                 | TypeScript `^6.0` (verified 6.0.3), vue-tsc 3.4.1                                             | Strict type checking                                                 |
| `@fontsource-variable/playfair-display`, `@fontsource-variable/public-sans`              | current                                                                                       | Self-hosted fonts, or equivalent bundled woff2 files                 |
| `vitest`, `@vitest/coverage-v8`, `@vue/test-utils`, `jsdom`                              | Vitest verified 5.1.2, matching `@vitest/coverage-v8`, `@vue/test-utils` 2.6.0, jsdom current | Unit and component tests with V8 coverage (lcov) for SonarQube Cloud |
| `@playwright/test`, `@axe-core/playwright`                                               | Playwright verified 1.66.0                                                                    | Browser end-to-end and accessibility checks                          |
| `eslint`, `eslint-plugin-vue`, `typescript-eslint`, `eslint-config-prettier`, `prettier` | current                                                                                       | Lint and formatting                                                  |

Use Node 26 pinned in `.nvmrc` and pnpm 12 with a committed `pnpm-lock.yaml` and a `packageManager` field in `package.json` pinning pnpm. Do not loosen a release-age policy to install a blocked ui-sdk version; stop and ask the owner.

Explicitly out of scope for v1 architecture: PWA, service worker, offline cache, installability manifest, analytics or telemetry, accounts or auth, backend or database, cloud sync, saved-notes library, shareable URL links, URL-encoded session state, AI/LLM calls, wine identity metadata, additional locales, and a profile selector. The only persisted browser value is the theme preference in `localStorage` under `wtn-theme`; the Tasting session stays in memory.

## Project structure

```text
/
├── AGENTS.md
├── GLOSSARY.md
├── .nvmrc                    Node 26
├── package.json              scripts and pinned packageManager (pnpm)
├── pnpm-lock.yaml            committed lockfile
├── docs/ (spec/, adr/, agents/)
├── .github/workflows/ci.yml  CI: checks, coverage, e2e, SonarQube Cloud
├── sonar-project.properties  SonarQube Cloud project key/org, lcov path, quality gate
├── e2e/                      Playwright specs
├── scripts/check-bundle-size.mjs
├── tests/
│   ├── setup.ts              jsdom stubs used by component tests
│   ├── unit/                 domain, data, profile, serializer tests
│   └── component/            Vue component tests
├── public/                   favicon; no remote assets
├── src/
│   ├── main.ts               imports style.css, mounts app with router and i18n
│   ├── App.vue               Preferences, theme class bridge, ToastRegion, RouterView
│   ├── style.css             global CSS imports, tokens, motion, focus rules
│   ├── theme.ts              single colorScheme preference instance
│   ├── router.ts             hash router and route guards
│   ├── i18n/
│   │   ├── index.ts          createI18n instance and translator adapter
│   │   └── messages/en/      common.ts, legal.ts, home.ts, wizard.ts, domain.ts, note.ts
│   ├── data/
│   │   ├── fields.ts         field, option, palette, visibility metadata
│   │   └── lexicon.ts        category, cluster, descriptor definitions and ordering
│   ├── domain/
│   │   ├── types.ts          IDs, TastingSession, TastingNoteDocument, profile contracts
│   │   ├── session.ts        empty session, answer ops, colour pruning, Same as nose merge
│   │   ├── visibility.ts     visible steps/fields/options/descriptors, suggestions
│   │   ├── progress.ts       progress segments and caption values
│   │   ├── export.ts         formatTastingNoteMarkdown, tastingNoteFilename
│   │   └── profile/
│   │       ├── types.ts      NoteProfile, NoteProfileInput, MessageTranslator
│   │       ├── descriptors.ts descriptor ordering, grouping, duplicate collapse
│   │       ├── structured.ts default structured profile
│   │       └── index.ts      defaultProfile export
│   ├── stores/
│   │   └── tastingSession.ts createTastingStore factory and app singleton
│   ├── composables/
│   │   ├── useWizardNavigation.ts step transitions, routes, scroll restoration
│   │   └── useNoteActions.ts copy/download/share orchestration and feedback
│   ├── platform/
│   │   ├── clipboard.ts      copyText with legacy fallback
│   │   ├── download.ts       downloadTextFile
│   │   └── share.ts          isShareSupported, shareText
│   ├── components/           chrome, picker, LegalDisclaimer, NoteCard, StartOverDialog
│   └── views/
│       ├── HomeView.vue
│       ├── TastingView.vue   one dynamic question screen driven by StepId
│       └── ResultsView.vue
├── eslint.config.js
├── .prettierrc.json
├── playwright.config.ts
├── vitest.config.ts
├── vite.config.ts
└── tsconfig.json
```

Component files use PascalCase `.vue`; TS modules use camelCase; composables use `useX.ts`. Use the `@/` alias for `src/`.

## Domain and data boundaries

`src/data/` holds static, framework-free definitions: stable IDs, ordering, relationships, visibility metadata, and i18n label/hint keys. It imports nothing from Vue, the router, browser APIs, or the i18n runtime.

- `fields.ts` exports sections in fixed order and the 15 field definitions. Each definition carries `id`, `section`, `kind` (`single` or `descriptors`), `labelKey`, optional `hintKey`, option definitions with IDs and label/hint keys, and declarative visibility metadata. Appearance colour carries `paletteByColour`; Tannin carries `visibleForColours: ['red']`.
- `lexicon.ts` exports the shared Level 2 lexicon as `Category → Cluster → Descriptor` with stable IDs, exact order, label/hint keys, cluster visibility by wine colour, and style suggestion tags. `visibleForColours` hides Red fruit for white, Black fruit for white and rosé, Red wine tertiary for white and rosé, and White wine tertiary for red; Deliberately oxidised wines stays visible for every colour. Descriptor IDs are `${clusterId}:${slug(label)}` per ADR-0001. The picker and note profile both read this single module.

`src/domain/` holds pure TypeScript rules and has no Vue, router, DOM, storage, or `vue-i18n` imports (ADR-0005). It may import `src/data/`.

- `types.ts` defines IDs, `TastingSession`, `FieldAnswer`, `PruneSummary`, `StepId`, `TastingNoteDocument`, and the profile contracts from `docs/spec/note-generation.md`.
- `session.ts` owns `createEmptySession`, single-select and descriptor answer updates, `applyColourChange`, and Same as nose merging. `applyColourChange` returns a new session plus `PruneSummary { clearedColour, clearedTannin, removedAromaPicks, removedFlavourPicks }` and applies ADR-0001 clearing rules.
- `visibility.ts` derives visible fields, steps, colour palettes, clusters, descriptors, and style suggestion tags from the data definitions and classification.
- `progress.ts` derives the five progress segments, proportional widths, caption values, and overall position from the classification and current `StepId`.
- `profile/` implements the deterministic default `structured` Note profile and its seam exactly as specified in `docs/spec/note-generation.md`. A profile is a pure function of `{ session, lexicon, t, locale }`; it returns a `TastingNoteDocument` and performs no network, DOM, storage, randomness, or date reads.
- `export.ts` owns the single `formatTastingNoteMarkdown(document)` serializer and `tastingNoteFilename(session)` (`tasting-note-<styleId>-<colourId>.md`).

`MessageTranslator` is the minimal `(key: string, params?: Record<string, string | number | string[]>) => string` surface. `ResultsView` adapts the `vue-i18n` translator to this type and passes it with the lexicon and locale. Profile code contains no output English; every sentence template, heading, list connector, and label resolves through `t`.

`src/stores/` owns reactive application state and delegates rules to `src/domain/`. `src/platform/` owns browser API adapters and has no Vue, router, or i18n imports. `src/components/` and `src/views/` own presentation, i18n lookups, ui-sdk composition, focus handling, and live-region announcements.

## State management

Use one reactive module store built from `createTastingStore()`, not Pinia (ADR-0004). `useTastingStore()` returns the single app instance; tests call `createTastingStore()` for a fresh isolated store.

State shape:

```ts
interface TastingSession {
  classification: { style: WineStyleId | null; colour: WineColourId | null }
  answers: Partial<Record<FieldId, FieldAnswer>> // only answered fields; no display strings
  sameAsNoseUsed: boolean
}

type FieldAnswer =
  | { fieldId: SingleSelectFieldId; optionId: string | null }
  | { fieldId: DescriptorFieldId; descriptorIds: DescriptorId[] }

type StepId = "classification.style" | "classification.colour" | FieldId

interface TastingStoreState {
  session: TastingSession
  step: StepId
  direction: "forward" | "back"
  pruneNotice: PruneSummary | null
}
```

Store actions:

- `reset()` clears the session, sets `step` to `classification.style`, resets direction and notice, and restores Same as nose for a new session.
- `setStyle(style)` updates classification style. It clears no answers and clears any prune notice.
- `setColour(colour)` runs `applyColourChange`, replaces the session, and stores `pruneNotice` when anything was cleared or `null` otherwise. It returns the summary. It does not change the step; the view decides whether to auto-advance or pause for `Next`.
- `answerSingle(fieldId, optionId)`, `clearAnswer(fieldId)`, `setDescriptors(fieldId, ids)`, and `toggleDescriptor(fieldId, id)` update answers by ID. Clearing or emptying an answer deletes its entry so skipped and unanswered fields stay equivalent.
- `applySameAsNose()` merges current Nose descriptor IDs into flavour picks as a union, sets `sameAsNoseUsed`, and returns the number of nose picks copied.
- `clearPruneNotice()` clears the notice when the taster leaves the Colour screen.
- `nextStep()` and `previousStep()` move through the derived visible step list, update `direction`, clear the notice, and return whether the next position is a step, Results, or Home. `useWizardNavigation` translates those outcomes into route changes and scroll handling.

Computed values derived from the store include visible steps, current field or classification step, progress model, and Same as nose availability (nose picks exist and `sameAsNoseUsed` is false). Scroll positions per step live in `TastingView`/`useWizardNavigation`, not in the session: forward navigation resets scroll to the top, Back restores the previous step's saved scroll position.

Session state is memory-only. Do not write it to `localStorage`, `sessionStorage`, URL query strings, or route params.

## Routing and navigation

Use Vue Router with `createWebHashHistory()`. Hash routing works on any static host without server rewrite rules, and v1 has no shareable URL links.

| Path        | Name      | View          | Behaviour                                                                                  |
| ----------- | --------- | ------------- | ------------------------------------------------------------------------------------------ |
| `#/`        | `home`    | `HomeView`    | Entering Home resets the Tasting session, matching Back from Wine style.                   |
| `#/tasting` | `tasting` | `TastingView` | Renders the question screen for `store.state.step`; an empty session starts at Wine style. |
| `#/results` | `results` | `ResultsView` | Requires both classification values; otherwise redirect to `home`.                         |

- All in-app route transitions use `router.replace`, so browser history never encodes wizard steps. The wizard's linear Back and Next actions update `store.state.step`; only crossing between Home, Tasting, and Results changes the route. Browser Back and refresh therefore leave or restart the memory-only session instead of restoring partial wizard history.
- Refreshing on `#/tasting` creates an empty session and shows Wine style. Refreshing on `#/results` redirects to Home because classification is missing.
- `Start tasting` on Home resets any session and replaces to `tasting`. Back on Wine style clears the session and replaces to `home`.
- After Conclusions advances, `useWizardNavigation` replaces to `results`. `Edit answers` sets the step to `conclusions.qualityLevel` and replaces to `tasting`. `Start over` confirmation clears the session and replaces to `tasting` at Wine style.
- Forward step changes set `direction: 'forward'` (slide from right); Back sets `direction: 'back'` (slide from left). Reduced motion skips the animations per `docs/spec/design-system.md`.

## Theme bootstrap and persistence

Theme wiring follows `docs/spec/design-system.md` exactly:

- `src/theme.ts` creates one shared preference: `createColorScheme({ global: true, storage: createLocalStorage("wtn-theme") })` from `@ui-sdk/core`. Values are `system` (default), `light`, and `dark`; the raw value persists under `wtn-theme`, syncs across tabs, and follows `prefers-color-scheme` while set to `system`.
- `App.vue` renders `<Preferences :preferences="[colorScheme]" :nonce="nonce">` at the root. Its pre-paint inline script writes `data-color-scheme` on `<html>` before first paint, so the unlayered `[data-color-scheme]` `color-scheme` rules and `light-dark()` tokens resolve on the first frame.
- `App.vue` mirrors `scheme.value.resolved` onto `document.documentElement.classList.toggle('dark', ...)` with `watchEffect`, using `usePreference(colorScheme)`. `data-color-scheme` remains the source for `color-scheme` and `light-dark()`; `.dark` drives Tailwind's dark variant and dark-only numeric tokens. Never put `.dark` on `<body>` or a section.
- `ThemeToggle.vue` renders a 44px ui-sdk `Button` with a 20px inline SVG `aria-hidden="true"` and a localized action label (`Switch to dark theme` / `Switch to light theme` from i18n). Toggling calls `colorScheme.set(next, { reason: 'toggle-press', event })` with `next` equal to the opposite of the current `resolved` value, so the stored preference changes from `system` to an explicit value only on first toggle.
- Strict CSP plumbing: the default static host has no per-request nonce requirement. If the host sends a strict CSP, configure Vite's `html.cspNonce` so Vite writes the nonce meta tag for ui-sdk runtime styles, read the nonce from that meta element in `App.vue`, pass it as `:nonce` to `Preferences`, and verify the production build with the real host headers. Do not add a second inline theme script or set `color-scheme` inline, in a meta tag, or after the mapping rules.
- Global CSS imports and token overrides stay exactly as locked in `docs/spec/design-system.md`: `@ui-sdk/core/layer.css`, `tailwindcss`, then `@ui-sdk/core/web.css` in `layer(components)`, with unlayered `--ui-*` and `color-scheme` overrides.

## Internationalization

`src/i18n/index.ts` creates `vue-i18n` with `legacy: false`, `locale: 'en'`, `fallbackLocale: 'en'`, and messages from `src/i18n/messages/en/`. Components use `useI18n()`; `main.ts` installs the i18n plugin. Keep message files split by root namespace (`common.ts`, `legal.ts`, `home.ts`, `wizard.ts`, `domain.ts`, `note.ts`) and merge them in `messages/en/index.ts`.

Root namespaces:

- `common.*`: reusable actions, labels, and action feedback (Back, Next, Skip, Start over, Cancel, Clear answer, Copy, Download, Share, Edit answers, notifications label, loading announcements, copy/share/download success and failure messages).
- `legal.disclaimer`: approved in-app disclaimer copy from #205, rendered only by `LegalDisclaimer.vue` on Home and Results.
- `home.*`: Home content and onboarding copy from #213.
- `wizard.*`: classification screen labels and hints, progress captions, prune-notice templates, Same as nose labels/announcements, tap-to-continue hints, selected summary, Start over dialog, and other wizard/Results copy from #213.
- `domain.*`: labels and study hints keyed by stable domain IDs; shared by UI and note generation.
- `note.*`: profile templates, note headings, list connectors, and descriptor group formatting.

Exact key rules for stable-ID content:

- Styles: `domain.styles.<styleId>` (`still`, `sparkling`, `sweet`, `fortified`).
- Wine colours: `domain.colours.<colourId>` (`white`, `rose`, `red`).
- Sections: `domain.sections.<sectionId>` (`classification`, `appearance`, `nose`, `palate`, `conclusions`).
- Fields and options: `domain.fields.<sectionId>.<fieldName>.label`, `domain.fields.<sectionId>.<fieldName>.hint`, `domain.fields.<sectionId>.<fieldName>.options.<optionId>.label`, and optional `.options.<optionId>.hint` (for example `domain.fields.appearance.clarity.options.hazy.hint` holds `faulty?`). Field IDs split into the section and field path (`appearance.clarity` becomes `domain.fields.appearance.clarity`). Shared palette option IDs such as `brown` use one key inside that field.
- Lexicon: `domain.lexicon.categories.<categoryId>.label`, `domain.lexicon.clusters.<clusterId>.label`, `domain.lexicon.clusters.<clusterId>.hint`, `domain.lexicon.descriptors.<clusterId>.<slug>.label`, and `domain.lexicon.descriptors.<clusterId>.<slug>.hint`. Descriptor IDs split at `:` into the cluster ID and slug (`floral:blossom` becomes `domain.lexicon.descriptors.floral.blossom.label`). Present hint keys only where a hint exists.
- Classification screens use `wizard.classification.style.label` / `.hint` and `wizard.classification.colour.label` / `.hint`; their option labels reuse `domain.styles.*` and `domain.colours.*`.
- #213 supplies final English strings under these keys plus the `common.*`, `home.*`, and `wizard.*` leaves. No UI copy is hard-coded in components, and no English output text is hard-coded in `src/domain/`.

Profile message keys (exact, from `docs/spec/note-generation.md`):

| Purpose                   | Key                                                                                                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Classification title body | `note.title` with `{style}` and `{colour}` (`{style} · {colour}`)                                                                                                          |
| Section headings          | `note.sections.appearance`, `.nose`, `.palate`, `.conclusions` (uppercase in English messages)                                                                             |
| List connectors           | `note.list.two` (`{a} and {b}`), `note.list.separator` (`, `)                                                                                                              |
| Descriptor category group | `note.descriptors.groupWithCategory` (`{descriptors} ({category})`), `note.descriptors.groupSeparator` (`; `)                                                              |
| Appearance templates      | `note.appearance.clarityIntensityColour`, `.clarityIntensity`, `.clarityColour`, `.intensityColour`, `.clarityOnly`, `.intensityOnly`, `.colourOnly`                       |
| Nose templates            | `note.nose.conditionIntensityDescriptors`, `.conditionIntensity`, `.conditionDescriptors`, `.conditionOnly`, `.intensityDescriptors`, `.intensityOnly`, `.descriptorsOnly` |
| Palate clause forms       | `note.palate.clauses.acidity` (`{acidity} acidity`), `.tannin`, `.alcohol`, `.body`                                                                                        |
| Palate sentence templates | `note.palate.sweetnessWithStructural`, `.structuralOnly`, `.sweetnessOnly`, `.flavourIntensityDescriptors`, `.flavourIntensityOnly`, `.flavourDescriptorsOnly`, `.finish`  |
| Conclusions templates     | `note.conclusions.quality` (`{quality}`), `note.conclusions.faulty`                                                                                                        |

The profile builds descriptor lists with `note.list.two` and `note.list.separator`, joins category groups with `note.descriptors.groupWithCategory` and `note.descriptors.groupSeparator` only when picks span more than one category, and prefixes the serialized Markdown title with `# ` in `formatTastingNoteMarkdown`. Counts that affect grammar use `vue-i18n` plural messages with a `count` parameter.

Localize ui-sdk defaults at usage sites: pass localized `aria-label` to `ToastRegion`, localized `pendingAnnouncement` strings to `Button`, `Dialog`, and `ToastRegion`, and pass the `vue-i18n` `locale` plus localized `getValueLabel`/`format` to `Progress`. Do not use ui-sdk's English default `Notifications` or `Loading` strings.

## ui-sdk setup and component decisions

Setup steps for the foundation implementation ticket:

1. Install the two packages pinned in lockstep: `pnpm add --save-exact @ui-sdk/vue@0.1.0-beta.25 @ui-sdk/core@0.1.0-beta.25`. Install Vue, router, i18n, Tailwind, Vite plugins, TypeScript, and testing tools alongside them.
2. `vite.config.ts` uses only `vue()` and `tailwindcss()` plugins (plus `@/` alias and optional `base`). ui-sdk needs no Vite plugin, provider, auto-import, or portal root.
3. `src/style.css` starts with the locked three-line import order from `docs/spec/design-system.md`. `main.ts` imports `style.css` once.
4. Import components from per-component entries (`@ui-sdk/vue/radio`, `@ui-sdk/vue/button`, `@ui-sdk/vue/preferences`, and so on), never from the package root.
5. Add the official ui-sdk note to `AGENTS.md` verbatim, for example under a `### ui-sdk` heading:

   ```text
   Before using ui-sdk, follow the ui-sdk skill if it's installed, and read node_modules/@ui-sdk/vue/docs/llms.txt. To build a new component, search node_modules/@ui-sdk/vue/docs/core.md by heading and read rendering.md next to it.
   ```

6. Install the ui-sdk skill during the foundation ticket with `pnpm dlx skills@latest add vercel-labs/ui --skill ui-sdk --agent pi -y` (official command run through pnpm: `pnpm dlx skills@latest add vercel-labs/ui --skill ui-sdk`). Commit `.agents/skills/ui-sdk/` and `skills-lock.json`; the lockfile pins the source commit. The installed skill matches `node_modules/@ui-sdk/core/skills/ui-sdk/`. The CLI showed a Snyk medium-risk advisory link during research; review it before committing the skill files. If the owner declines those artifacts, point agents at the bundled copy at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` instead; the app does not depend on the skill at runtime.

Component choices and fallbacks:

| Need                                                          | Choice                                                                                                                                      | Fallback or custom part                                                                                                                 |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Single-select option cards                                    | `FieldSet`, `FieldLegend`, `Field`, `FieldLabel`, `FieldDescription`, `RadioGroup`, `Radio`, no `RadioIndicator`                            | Card visuals and selected state via tokens and CSS. No custom radio semantics.                                                          |
| Descriptor multi-select cards                                 | `ToggleGroup multiple` + `Toggle` with clue text in rendered content                                                                        | `CheckboxGroup` only if toggle semantics fail testing; flow #207 locks `aria-pressed` toggles.                                          |
| Descriptor wheel                                              | Custom SVG and button markup following ui-sdk custom-component guidance                                                                     | No shipped primitive covers the radial wheel.                                                                                           |
| Sheets (cluster and Review picks)                             | `Dialog`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogClose` with `presentation="auto"`                                        | Use `presentation="sheet"` if `auto` changes presentation unexpectedly; sheet/scrim motion CSS comes from `docs/spec/design-system.md`. |
| Progress indicator                                            | `Progress`, `ProgressLabel`, `ProgressTrack`, `ProgressIndicator` with `get-value-label`, localized `locale`/`format`, and `w-full min-w-0` | Five-segment visual overlay is custom app markup/tokens.                                                                                |
| Buttons and icon controls                                     | `Button` from `@ui-sdk/vue/button` for every button, including async Copy/Download/Share                                                    | None. Keep `h-auto min-h-11` or `min-h-12`; `size-11` for icon-only buttons.                                                            |
| Theme toggle                                                  | `Button` icon control with action-oriented `aria-label` plus `createColorScheme`/`Preferences`                                              | `Toggle` if state semantics are preferred; keep the 44px target and class bridge.                                                       |
| Start over confirmation                                       | `AlertDialog` component in `StartOverDialog.vue`                                                                                            | `createConfirm` via `OverlayHost` if global confirm management is preferred.                                                            |
| Copy/download/share feedback                                  | `ToastRegion` once at app root with `toast` singleton; localized `aria-label`                                                               | Inline polite status may accompany or replace a toast if ui-sdk toast fails in a browser.                                               |
| Legal disclaimer, prune notice, note card, theme class bridge | Custom app markup styled with tokens                                                                                                        | No shipped primitive matches these; they stay plain semantic HTML.                                                                      |

Beta caveats to carry into implementation: `@ui-sdk/*` APIs can change between betas; keep both packages in exact lockstep and re-read the package docs after any upgrade. Do not try to override `web.css` from `@layer ui-sdk`; use unlayered CSS or Tailwind utilities. `data-slot` is reserved for ui-sdk parts. `web.css` sets 32px controls and a 12rem minimum progress width, so pass the sizing classes from the design-system spec. Some ui-sdk parts set inline style attributes; verify against the actual CSP if one is introduced.

## Browser APIs and output actions

`ResultsView` computes the `TastingNoteDocument` once with the default profile, serializes it once with `formatTastingNoteMarkdown`, and passes that exact string and `tastingNoteFilename(session)` to `useNoteActions` and the platform adapters. Copy, Download, and Share never re-serialize or alter the payload.

| Action   | Module                      | Contract and fallback                                                                                                                                                                                                                                                                              |
| -------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Copy     | `src/platform/clipboard.ts` | `copyText(text)` calls `navigator.clipboard.writeText` when available, else falls back to a temporary textarea plus `document.execCommand('copy')`. Resolve on success; reject if both paths fail.                                                                                                 |
| Download | `src/platform/download.ts`  | `downloadTextFile(text, filename)` creates a `text/markdown;charset=utf-8` Blob, object URL, temporary anchor with `download`, clicks it, and revokes the URL.                                                                                                                                     |
| Share    | `src/platform/share.ts`     | `isShareSupported()` checks `typeof navigator.share === 'function'`; `shareText(text)` calls `navigator.share({ text })` with only `text`. Treat `AbortError` as user cancellation with no fallback; any other rejection propagates so `useNoteActions` copies instead and announces the fallback. |

`useNoteActions` owns UI state and feedback: pending/async states through ui-sdk `Button`, localized success and failure messages through `ToastRegion`/inline polite status, and the Share fallback sequence. Feature-detect Share when Results renders and omit the button when unsupported. Platform modules do not import Vue, the store, router, or i18n, and their failures propagate as rejected promises to the composable.

## Testing strategy

Testing follows Vue's official testing guide: Vitest for unit and component tests, `@vue/test-utils` as the official component mounting library (used instead of `@testing-library/vue`, which the Vue guide flags for async/Suspense components), and Playwright for browser E2E. Each Vue component gets its own spec file. jsdom is the Vitest DOM environment because #203 verified ui-sdk's documented jsdom stubs in it (Vue's recipe uses `happy-dom`; Vue Test Utils supports both). Tests run against the production build where browser behavior matters.

- **Unit tests (`tests/unit/`)**: pure domain, data invariants, profile, and serializer tests in Node without Vue or DOM. Cover session and colour pruning rules, visibility and palette filtering, style suggestion tags, Same as nose merge and flag, progress model, and lexicon integrity (unique IDs, ordering, visibility metadata). Cover the note-generation verification expectations from `docs/spec/note-generation.md`: golden outputs for full, partial, classification-only, single-category, multi-category, duplicate-label, Tannin-hidden, contradiction, and faulty cases; determinism; serializer trailing newline and headings; filename and payload helpers; profile seam with a fake translator and a second stub profile.
- **Component tests (`tests/component/`)**: Vue Test Utils in jsdom with `global.plugins: [i18n]`. Install the documented jsdom stubs in `tests/setup.ts` for `HTMLElement.prototype.showPopover`, `hidePopover`, and `Element.prototype.getAnimations`, plus a `matchMedia` stub for theme tests. Mount components that use `checkPattern` with `attachTo: document.body` and unmount in cleanup because `checkPattern` requires attached DOM. Assert roles, accessible names, `data-slot`/state attributes, emitted values, and i18n strings; do not assert generated IDs. Mock `src/platform/*` modules in Results and theme tests.
- **Browser tests (`e2e/`)**: Playwright driving `vite preview` of the production build in Chromium with two projects: mobile touch viewport 390×844 and desktop 1280×800. Cover the complete wizard path, classification-only Results, skip/clear/back/edit flows, Start over confirmation and cancellation, colour-change prune notice pausing auto-advance, Tannin hidden for white and rosé, descriptor picker and Review picks, Same as nose, Copy/Download/Share payload identity (stub or grant clipboard and `navigator.share`), theme default/toggle/persistence/first-frame dark, focus moves and live-region announcements, keyboard radio behavior, reduced-motion behavior, progress named labels at container ≥600px, and no third-party network requests. Run accessibility scans and computed-style checks in both themes per the verification expectations in `docs/spec/design-system.md`.

- **Coverage**: `pnpm test:coverage` runs Vitest with the V8 provider (`@vitest/coverage-v8` pinned in lockstep with the Vitest version), reporters `text` and `lcov`, `reportsDirectory: './coverage'`, and `include: ['src/**/*.{ts,vue}']`, producing `coverage/lcov.info` consumed by SonarQube Cloud. Unit and component tests feed the coverage report; Playwright e2e coverage is not part of it. SonarQube Cloud enforces the existing quality gate on new code (80% new-code coverage, A reliability/security/maintainability ratings, ≤3% duplicated lines, 100% security hotspots reviewed), so every feature ticket adds tests alongside its slice.

Test commands and configs:

- `vitest.config.ts` uses `defineConfig` from `vitest/config`, merges the Vite config, sets `environment: 'jsdom'`, `setupFiles: ['tests/setup.ts']`, includes `tests/unit/**/*.spec.ts` and `tests/component/**/*.spec.ts`, resolves `@`, excludes `e2e`, and configures the V8 coverage options above.
- `playwright.config.ts` sets `testDir: './e2e'`, `baseURL: 'http://localhost:4173'`, `webServer` running `vite preview --port 4173` (CI builds first), retries 0 locally and 1 in CI, and the mobile and desktop projects above.
- `pnpm test` runs Vitest once; `pnpm test:coverage` runs Vitest once with V8 coverage and writes `coverage/lcov.info`; `pnpm test:e2e` runs Playwright; `pnpm typecheck` runs `vue-tsc --noEmit`; all package scripts run through pnpm.

## Lint, formatting, and TypeScript conventions

- TypeScript is strict (`"strict": true`) with `vue-tsc --noEmit` covering `src`, `tests`, and config files. Use the `@/` path alias in source and tests.
- Vue SFCs use `<script setup lang="ts">`. Components are multi-word PascalCase; props and emits declare types; avoid `any` (ESLint error).
- ESLint uses flat config (`eslint.config.js`) with `@eslint/js` recommended, `typescript-eslint` recommended, `eslint-plugin-vue` recommended/flat, and `eslint-config-prettier` last. Disallow unused variables and explicit `any`.
- Prettier formats the repo with `{ "semi": false }` (double quotes, 2-space indent, trailing commas, default 80-column print width). `format:check` runs in CI; do not commit formatting violations.
- Keep architecture rules enforceable in review: domain/profile files import no Vue, router, DOM, or i18n library; platform modules import no Vue, router, or i18n; UI text goes through `t()`; browser APIs stay in `src/platform/`; only `src/theme.ts` and `App.vue` touch theme preference storage.

## CI, SonarQube Cloud, and static hosting assumptions

`.github/workflows/ci.yml` runs on every pull request (`opened`, `synchronize`, `reopened`) and every push to `master`, with one Ubuntu job:

1. `actions/checkout` with `fetch-depth: 0` (full history for Sonar blame), `pnpm/action-setup` (reads the pinned `packageManager`), `actions/setup-node` with `node-version-file: .nvmrc` and pnpm cache.
2. `pnpm install --frozen-lockfile`.
3. `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test:coverage` (writes `coverage/lcov.info`).
4. `pnpm build`, then `node scripts/check-bundle-size.mjs` against the gzip budgets in the next section.
5. `pnpm exec playwright install --with-deps chromium`, then `pnpm test:e2e` against the built `dist/`.
6. SonarQube Cloud analysis with `SonarSource/sonarqube-scan-action@v8`, authenticated by the repository secret `SONAR_TOKEN` (`SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}`). The scanner reads `sonar-project.properties` at the repo root: `sonar.projectKey=marcelorodrigo_wine-tasting-notes`, `sonar.organization=marcelorodrigo`, `sonar.sources=src`, `sonar.tests=tests,e2e`, `sonar.javascript.lcov.reportPaths=coverage/lcov.info`, and `sonar.qualitygate.wait=true` so the step waits for the gate and fails the workflow when it fails. SonarQube Cloud analyses every PR with the Vitest lcov coverage attached and analyses every master push; the project already exists in the `marcelorodrigo` organization and `SONAR_TOKEN` is already configured as a repository secret. If `SONAR_TOKEN` is unavailable (for example a fork PR), skip only the Sonar step while tests, coverage, build, and e2e still run.

The app deploys as static files in `dist/` to any HTTPS static host. Hash routing needs no rewrite or fallback rule. Set Vite `base` from a build-time `VITE_BASE_PATH` when hosting under a subpath. Serve `index.html` with no-cache and hashed assets under `assets/` with immutable caching; fonts and icons are bundled from the same origin. HTTPS is required for Clipboard and Web Share APIs. There is no server runtime, secret, or runtime environment variable; v1 adds no deploy workflow and assumes the owner or host publishes the CI build artifact.

## Accessibility and performance checks

Accessibility is verified in real browsers, not jsdom:

- Run `@axe-core/playwright` on Home, classification screens, single-select and descriptor field screens, both sheets, the confirm dialog, and Results in light and dark themes; fail on serious or critical violations.
- Include the computed-style checks from `docs/spec/design-system.md`: text and control contrast in both themes, focus ring contrast, 44×44 minimum targets, progress segment contrast, and no blobs or shimmer inside wizard or Results.
- Verify flow #207 behavior in Playwright: focus moves to the new `h1` on screen changes and Results, polite live-region announcements for step, prune, Same as nose, and action feedback, focus trap and return in sheets and dialogs, keyboard arrow selection without auto-advance, and reduced-motion disabling of choice pop, screen slide, sheet motion, progress transition, blob drift, and shimmer.
- Performance checks: assert no runtime request leaves the origin (fonts, icons, and assets are bundled) and fail CI when the gzip size of all built JavaScript exceeds 250 KB or all built CSS exceeds 40 KB, using a short `scripts/check-bundle-size.mjs` with no extra dependency. Keep ui-sdk entry imports and lazy route components so unused primitives stay out of the initial chunks; load fonts with `font-display: swap` and preload the above-the-fold display face.

## Owned elsewhere and deferred

- Home, onboarding, wizard edge-state, action feedback, and theme-toggle copy, with final vue-i18n keys: #213 (`docs/spec/copy.md`).
- Full study hint copy: separate reviewed content deliverable per #206.
- Build-ready implementation tickets and final spec assembly: #211.
- Deployment target and release automation: not part of v1 architecture; any HTTPS static host serving `dist/` works under the assumptions above.
