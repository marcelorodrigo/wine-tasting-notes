# Research: ui-sdk integration baseline for Vite + Vue + Tailwind

- Ticket: #203 (`wayfinder:research`)
- Branch: `research/ui-sdk-vite-vue`
- Research date: 2026-12-14
- Packages investigated: `@ui-sdk/vue@0.1.0-beta.25`, `@ui-sdk/core@0.1.0-beta.25`
- Scope: Vite + Vue 3.5+ + TypeScript + Tailwind CSS v4 + `vue-i18n`, client-side static SPA

## Sources and verification

Primary sources:

- Official docs: <https://ui-sdk.dev/llms.txt>, <https://ui-sdk.dev/docs/vue>, <https://ui-sdk.dev/docs/vue/llms.txt>
- Package docs shipped in the npm tarballs (same content as the site for this release):
  - `node_modules/@ui-sdk/vue/docs/installation.md`
  - `node_modules/@ui-sdk/vue/docs/styling-and-animation.md`
  - `node_modules/@ui-sdk/vue/docs/popups.md`
  - `node_modules/@ui-sdk/vue/docs/server-rendering.md`
  - `node_modules/@ui-sdk/vue/docs/components/*.md`
  - `node_modules/@ui-sdk/vue/docs/llms.txt`, `node_modules/@ui-sdk/vue/docs/core.md`, `node_modules/@ui-sdk/vue/docs/rendering.md`
  - `node_modules/@ui-sdk/core/docs/agents.md`, `node_modules/@ui-sdk/core/skills/ui-sdk/*`
- npm metadata/package manifests for both packages (`package.json`, `npm view`, npm tarballs)
- Package source/CSS: `@ui-sdk/core/dist/layer.css`, `@ui-sdk/core/dist/web.css`, Vue/core `dist/*.d.ts`
- Skills CLI: `npx skills@latest add vercel-labs/ui --skill ui-sdk --list` and a project-local install test

Hands-on verification (throwaway app in `/tmp`, not committed):

- Vite 8.4.3, `@vitejs/plugin-vue` 6.1.1, Vue 3.5.47, TypeScript 5.9.3 / `vue-tsc` 3.3.12
- Tailwind CSS 4.3.5 + `@tailwindcss/vite` 4.3.5
- `vue-i18n` 11.5.0
- Vitest 5.1.2, `@vue/test-utils` 2.6.0, jsdom
- `@playwright/test` 1.66.0 driving headless Chromium against `vite preview`
- Verified: production `vite build`, `vue-tsc --noEmit`, a Vitest/Vue Test Utils suite, a real-browser smoke test (radio keyboard selection, dialog open/Escape/focus return, toast, theme switching), built CSS cascade order, and skill installation.

No project code was changed by this research; only this document is added.

## TL;DR

- The official setup works for Vite + Vue 3.5+ + TypeScript + Tailwind v4. There is **no ui-sdk Vite plugin**, provider, auto-import layer, or portal root: install the two packages, import per-component entries, and import the CSS in the right layer order.
- Exact Tailwind v4 CSS imports verified in a production build:

  ```css
  @import "@ui-sdk/core/layer.css";
  @import "tailwindcss";
  @import "@ui-sdk/core/web.css" layer(components);
  ```

  Built CSS cascade order was: Tailwind `properties` → `ui-sdk` (behavior/layer CSS) → `theme` → `base` → `components` (with `web.css` nested as `components.ui-sdk`) → `utilities`, with unlayered app rules last. Tailwind Preflight does not reset `web.css` defaults and Tailwind utilities win over `web.css`.
- `@ui-sdk/vue` requires Vue `>=3.5` (peer) and `@ui-sdk/core ^0.1.0-beta.25` (peer). Pin both packages to the same exact version while on beta. Both are ESM-only (`"type": "module"`), have zero runtime dependencies, and docs examples use `@lucide/vue` icons only optionally.
- The shipped components cover every wizard need: `RadioGroup` for single-choice option cards, `CheckboxGroup` (or `ToggleGroup multiple`) for multi-select chips, `Progress`, `Dialog` (with `presentation="auto"`/`"sheet"`), `Popover`, `Drawer`, `Tooltip`, `Toast`, `Accordion`, `Collapsible`, plus `createColorScheme`/`Preferences` for theme preference.
- Theme integration has one important nuance: `web.css` writes colors with `light-dark()` and sets `color-scheme: light dark`. A `.dark` class alone does **not** switch the `--ui-*` tokens. Class-based dark mode needs a `color-scheme` rule on `<html>` outside all layers, and Tailwind v4 needs `@custom-variant dark` (its default `dark:` is media-based). Vite 8's Lightning CSS transforms `light-dark()` and `color-scheme` rules; switching by inline style attribute or meta tag will not update the transformed variables.
- `vue-i18n` needs no special integration; components accept translated strings through slots/props. A few strings have English defaults and must be overridden/mapped: `ToastRegion`'s landmark name (`Notifications`), `pendingAnnouncement` on async actions, `Progress` locale/format, and Calendar/DatePicker navigation labels if those components are ever used.
- The AGENTS.md note and skill command in the official setup prompt are accurate and useful. The docs ship inside the packages; `npx skills@latest add vercel-labs/ui --skill ui-sdk` installs the same skill that is bundled at `node_modules/@ui-sdk/core/skills/ui-sdk/`, plus a `skills-lock.json` and `.agents/skills/ui-sdk` directory.
- Docs discrepancies/caveats are listed in [Docs discrepancies and caveats](#docs-discrepancies-and-caveats).

## 1. Exact install and setup

### Versions and requirements

From npm metadata and `package.json` in the tarballs (2026-12-14):

| Package | Version | Dist-tags | Runtime deps | Peers |
| --- | --- | --- | --- | --- |
| `@ui-sdk/vue` | `0.1.0-beta.25` | `latest`, `beta` | none | `vue >=3.5`, `@ui-sdk/core ^0.1.0-beta.25`; optional `nuxt`, `@nuxt/kit`, `@nuxt/schema` (`^4`/`^5-0`) |
| `@ui-sdk/core` | `0.1.0-beta.25` | `latest`, `beta` | none | none |

Notes:

- `@ui-sdk/vue` is ESM-only, `sideEffects: false`; `@ui-sdk/core` is ESM-only, `sideEffects: ["*.css"]`. There is no CommonJS build.
- The optional Nuxt peers do not need to be installed for a Vite app; `npm install` worked without them.
- Official setup prompt requires Vue 3.5+. Docs: <https://ui-sdk.dev/docs/vue/installation>.
- Because the package is still beta (`0.1.0-beta.25`) and `latest` points at the beta, pin exact versions for both packages to avoid mismatched copies of core.

### Install commands

```bash
npm install @ui-sdk/vue@0.1.0-beta.25 @ui-sdk/core@0.1.0-beta.25
```

Use the project's package manager if different (pnpm/yarn/bun). The docs' examples import icons from `@lucide/vue`; that is optional and only needed if copying icon examples verbatim. The official setup prompt also says: if a release-age policy blocks installing these versions, stop and ask the owner rather than loosening the policy.

### Vite and TypeScript configuration

No ui-sdk plugin or auto-import setup is required. A minimal Vite config is just Vue plus Tailwind v4's Vite plugin:

```ts
// vite.config.ts
import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})
```

For Vitest, put `test` config in a separate `vitest.config.ts` (using `defineConfig` from `vitest/config` and `mergeConfig(viteConfig, ...)`) or type the Vite config from `vitest/config`. A single Vite config with a `test` key passed under plain `vite`'s `defineConfig` needs a cast.

TypeScript config that passed `vue-tsc --noEmit`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "jsx": "preserve",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "vite.config.ts"]
}
```

Important conventions:

- Import each component from its own entry: `@ui-sdk/vue/radio`, `@ui-sdk/vue/checkbox`, `@ui-sdk/vue/progress`, etc. The Vue llms.txt and the shipped skill explicitly say to import from entries, not the package root, so unused components stay out of the bundle.
- No provider, no portal root, no plugin, no auto-import. Components render in place and popups use the browser top layer. (`@ui-sdk/vue` Nuxt module is only for Nuxt 4+; this app is a Vite SPA.)
- `main.ts` only needs to import the global stylesheet and mount the app:

```ts
// src/main.ts
import { createApp } from "vue"
import "./style.css"
import App from "./App.vue"

createApp(App).mount("#app")
```

### Global CSS integration

For Tailwind CSS v4, put the three imports in this exact order in the global stylesheet (e.g. `src/style.css` loaded by `main.ts`):

```css
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@import "@ui-sdk/core/web.css" layer(components);
```

For a non-Tailwind app, import the default stylesheet once in `main.ts` (`import "@ui-sdk/core/web.css"`), and also import `@ui-sdk/core/layer.css` (or declare `@layer ui-sdk;` first in the global stylesheet). See [Docs discrepancies](#docs-discrepancies-and-caveats) about the setup prompt omitting `layer.css` in the non-Tailwind branch.

Why the order works (verified in production build CSS):

1. `layer.css` starts with `@layer ui-sdk;` and contains the behavior rules that must exist before hydration, plus RTL/visually-hidden input handling and hidden-content guards.
2. `@import "tailwindcss"` expands to Tailwind's `theme`, `base`, and `utilities` layers (plus its `properties` layer).
3. `web.css` is itself wrapped in `@layer ui-sdk { ... }`. Importing it with `layer(components)` nests it as `components.ui-sdk`, which is above Tailwind `base` and below Tailwind `utilities`. Built CSS order: `properties` → `ui-sdk` → `theme` → `base` → `components` (`ui-sdk` nested) → `utilities`, then unlayered app CSS.
4. Result: Preflight does not strip away `web.css` button/input defaults, and utility classes (e.g. `p-4`, `bg-red-500`, `rounded-full`) still win over `web.css` component defaults.

Caveats to carry into styling work:

- Don't import `web.css` from `main.ts` alongside Tailwind: Tailwind's Preflight resets it, which is exactly why the docs say to import it through the global stylesheet with `layer(components)`. Importing it *without* `layer(components)` after Tailwind also puts it in the lowest `ui-sdk` layer and loses to base styles.
- Put overrides in unlayered app CSS or Tailwind utilities, not in `@layer ui-sdk` (top-level `ui-sdk` is the lowest layer). `web.css` rules live in `components.ui-sdk`, not top-level `ui-sdk`.
- `layer.css` must be in the global stylesheet, not a component `<style>` block (component styles load too late to declare the layer first). Docs: `styling-and-animation.md` → "The ui-sdk Layer".
- `data-slot` belongs to each part and cannot be overridden by passing `data-slot`; use other `data-*` attributes for app markers. Style state via `data-checked`, `data-open`, `data-pressed`, etc. and CSS variables. Docs: `styling-and-animation.md`.
- `web.css` sets default sizes/icons (e.g. control height `calc(var(--ui-spacing) * 8)`, icon-only buttons sized square, accordion max-width `28rem`) that are not visible in markup. Override tokens/parts intentionally if the visual direction differs.

### Content Security Policy (CSP) note

If the static host sends a strict CSP:

- ui-sdk injects some behavior CSS at runtime. A CSP without `'unsafe-inline'` in `style-src` blocks it unless you give ui-sdk a nonce meta or omit the nonce so it uses constructed stylesheets. Vite can write the meta tag via `html.cspNonce` in config (docs: `styling-and-animation.md` → "Content Security Policy").
- `Preferences` renders an inline script to apply saved preferences before paint; pass `nonce` to `Preferences` when needed.
- Some parts use inline `style` attributes (e.g. `ProgressIndicator` width, positioned parts); docs list components needing `style-src-attr 'unsafe-inline'` when server-rendering (Avatar, Carousel, Color Picker, Image Cropper, Meter, Number Input, Progress, Rating, Resizable, Scroll Area, Slider, Toast, Tree, Waterfall). For a static SPA these are in the client-rendered DOM; verify against the chosen CSP.

## 2. Components relevant to the wizard

Every component page lists composition, props, data attributes, state, change reasons, and tested accessibility behavior. Common conventions across `@ui-sdk/vue`:

- Parts are headless/unstyled; `web.css` provides optional defaults.
- `v-model` maps to props: `v-model:value`, `v-model:checked`, `v-model:open`, `v-model:pressed`.
- Change callbacks receive `(next, details)`; `details.reason` explains why, and `details.cancel()` rejects a change.
- Choice values in Radio/Checkbox/Toggle groups are strings; convert numeric values with `String()` and back.
- Use label/title parts (`FieldLabel`, `FieldLegend`, `DialogTitle`, `AccordionHeader`, etc.) or `aria-label`; icon-only controls need an accessible name.

### Single-choice option cards / radio groups

Entry: `@ui-sdk/vue/radio` — `RadioGroup`, `Radio`, `RadioIndicator` ([docs](https://ui-sdk.dev/docs/vue/components/radio), `docs/components/radio.md`).

- Composition: `RadioGroup` > `Radio` > `RadioIndicator` (indicator optional). Wrap the radio and its text/content in a `<label>` so the whole card is clickable. For choice cards, put description/hint text in the label and style selected state with `:has([data-checked])` or bind `data-checked` from your own `v-model` as shown in the docs' "Choice Card" example.
- API highlights: `value` / `defaultValue` (string | null), `v-model:value`, `@value-change` with `details.cancel()`, `name`/`form`/`required` (native form submission), `disabled`, `readOnly`, `loop` (arrow-wrap, default true), `controller` (`createRadioGroupController()`), `debug`. `Radio` takes `value`, `disabled`; `RadioIndicator` takes `keepMounted` for animation.
- State/attributes: `data-slot="radio-group"`, `radio`, `radio-indicator`; `data-checked`/`data-unchecked`, `data-disabled`, `data-readonly`, `data-required`, indicator `data-starting-style`/`data-ending-style`.
- Accessibility/keyboard: WAI-ARIA radio group; roving tab stop (Tab enters checked/first radio, Tab leaves the group), Arrow keys select next/previous (skip disabled; RTL-aware), Space checks, Enter submits form; renders button `role="radio"` plus a hidden native radio for form participation. Use `Field`/`FieldLabel` or `FieldSet`/`FieldLegend` to name the group and descriptions; or `aria-label`/`aria-labelledby`.
- Caveats:
  - Whole-card labels must not contain other interactive elements (buttons/links). For fully custom card buttons use the `#render` slot with `props` and `state.checked`, keeping `aria-labelledby`/`aria-describedby` wired.
  - `RadioIndicator` unmounts when unchecked unless `keepMounted`; animate via starting/ending style attributes.
  - RadioGroup values are strings/null; no built-in "none" option except what you render.
  - `canvas`/card layout is app CSS; `web.css` gives the control itself a default inline layout, not the card.
- Alternatives:
  - `SegmentedControl` (`@ui-sdk/vue/segmented-control`) for a compact row of 2–5 options; radio semantics with a sliding indicator. Values are strings; indicator needs `position: relative` and `data-visible` handling; not for cards with descriptions.
  - `ToggleGroup` with `multiple=false` and `:deselectable="false"` uses `aria-pressed` buttons and moves focus first, selection on press—not radio semantics. The docs explicitly recommend Radio when arrow keys should select as they move. Use RadioGroup for this wizard's option cards.

### Multi-select chips / checkbox groups

Entry: `@ui-sdk/vue/checkbox` — `Checkbox`, `CheckboxGroup`, `CheckboxIndicator` ([docs](https://ui-sdk.dev/docs/vue/components/checkbox), `docs/components/checkbox.md`).

- Composition: `CheckboxGroup` containing `label` > `Checkbox` > `CheckboxIndicator` for each option. Wrap text/description in the label so clicking anywhere on a chip/card toggles it; style selected state with `data-checked` on the checkbox / `:has([data-checked])` on the label, or use `#render`.
- API highlights: `CheckboxGroup` takes `value`/`defaultValue` (string[]), `v-model:value`, `@value-change`, `name`/`form`/`required` (submits all checked values under the group name), `disabled`, `readOnly`, `allValues` (for parent checkbox initial state), `controller` (`createCheckboxGroupController()`). `Checkbox` takes `checked`/`defaultChecked` (`true | false | "indeterminate"`), `value`, `name`, `required`, `disabled`, `readOnly`, `parent` (select-all mixed checkbox), `controller`, `form`. `CheckboxIndicator` takes `keepMounted`.
- State/attributes: `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled`, `data-readonly`, `data-required`; group state includes `value: string[]` in document order.
- Accessibility/keyboard: WAI-ARIA checkbox pattern; each checkbox is its own Tab stop, Space toggles, Enter submits form. Group is named with `Field`/`FieldLabel` or `aria-label`/`aria-labelledby`; parent checkbox follows the mixed-checkbox example (`aria-checked="mixed"`).
- Caveats:
  - No roving arrow-key navigation within a CheckboxGroup: with many aroma chips, tabbing through every chip is tedious. Options: use a searchable multi-select `Combobox` (`multiple`, with `ComboboxChips`) or `Listbox` for long lists; or use `ToggleGroup multiple` for filter-chip UX where every chip is a toggle button.
  - `CheckboxGroup` returns values in DOM order and only supports string values; map your domain objects to/from stable string ids.
  - `parent` selects all enabled checkboxes; pass `allValues` for correct initial/SSR state.
  - If you use `ToggleGroup multiple`, it has `role="group"` (not a checkbox group), `aria-pressed` buttons, one tab stop with arrow-key focus movement, `v-model:value` string[], optional `orientation`, `loop`, `deselectable` (ignored with multiple), controller. Docs say Toggles do **not** submit values in forms; copy to hidden inputs if needed. For form semantics, CheckboxGroup is the safer choice.
  - `Combobox multiple` (`@ui-sdk/vue/combobox`) is the searchable multi-select option: chips + input, keeps list open on select, `maxSelected`, `item-to-label`/`item-to-value`, form submission, virtualized list support; read `combobox.md` if the aroma picker becomes a large searchable list.

### Progress

Entry: `@ui-sdk/vue/progress` — `Progress`, `ProgressLabel`, `ProgressValue`, `ProgressTrack`, `ProgressIndicator` ([docs](https://ui-sdk.dev/docs/vue/components/progress), `docs/components/progress.md`).

- API: `min` (0), `max` (100), `value` (number | null; `null` = indeterminate), `format` (`Intl.NumberFormatOptions` or function), `locale`, `getValueLabel(value, details)` for richer screen-reader text (`formatted`, `percent`, `min`, `max`), `debug`. Progress is display-only: no `value-change` event; you pass the latest value.
- For the wizard: `<Progress :value="step" :max="total" :get-value-label="...">` with `ProgressLabel` (visible name or `aria-label`) and optional `ProgressValue`; Step 1 of N or percent both work. Track/indicator styling is app CSS (`ProgressIndicator` sets inline width from percent; indeterminate has no width and `data-indeterminate`).
- State: `data-indeterminate`, `data-progressing`, `data-complete` on all parts; `--progress-value` on root for laying out labels.
- Accessibility: role `progressbar` with range and value label; value part is hidden from screen readers to avoid double reading; label via `ProgressLabel` or `aria-label`.
- Caveats: `locale` defaults to page `lang` after mount (server/initial render uses English); pass `locale` from `vue-i18n` if translating. `min`/`max` default 0/100; out-of-range values clamp for fill/aria but keep raw state value. Use `Meter` instead for a non-task reading.

### Dialog / sheet / popover / drawer

Shared popup docs: `docs/popups.md`. Popups render in place and use the browser top layer; no portal root or provider. `presentation="sheet"` slides from the bottom and supports swipe-down dismissal; `presentation="auto"` chooses sheet on small touch screens each time it opens (server render uses `"dialog"` for `auto`). `--sheet-backdrop` styles the dim behind a sheet when no Backdrop part is present. `container` can move popup DOM elsewhere (shadow root/iframe); `keepMounted` keeps closed content in DOM; closed content unmounts after exit animation.

**Dialog** — `@ui-sdk/vue/dialog`: `Dialog`, `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogViewport`, `DialogShortcut` ([docs](https://ui-sdk.dev/docs/vue/components/dialog), `docs/components/dialog.md`).

- Use for share/output actions, help/about, disclaimer, confirmations (or `AlertDialog` for explicit confirm/cancel; `createConfirm()` for a promise-based confirm).
- API: `open`/`defaultOpen`/`v-model:open`; `modal` default `true` (`"trap-focus"` traps Tab without inerting page; `false` non-modal); `dismissible` default true; `@dismiss-attempt` when dismissal refused; `@open-change` with `details.cancel()` and `returnValue`, `@open-change-complete`; `presentation` (`"dialog"`/`"sheet"`/`"auto"`); `container`; `closeOnOutsidePress`; `persistentElements`; `pendingAnnouncement` (localize); `controller` (`createDialogController()`); content `initialFocus`/`finalFocus`/`keepMounted`/`inline`. `DialogClose` accepts `value` and async `action` (pending state + aria-busy, closes after resolve; rejection keeps open and exposes error).
- Parts: title is required to name the dialog; description documents it while rendered; backdrop optional (without it style content `::backdrop` or use `--sheet-backdrop` for sheet). `DialogHeader` doesn't exist—use your layout.
- Accessibility: WAI-ARIA modal dialog pattern; `aria-modal` when modal, labelled by title/described by description; focus moves in (first focusable or `initialFocus`; touch opens focus content itself to avoid keyboard unless overridden), Tab trapped when modal, Escape closes topmost, focus returns to trigger/previous focus. Android back gesture supported. Docs include dirty-form guard example using `:dismissible="false"` + `@dismiss-attempt`.
- Caveats: default `modal=true` makes rest of page inert and locks scroll. A dialog containing a `<form>` should be kept outside any surrounding form (or moved via `container`) to avoid nested forms. Use `DialogContent` `keepMounted` if you need state preserved across opens. `Dialog` renders where placed and uses top layer; CSS selectors from parents can still match open content (see `popups.md`).

**Popover** — `@ui-sdk/vue/popover`: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`, `PopoverClose`, `PopoverArrow`, `PopoverShortcut` ([docs](https://ui-sdk.dev/docs/vue/components/popover), `docs/components/popover.md`).

- Use for non-blocking info/settings/explainer panels; `modal` defaults `false` (page stays usable, focus leaving closes it); `"trap-focus"` or `true` available. `openOnHover` + `delay`/`closeDelay`; `side`/`align`/offsets/`anchor`; `presentation` sheet/auto; `inline` renders in place; `container`; `dismissible` + `@dismiss-attempt`; `v-model:open`; controller; initial/final focus. Title names it; description describes it.
- Accessibility: trigger is a button; follows WAI-ARIA dialog pattern for focus inside; Escape closes; focus returns to trigger; tested focus/placement positions. Touch opening focuses panel (no on-screen keyboard) unless `initialFocus` set. Hover opening doesn't move focus.
- Caveats: non-modal popover closes when focus leaves; if you need it to stay open while editing use `dismissible=false` or modal/trap-focus; inline popover placement is entirely your CSS. Same parent-selector caveat as popups.

**Drawer** — `@ui-sdk/vue/drawer`: `Drawer`, `DrawerTrigger`, `DrawerBackdrop`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `DrawerClose`, `DrawerHandle`, `DrawerOutlet`, `DrawerTrigger`, `DrawerShortcut` ([docs](https://ui-sdk.dev/docs/vue/components/drawer), `docs/components/drawer.md`).

- Heavier bottom/edge sheet with drag, snap points, handle, spring physics, sides (`start`/`end` by writing direction), `modalAbove`, `driver`, `physics`, `themeColor`, `preventEdgeSwipe`. Use only if the app wants a draggable/resizable sheet or action sheet; otherwise `Dialog presentation="auto"` gives sheet-on-mobile behavior with less machinery.
- Accessibility: shares Dialog focus/dismissal; WAI-ARIA modal dialog pattern while modal; handle is a button controlling snap points with arrow/Home/End; drag has keyboard alternative via handle; reduced motion fades instead of sliding.

**Alert Dialog** — `@ui-sdk/vue/alert-dialog` for explicit confirm/cancel questions over the page; `createConfirm()` and `OverlayHost` (`@ui-sdk/vue/overlays`) integrate confirms with toasts (see Toast below).

### Tooltip

Entry: `@ui-sdk/vue/tooltip` — `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipArrow`, `TooltipShortcut` ([docs](https://ui-sdk.dev/docs/vue/components/tooltip), `docs/components/tooltip.md`).

- API: `open`/`defaultOpen`/`v-model:open`, `delay`, `closeDelay`, `disabled`, `toggleable`, `closeOnPress`, `type` (`"label"`/`"description"`; default names a trigger with no name and describes a trigger that already has one; the guess is browser-side, so pass `type="label"` for SSR/initial HTML), `shortcut` hint (does not bind keys), `container`, controller. Content `side`, `align`, offsets, `anchor`, arrow.
- Accessibility: WAI-ARIA tooltip pattern; trigger named/described by content; hover and keyboard focus open; Escape closes without closing an enclosing dialog; content is in page hidden from start (kept hidden by `layer.css` even if a class sets display); touch has no hover, so use `toggleable` for info-only buttons; keep it plain text (not interactive).
- Caveats: a natively `disabled` button gets no focus/pointer events in some browsers, so tooltip won't show—use `aria-disabled="true"` + `focusableWhenDisabled` pattern (documented). Tooltips may be one per page open at a time (no provider needed). Shortcut shown by `TooltipShortcut` is only a display hint; register the key yourself with `useShortcut` from `@ui-sdk/vue/shortcuts` or package `shortcut` props.

### Theme toggle

Two layers:

1. ui-sdk preference helpers — `createColorScheme` from `@ui-sdk/core` returns a preference for `"system" | "light" | "dark"`, with `.set()`, `.get()` (`{ value, system, resolved }`), `.subscribe()`, `.follow()`, cancelable `onValueChange`, `onSystemValueChange`. Wrap app in `<Preferences :preferences="[colorScheme]">` from `@ui-sdk/vue/preferences` (global option puts `data-color-scheme` on `<html>`; `createLocalStorage("...")` remembers choice; default choice follows `prefers-color-scheme`). Read in components with `usePreference(colorScheme)`: it returns a computed ref of the state object, so in script read `state.value.resolved` / `state.value.value` / `state.value.system`, and in templates (where Vue unwraps the ref) read `state.resolved` / `state.value` / `state.system` when assigned as `const state = usePreference(colorScheme)`. Docs: `docs/core.md#createcolorscheme`, `docs/components/preferences.md`, <https://ui-sdk.dev/docs/vue/components/preferences>.
   - `usePreference` returns a computed ref containing the state object: for `createPreference`, script `state.value.value`, template `state.value`; for color scheme the state object also includes `system` and `resolved` (`state.value.resolved` in script, `state.resolved` in template due to ref unwrap).
   - `Preferences` renders an inline script to apply saved value before paint (server-rendering section; for SPA it sets attribute as early as the script runs); pass `nonce` for CSP.
2. A toggle control: `Toggle` (aria-pressed), `Switch` (role switch, v-model:checked), or a `Button` with icon/label. Use `aria-label` for icon-only buttons; keeping the accessible name stable is preferred for toggle semantics (e.g. "Dark mode" with `aria-pressed`), or a clear action label ("Switch to dark mode"). `Button` has pending state/async click support; `Switch` participates in forms and follows WAI-ARIA switch pattern; `Toggle` has mixed state and controller. `Button`/`Switch`/`Toggle` docs: `components/button.md`, `components/switch.md`, `components/toggle.md`.

See [Theming](#3-theming-and-darklight-mode) for the exact CSS wiring. Important: ui-sdk's `createColorScheme` applies `data-color-scheme`, not `.dark`; class-based dark mode needs the bridge shown below.

### Toast

Entry: `@ui-sdk/vue/toast` — `ToastRegion`, `Toast`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`, `ToastProgress`, `createToaster`, `toast` singleton helper; `OverlayHost`, `createOverlays`, `createConfirm` from `@ui-sdk/vue/overlays` + `@ui-sdk/vue/alert-dialog` ([docs](https://ui-sdk.dev/docs/vue/components/toast), `docs/components/toast.md`).

- Usage: place one `ToastRegion` near app root (or `OverlayHost` once for toaster + confirm dialogs). `toast("Message", options)` works from anywhere (no component context); `createToaster()` gives an isolated queue for demos/tests and pass `:toaster`; call `toaster.dismiss()` on unmount if you create one per component. Types: `success`, `info`, `warning`, `error`, `loading` via `toast.<type>()` or `type`; `toast.promise(promise, { loading, success, error })`; `toast.update(id, options)`; `toast.dismiss(id?)`.
- Options: `title`, `description`, `type`, `duration` (default 5000ms, `Infinity` persistent), `priority` (`"polite"` default, `"assertive"` for errors), `action` (`label`, `onAction`, `href`, `dismiss`), `cancel` (`label`, `onCancel`), `dismissible`, `data`, `onDismiss` (cancelable). Region props: `side` (`top`/`bottom`), `align`, `maxVisible`, `expanded`, `shortcut` (default F6), `pendingAnnouncement` (localize), `debug`. Swipe to dismiss, timers pause on hover/focus/page hidden, `ToastProgress` uses `--toast-duration`/`data-paused`.
- Accessibility: shared live region announces each toast once (polite by default, assertive for errors); region is a landmark named "Notifications" while it has toasts—set `:aria-label="t('notifications')"` in the page's language (verified: passing `aria-label` replaces the default; default is English "Notifications"). F6 enters region, Escape dismisses focused toast, focus returns where it came from; region stays reachable while a modal dialog is open; toasts don't steal focus. Keep messages short; use `duration: Infinity` when the user must act/read.
- Caveats: `ToastTitle`/`ToastDescription`/action parts render data text when empty; custom `ToastRegion` default slot gets `{ toast, item }` for custom rendering (e.g. target-specific icons). `pendingAnnouncement` and action/close labels need localization. Top layer positioning handled by component; styling via `data-slot`/`data-type`/state attributes. The singleton `toast` plus a custom `createToaster` can coexist; don't mix regions for the same queue.

### Accordion / Collapsible

**Accordion** — `@ui-sdk/vue/accordion`: `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionPanel` ([docs](https://ui-sdk.dev/docs/vue/components/accordion), `docs/components/accordion.md`).

- API: value is always a string array of open item values even when single; `v-model:value`, `defaultValue`, `multiple` (several open), `collapsible` (default true; `:collapsible="false"` keeps one open; open trigger reports `aria-disabled`), `disabled` on root/item/trigger, `keepMounted`, `hiddenUntilFound` (find-in-page/deep link opens closed panel, reason `find-in-page`), `controller` (`createAccordionController()`, `openAll()`/`closeAll()` with `multiple`), item `@open-change` cancelable, `@open-change-complete`. Header renders `h3` by default; use `#render` slot for correct heading level.
- Accessibility: WAI-ARIA accordion/disclosure pattern; Tab between triggers, Enter/Space toggle, no arrow/Home/End keys (docs note APG removed them; heading navigation reaches triggers); closing a panel with focus inside returns focus to trigger; animation variables `--accordion-panel-height` and `data-starting-style`/`data-ending-style`; CSS from docs:
  ```css
  [data-slot="accordion-panel"] {
    height: var(--accordion-panel-height);
    overflow: hidden;
    transition: height 0.15s;
  }
  [data-slot="accordion-panel"]:is([data-starting-style], [data-ending-style]) { height: 0; }
  ```
- Caveats: closed panel unmounts unless `keepMounted`; `hidden-until-found` + initial URL hash needs explicit open handling (`accordion.md` "Deep Links"/"URL Hash"); no auto-generated ids to style; `data-open`/`data-closed` for icon rotation.

**Collapsible** — `@ui-sdk/vue/collapsible`: `Collapsible`, `CollapsibleTrigger`, `CollapsiblePanel` ([docs](https://ui-sdk.dev/docs/vue/components/collapsible), `docs/components/collapsible.md`).

- Single disclosure panel: `open`/`defaultOpen`/`v-model:open`, `@open-change` cancelable, `@open-change-complete`, `disabled`, `controller` (`createCollapsibleController()`), panel `keepMounted`, `hiddenUntilFound`. Use for "show more"/advanced sections; Accordion for grouped sections. Animation uses `--collapsible-panel-height` / `--collapsible-panel-width` with `data-starting-style`/`data-ending-style`. Accessibility: WAI-ARIA disclosure pattern (`aria-expanded`, `aria-controls`), Enter/Space toggles, Tab moves into open panel; closing while focus inside returns focus to trigger.

### Supporting components worth using

- `Button` (`@ui-sdk/vue/button`): async `@click` returns Promise → pending state, `aria-busy`, ignores double presses, focus stays, `pendingAnnouncement` (localize; default "Loading"), `disabled`/`focusableWhenDisabled`, link rendering via `#render`. Use for wizard Back/Continue/Share/Copy/Download for consistent pending/disabled behavior. Docs: `components/button.md`.
- `Field` (`@ui-sdk/vue/field`): `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldSet`, `FieldLegend` connect label/description/error/validation ids (`forms.md`, `components/field.md`). Use for group labels and future form fields.
- `AlertDialog` (`@ui-sdk/vue/alert-dialog`): confirm/cancel modal with promise-based `createConfirm()`; part of `OverlayHost` setup.
- `Listbox` (`@ui-sdk/vue/listbox`) and `Combobox` (`@ui-sdk/vue/combobox`): always-visible list selection / searchable single or multiple selection with chips; relevant if the aroma picker outgrows chip layout or needs type-to-filter. `Combobox` supports `multiple`, `maxSelected`, form submission, async options helper (`useAsyncOptions`).
- `useShortcut` (`@ui-sdk/vue/shortcuts`): register keyboard shortcuts with platform-aware hints (`formatShortcut`/`useShortcutHint`); page shortcuts pause while a modal is open unless `layer` belongs to the popup.
- Agent bridge (`@ui-sdk/vue/agent`: `createAgent`, `registerTools`) and WebMCP exist but are optional; not needed for v1 feature scope. If adopted later, skill's agent-ready checklist applies (name every control, use ui-sdk parts for controls agents should operate, route state through change callbacks).

## 3. Theming and dark/light mode

### Tailwind v4 + ui-sdk tokens (`web.css`)

`web.css` defines a neutral default theme using CSS variables prefixed `--ui-*` on `:where(:root, :host)`, with `color-scheme: light dark` and `light-dark()` values (background, foreground, muted, border, input, primary, destructive, ring, overlay, shadow, radius, spacing, font size/line height, font stacks, icon data URIs). It also provides default component styling in `@layer ui-sdk` (sizes, focus outlines, hit-area helpers, popup/drawer/dialog defaults, etc.). The skill's `references/styles.md` documents key tokens and sizes.

Recommended wiring:

```css
/* src/style.css */
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@import "@ui-sdk/core/web.css" layer(components);

/* Tailwind v4 defaults dark: to prefers-color-scheme; switch it to class-based. */
@custom-variant dark (&:where(.dark, .dark *));

/* Must be on <html> and outside any cascade layer; Vite/Lightning CSS rewrites these. */
:root {
  color-scheme: light;
}
.dark {
  color-scheme: dark;
}

/* Map Tailwind color/font tokens to ui-sdk tokens so both systems share one source. */
@theme {
  --color-background: var(--ui-background);
  --color-foreground: var(--ui-foreground);
  --color-primary: var(--ui-primary);
  --color-primary-foreground: var(--ui-primary-foreground);
  --color-muted: var(--ui-muted);
  --color-muted-foreground: var(--ui-muted-foreground);
  --color-border: var(--ui-border);
  --color-ring: var(--ui-ring);
  --font-sans: var(--ui-font-sans);
}
```

Then override `--ui-*` tokens on `:root`/`.dark` (or use `light-dark()` values) for the app's rose/amber palette, fonts, radii, etc. Because Tailwind's `--color-*` tokens reference the `--ui-*` vars, both Tailwind utilities (`bg-background`, `text-foreground`, `border-border`, `ring-ring`) and `web.css` component defaults update together. (Verified: `--color-background: var(--ui-background)` resolves dynamically; changing `.dark` on `<html>` changed computed `background-color` from `oklch(1 0 0)` to `oklch(0.145 0 0)`.) Alternatively define app tokens independently and map only the subset you want `web.css` to use; avoid two unrelated palettes.

Important details verified in the browser/build:

- **`.dark` must be on `<html>` (the root), not `<body>` or a section.** `--ui-*` custom properties are declared/resolved on `:where(:root, :host)`; Lightning CSS resolves `light-dark()` there, so a descendant class does not change inherited `--ui-*` values. Tested: `.dark` on `<body>` left the page background light; on `<html>` it switched.
- **`color-scheme` rules must be in the stylesheet, outside layers.** In the tested Vite 8 + Tailwind 4 build pipeline (Lightning CSS output), `light-dark()` is rewritten into `var(--lightningcss-light, ...) var(--lightningcss-dark, ...)` and `color-scheme` declarations are rewritten into the matching `--lightningcss-light/dark` variables. `web.css` includes the initial variables specifically for builds that rewrite `light-dark()` (comment in `web.css`). Setting `style="color-scheme: dark"` or a meta tag at runtime does not go through that rewrite and will not update the variables. The ui-sdk skill's `styles.md` explicitly warns to switch theme with a rule on `<html>` outside any layer, never a style attribute or meta tag.
- **Layer ordering gotcha:** if you append a later unlayered `:root { color-scheme: light dark }` (for `data-color-scheme="system"`) after `.dark { color-scheme: dark }`, the later `:root` rule wins by source order and `.dark` stops switching. Choose one theme mechanism and order rules accordingly; don't mix class and data-attribute theme rules casually.
- **`createColorScheme`/`Preferences` uses `data-color-scheme`, not `.dark`.** If using it, map attributes to `color-scheme` in the global stylesheet:

  ```css
  :root,
  [data-color-scheme="system"] { color-scheme: light dark; }
  [data-color-scheme="light"] { color-scheme: light; }
  [data-color-scheme="dark"] { color-scheme: dark; }
  ```

  and use the ui-sdk docs' data-attribute Tailwind variant if you want `dark:` utilities:

  ```css
  @custom-variant dark {
    &:where([data-color-scheme="dark"], [data-color-scheme="dark"] *) {
      @slot;
    }
    @media (prefers-color-scheme: dark) {
      &:where([data-color-scheme="system"], [data-color-scheme="system"] *) {
        @slot;
      }
    }
  }
  ```

  This is ui-sdk's first-class approach and assumes `createColorScheme({ global: true, storage: createLocalStorage("color-scheme") })` + `<Preferences :preferences="[colorScheme]">`, which applies the saved attribute before paint (with nonce support). Verified in a production build: a processed `[data-color-scheme="dark"] { color-scheme: dark; }` rule switched the computed background; the attribute alone without the CSS rule did not.
- **If the product requirement is literally class-based `.dark`**, use the `@custom-variant dark` class variant above, toggle `document.documentElement.classList` and persist the choice (optionally still use `createColorScheme` for System detection/localStorage/cross-tab sync, syncing `resolved` to the `.dark` class via `watchEffect`). For no-flash first paint, either set the class in a tiny inline script in `index.html` from the saved preference, or use the data-attribute approach (which lets `Preferences`' inline script apply before paint). Since v1 is a client-side SPA, a pre-paint inline script is small; if CSP blocks inline scripts, pass a hash/nonce or use the data-attribute variant.

### Accessibility notes

- ui-sdk components implement WAI-ARIA patterns and document tested behavior per component; use them rather than hand-rolling roles/ARIA.
- Keyboard/accessibility summary:
  - RadioGroup: tab enters group once; arrows select; Space check; Enter submits form; hidden native radio for forms.
  - Checkbox/CheckboxGroup: each checkbox Tab stop; Space toggles; Enter submits form; mixed state `aria-checked="mixed"`.
  - ToggleGroup: `role="group"` with `aria-pressed` buttons; one tab stop; arrows move focus only; Space/Enter press; not for form submission.
  - Progress: `progressbar` role; ensure a label and value label; indeterminate omits `aria-valuenow`.
  - Dialog/Drawer: modal makes page inert, locks scroll, traps Tab, labels via title/description, returns focus to trigger, Escape closes; non-modal variants leave page usable.
  - Popover: trigger button; focus leaves closes non-modal; modal/trap modes available.
  - Tooltip: names or describes trigger; hover + focus; Escape closes; touch needs `toggleable`; not for essential info alone.
  - Toast: live regions with polite/assertive announcements; region landmark name needs `aria-label` localization; F6 enters region; Escape dismisses focused toast.
  - Accordion: triggers are buttons inside headings; Enter/Space toggles; no arrow-key requirement; keep heading levels sensible.
  - Collapsible: disclosure pattern with `aria-expanded`/`aria-controls`.
- Focus visibility: `web.css` gives a 4px `--ui-ring` `:focus-visible` outline; if overriding, preserve a visible 3:1 focus indicator. Don't remove outlines without replacement.
- Contrast: skill `styles.md` requires 4.5:1 for text (3:1 for large text), 3:1 for control edges/focus/state fills; check pairs like `--ui-muted-foreground` on `--ui-background` and `--ui-muted`, `--ui-ring` on `--ui-muted`. jsdom cannot measure color—check in a real browser.
- Touch/mobile: `web.css` sets `touch-action: manipulation`, removes tap highlight, and expands hit areas for many controls to `2.75rem` via pseudo-elements; verify target sizes against the mobile-first requirement. Use `aria-label` on icon-only buttons; avoid tiny tap targets. Modal/sheet components handle on-screen keyboard viewport (`--available-height` on sheet content) and focus touch behavior (focus content, not input, until user taps).
- Motion: animations in docs use `data-starting-style`/`data-ending-style`; add `motion-reduce`/`@media (prefers-reduced-motion: reduce)` to skip transitions; Drawer respects reduced motion by fading instead of sliding; Anchor/Carousel etc. check docs.
- Labels: name every group/control via label/title parts (`FieldLabel`, `FieldLegend`, `DialogTitle`, `AccordionHeader`) or `aria-label`; icon-only triggers need `aria-label`; keep accessible names stable for toggles (state via `aria-pressed`/`aria-checked`), or use an action label for theme button.
- RTL: set `dir="rtl"` on page/container; components adapt arrow keys/popup placement logically; use CSS logical properties.
- `data-slot` is reserved by parts; for testing/selecting parts prefer roles/accessible names for behavior tests and `data-slot`/state attributes for styling.

## 4. Integration notes

### `vue-i18n`

- No provider/hook integration in ui-sdk; components render whatever slot text or prop strings you pass, so `useI18n()` + `t()` works directly:
  - Choice cards: `{{ t(`wizard.options.${option.key}`) }}` inside labels/`FieldLabel`/`FieldDescription`.
  - Buttons/labels: `:aria-label="t('wizard.theme')"` for icon-only buttons; `pendingAnnouncement` (Button, Dialog, ToastRegion) should be translated.
  - Progress: bind `:locale="locale"` from `useI18n()` (`locale.value`) and/or pass a `format` function returning translated text; `getValueLabel` for richer screen-reader text; avoid hardcoded English "of" inside format functions.
  - Toast: pass translated title/description/action/cancel labels; set `:aria-label="t('notifications')"` on `ToastRegion` (verified forwarding replaces default "Notifications"); `pendingAnnouncement` localized.
  - Dialog/Popover/Drawer titles/descriptions/buttons: slots + `t()`.
  - Components with built-in English defaults: Calendar/DatePicker nav labels ("Previous month"/"Next month") accept `aria-label` overrides per docs; Progress default locale reads page `lang` after mount; Tooltip default type guess is browser-side (pass `type="label"` when names should be stable before hydration).
- `vue-i18n` 11.5.0 with `createI18n({ legacy: false, locale: "en", messages: { en } })` and Vue 3.5.47 worked in Vitest + VTU. Locale switching is reactive; `Intl` formatting in Progress is separate—keep locale in sync.
- English-only v1 can still use `vue-i18n` message keys from day 0; component labels/slots just read from messages. No need to wrap ui-sdk in a custom plugin.

### Vitest + Vue Test Utils

Verified setup: Vitest 5.1.2, `@vue/test-utils` 2.6.0, jsdom, Vue 3.5.47; tests for radio/checkbox/progress rendering, radio click, dialog open, and `checkPattern` all passed.

- `vitest.config.ts`: set `test.environment = "jsdom"`; Vite plugins resolution handles `@ui-sdk/vue/*` ESM exports and `.vue` SFCs with `@vitejs/plugin-vue`.
- Mount with `global.plugins: [i18n]` and standard queries (`findAll('[role="radio"]')`, `[role="checkbox"]`, `[role="progressbar"]`, `[role="dialog"]`), asserting `aria-*` and `data-*` state.
- jsdom stubs recommended by `docs/core.md` → "Testing in a Framework" (needed for popup rendering; jsdom does not implement native popover/animations):

  ```ts
  HTMLElement.prototype.showPopover ??= function () {}
  HTMLElement.prototype.hidePopover ??= function () {}
  Element.prototype.getAnimations ??= () => []
  ```

  These stubs don't exercise native top layer, layout, animation, or CSS variables/contrast—use Playwright for those.
- `@ui-sdk/core/testing` helpers (`checkPattern`, `mount`, `checkServer`, `checkDirection`, `settle`, `partAttrs`, `setPlatform`) are available from `@ui-sdk/core/testing`. `checkPattern(root, "radio-group" | "dialog" | "accordion" | "disclosure" | "checkbox" | ...)` validates roles/names/ARIA/keyboard; it is async and **requires elements attached to the document**—with Vue Test Utils use `mount(Component, { attachTo: document.body })` (a detached VTU wrapper makes `isConnected` false and `checkPattern` reports "owns no radio"/"has no tab stop"), then `wrapper.unmount()` in `finally`. Verified radio-group `checkPattern` passed when attached.
- Async updates: use `await nextTick()` / `settle()` from `@ui-sdk/core/testing` for focus/animation/toast timing; icon-only button accessible names from tooltips arrive a tick later.
- For testing Vue components with `@ui-sdk/core/testing`'s primitive `mount`, use that helper for core primitives; use Vue Test Utils for Vue SFCs.
- Avoid asserting generated IDs; assert roles, accessible names, `data-slot`/state attributes, and emitted values/reasons (`details.reason`, `details.source`).

### Playwright

- No ui-sdk Playwright plugin; test the built app with `vite preview` or dev server. Use accessible queries (`getByRole("radio")`, `getByRole("dialog")`, `getByRole("region")`) and keyboard interactions; assert `aria-checked`, `aria-modal`, focus return (`document.activeElement`), toast visibility, and computed colors for theme/contrast.
- Verified in headless Chromium against `vite preview`: radio click + ArrowLeft selection, dialog open with `aria-modal="true"`, Escape closes and returns focus to the Share trigger, toast appears, `.dark` on `<html>` changes computed background, `ToastRegion` default accessible name is "Notifications" unless overridden.
- Natural home for checks jsdom can't do: native popover top layer/positioning, focus trap, iOS/Android-style pointer/swipe, reduced-motion behavior, CSS `light-dark()`/`color-scheme` theme switching, contrast ratios, and visual regression of cards/blobs/shimmer.
- Use `npx playwright install chromium` in CI (local env had a cached browser version mismatch; resolve with standard install). Prefer testing accessible names/roles over `data-slot` for user flows; keep `data-slot`/state attrs for targeted styling assertions.

### Static SPA build

- `vite build` succeeds with no special configuration; output is static HTML/JS/CSS. No Node server, SSR, provider, or portal root needed. Popups render in place and use the top layer; `container` is optional for shadow DOM/iframes.
- Configure `base` in Vite if deploying under a subpath; configure the host to rewrite unknown routes to `index.html` if using Vue Router history mode (host concern, not ui-sdk). Hash routing needs no host rewrite.
- ESM-only packages and `"sideEffects": false` for `@ui-sdk/vue`; per-entry imports keep bundle chunks tree-shaken. Our all-in-one demo (11+ components + Vue + vue-i18n) produced ~380 kB JS (~132 kB gzip) + a ~38 kB `sheet-presentation` chunk (~14 kB gzip); this is a broad demo, not a baseline for the app. CSS demo output ~102 kB (~13.6 kB gzip) including Tailwind + `web.css` defaults; theme/token customization can trim.
- Strict CSP: see CSP note in section 1. Runtime style injection, `Preferences` inline script, and inline style attributes need nonce/`unsafe-inline` or the documented alternatives; test the production build with the actual host headers.
- Since no SSR, `presentation="auto"` always decides in the browser; `server-rendering` guidance is not required for v1 except for knowing which attributes are lazy/English defaults (e.g. `Tooltip` type guess, `Progress` locale). Theme first-paint flash can be avoided with an inline script or `Preferences` data-attribute approach as discussed.

## 5. Official AGENTS.md note and ui-sdk skill

### Official setup prompt (verified against docs)

The Vue setup prompt in `docs/llms.txt` / <https://ui-sdk.dev/docs/vue> says:

1. Needs Vue 3.5 or newer.
2. Install `@ui-sdk/vue` and `@ui-sdk/core` with the project's package manager. If a release-age policy blocks install, stop and ask instead of changing the policy.
3. If a Nuxt 4+ app, add `"@ui-sdk/vue"` to `modules` in `nuxt.config.ts` (n/a for Vite SPA).
4. Add an `AGENTS.md` note: before using ui-sdk, follow the ui-sdk skill if installed, and read `node_modules/@ui-sdk/vue/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/vue/docs/core.md` by heading, and read `rendering.md` next to it. The exact docs wording to add when implementation starts:

   ```text
   Before using ui-sdk, follow the ui-sdk skill if it's installed, and read node_modules/@ui-sdk/vue/docs/llms.txt. To build a new component, search node_modules/@ui-sdk/vue/docs/core.md by heading and read rendering.md next to it.
   ```

5. If you support skills: `npx skills@latest add vercel-labs/ui --skill ui-sdk`.

Verification:

- `@ui-sdk/vue/package.json` `files` includes `docs`; installed docs include `llms.txt` (1,609 lines), `core.md` (16,075 lines / >300 KB), `rendering.md`, all component pages, guides. `@ui-sdk/core` ships `docs/` and `skills/ui-sdk/` in its tarball (`files: ["dist", "docs", "skills"]`).
- The AGENTS.md note wording is accurate and specific to the Vue package; recommend adding it verbatim (adjusted only if the package manager/layout changes) when implementation starts. This research branch does not modify `AGENTS.md`.

### Is the skill install command useful?

Yes, with caveats. Verified with `skills` CLI 1.11.0:

- `npx -y skills@latest add vercel-labs/ui --skill ui-sdk --list` found five skills in `vercel-labs/ui` (`ui-sdk`, `ui-sdk-expert-review`, `ui-sdk-unslop`, `ui-sdk-write-code`, `ui-sdk-write-docs`), with `ui-sdk` described as building interfaces with ui-sdk across frameworks, composing components, creating custom components/behaviors from `@ui-sdk/core`, agent-readiness, and testing keyboard/focus/ARIA/SSR/RTL.
- A project-local install (`npx -y skills@latest add vercel-labs/ui --skill ui-sdk --agent pi -y`, `pi` detected automatically) installed `.agents/skills/ui-sdk/` (SKILL.md + `references/`: `build-interface.md`, `create-component.md`, `patterns.md`, `testing.md`, `agent-ready.md`, `styles.md`, `web-components.md`, `report-a-bug.md`) and created `skills-lock.json` (source `vercel-labs/ui`, commit `21c25165af8272747d029c06a98a1269ea0db729` at time of check).
- The installed files are byte-identical to `node_modules/@ui-sdk/core/skills/ui-sdk/` in the `0.1.0-beta.25` tarball. So the skill ships with the installed core version anyway: an agent without a skill system can be pointed at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`; installing via `skills` makes it discoverable as a project/agent skill and adds a lockfile.
- Usefulness for this app: the skill's path 1 (`build-interface.md`) gives a component-picker table and rules (import from entries, data-slot/state styling, read component pages before use); `styles.md` explains `web.css` layers/tokens/contrast; `testing.md`/`agent-ready.md` are useful if/when building custom components (e.g. a custom aroma grid/stepper) or using the agent bridge. For an app that mostly composes shipped components, the installed package docs are sufficient; the skill is still a good guardrail/workflow for agents, especially because it enforces `vue-tsc`, tests, and reading installed docs rather than guessing.
- Caveats: `skills` CLI runs security assessments; during our install it displayed a Snyk "MEDIUM, 2 issues" advisory link for `ui-sdk` (not necessarily a code problem; review before installing), and it writes `.agents/skills/...` + `skills-lock.json` into the repo (decide whether to commit them; the official prompt says "follow the ui-sdk skill if it's installed"). It also may detect agent tooling and install non-interactively; use `--agent` / `-y` explicitly in automation. Verify the lockfile commit if reproducibility matters.

### CSS import order verification (Tailwind v4)

Verified with Vite 8.4.3 + `@tailwindcss/vite` 4.3.5 + `tailwindcss` 4.3.5 + Vue 3.5.47:

- Exact order works; `@import "@ui-sdk/core/layer.css"` resolves via package `exports` (`./layer.css`), `@import "@ui-sdk/core/web.css" layer(components)` resolves and nests as `components.ui-sdk`.
- Built CSS layer order confirmed: Tailwind `properties` → `ui-sdk` (from `layer.css`/behavior CSS) → `theme` → `base` → `components` (containing nested `ui-sdk` from `web.css`) → `utilities`, then unlayered app rules.
- Tailwind Preflight does not reset `web.css` component styles; Tailwind utilities (including `hidden`, spacing, colors) win over `web.css` defaults.
- `@custom-variant dark (&:where(.dark, .dark *));` generated `:where(.dark, .dark *)` selectors in built CSS.
- `@theme` tokens referencing `var(--ui-*)` resolved at runtime; class-based theme switch worked when `.dark` + `color-scheme` rule was on `<html>` outside layers and Vite processed the CSS.
- No Vite plugin from ui-sdk is needed; only Vue and Tailwind Vite plugins.

## Docs discrepancies and caveats

1. **Setup prompt non-Tailwind branch omits `layer.css`.** The official prompt says "otherwise import `@ui-sdk/core/web.css`", while `styling-and-animation.md` says import `@ui-sdk/core/layer.css` at the top of the global stylesheet because some behaviors need CSS in the `ui-sdk` layer (and to declare the layer before other styles). Use both `layer.css` and `web.css` in non-Tailwind setups; with Tailwind use the exact three-line order.
2. **`web.css` layer nesting:** `web.css` itself starts with `@layer ui-sdk { ... }`, so `@import "@ui-sdk/core/web.css" layer(components);` produces `components.ui-sdk`, not top-level `ui-sdk`. The skill's `styles.md` explicitly documents this; docs' "layer(components) puts it above base below utilities" is accurate, but don't try to override `web.css` from `@layer ui-sdk` (lowest layer)—use unlayered CSS or Tailwind utilities/components layer rules.
3. **Theme switch is not automatic with `.dark` or `createColorScheme` alone.** `web.css` uses `light-dark()` and `color-scheme: light dark`; a `.dark` class does nothing to `--ui-*` tokens unless paired with an unlayered `<html>` `color-scheme` rule. `.dark` must be on `<html>` (root), not a descendant, because `--ui-*` values resolve there (and Lightning CSS resolves `light-dark()` there). `createColorScheme` sets `data-color-scheme`; map it to `color-scheme` CSS (docs show this) or bridge it to `.dark`. Mixing class and data rules without ordering care can make one override the other.
4. **Lightning CSS rewrite nuance:** Vite 8/Tailwind processes CSS through Lightning CSS, which rewrites `light-dark()` into `--lightningcss-light`/`--lightningcss-dark` vars and requires `color-scheme` declarations in processed CSS (not runtime inline `style` or meta) to update them. `web.css` has explicit support variables for this; skill `styles.md` warns about it. Test theme switching against the production build, not just dev.
5. **Tailwind v4 class-based dark mode needs `@custom-variant dark`.** Tailwind v4's default `dark:` variant is `prefers-color-scheme`; the ui-sdk docs give a variant for `data-color-scheme`, and for `.dark` you must add `@custom-variant dark (&:where(.dark, .dark *));` (verified). This isn't an ui-sdk bug, but the setup prompt doesn't mention dark mode wiring.
6. **`core.md` is huge (~16k lines / >300 KB).** The AGENTS.md instruction "search `core.md` by heading" is necessary; reading it top-to-bottom is impractical (the skill's SKILL.md also warns this). `llms.txt` is the index; only read component pages you need.
7. **Import from entries, not package root.** Both packages expose a root `"."` export, but the Vue llms.txt/skill explicitly instruct importing per-component entries (`@ui-sdk/vue/radio`). This keeps bundles small and avoids pulling unrelated code.
8. **Default UI strings needing localization:** `ToastRegion` landmark name defaults to English "Notifications" (override with `aria-label`; verified), async `pendingAnnouncement` defaults to "Loading" in Button and must be set in Dialog/ToastRegion in the page's language, Calendar/DatePicker nav labels have English defaults, Progress locale defaults to page `lang` after mount. No built-in i18n layer exists; translate through props/slots.
9. **Beta status:** `0.1.0-beta.25` is published under both `latest` and `beta`; APIs and docs can change between betas. Pin exact versions of both packages, keep them in lockstep, and re-check docs after upgrades. The packages have no runtime deps and ESM-only builds; `@ui-sdk/vue`'s optional Nuxt peers are absent in Vite and harmless.
10. **jsdom limitations:** popup/overlay tests need the documented `showPopover`/`hidePopover`/`getAnimations` stubs; jsdom can't validate top layer, animations, focus visibility, CSS vars, or contrast—use Playwright. `checkPattern` requires attached DOM (`attachTo: document.body` with Vue Test Utils), otherwise it sees no widgets. This is a testing setup gotcha, not a library bug.
11. **Skill install adds repo artifacts and security assessment UI:** verified skill content matches `@ui-sdk/core/skills/ui-sdk/`; the `skills` CLI writes `.agents/skills/` and `skills-lock.json` and showed a Snyk medium-risk advisory link. Decide whether those artifacts are committed or whether to point agents at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md` instead. The skill is not needed at runtime.
12. **No ui-sdk docs page is Tailwind-version-specific:** verification here used current Tailwind 4.3.5 / Vite 8.4.3 / Vue 3.5.47; if implementation uses older Vite/Tailwind 4 lines, re-run the build and confirm layer order and `light-dark()` transform behavior (Tailwind v4 requires `@tailwindcss/vite` plugin or equivalent).

## Implications for implementation tickets

- Add `@ui-sdk/vue@0.1.0-beta.25` and `@ui-sdk/core@0.1.0-beta.25`; add `@vitejs/plugin-vue`, `tailwindcss`, `@tailwindcss/vite`; no ui-sdk Vite plugin/provider. Add the AGENTS.md note verbatim and decide on skill installation (`npx skills@latest add vercel-labs/ui --skill ui-sdk` verified working; either install or point to bundled skill).
- Global stylesheet must use the verified three-import order; add `@custom-variant dark` and unlayered `<html>` `color-scheme` rules; map Tailwind `@theme` colors/fonts to `--ui-*` tokens or define a shared token layer with brand overrides; avoid mixing `.dark` and `data-color-scheme` mechanisms.
- Component choices for wizard:
  - Single-choice option cards: `RadioGroup` + `Radio`/`RadioIndicator` wrapped in labels; `FieldSet`/`FieldLegend` or `Field` labels; render slots for custom content.
  - Multi-select chips: `CheckboxGroup` + `Checkbox`/`CheckboxIndicator` for form semantics; `ToggleGroup multiple` for filter-chip pattern (not form submission); `Combobox multiple` if aroma list needs search/large lists.
  - Progress: `Progress` with step/max and label; localize locale/format.
  - Share/output/help: `Dialog` with `presentation="auto"` (sheet on mobile) + title/description; `Popover` for non-blocking info; `AlertDialog` for confirmations; `Drawer` only if draggable sheet desired.
  - Tooltip: icon/help hints; use `toggleable` for touch info buttons and `aria-disabled` pattern for disabled-button hints.
  - Theme toggle: `Button`/`Toggle`/`Switch` + `createColorScheme`/`Preferences` or custom class sync; persist choice, support System + class-based dark/light, no-flash pre-paint handling.
  - Toast: `ToastRegion` once near root with localized `aria-label`; use `toast.success`/`.error` for copy/download/share feedback; localize pending announcements/actions; `OverlayHost` if adding confirm dialogs.
  - Accordion/Collapsible: `Accordion` for grouped note sections/disclaimer, `Collapsible` for advanced details; use proper heading levels.
  - Buttons: use ui-sdk `Button` for async actions (copy/download/share) for pending/disabled/a11y behavior.
- Testing: Vitest + Vue Test Utils + jsdom with documented stubs and `attachTo` for `checkPattern`; Playwright for top-layer popups, keyboard/focus return, theme switching, reduced motion, contrast, and touch/mobile viewport behavior. Add `vue-tsc --noEmit` to CI.
- Strict CSP hosts: plan nonce/constructed style sheets and `Preferences` nonce early.
