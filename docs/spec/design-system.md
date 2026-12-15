# v1 design system and theme

This spec locks the v1 visual tokens, theme wiring, typography, layout, motion, and component styling. It implements the visual obligations in `docs/spec/flow.md` (#207, #212) and the note presentation in `docs/spec/note-generation.md` (#208). Exact module layout, theme bootstrap code, and CI checks belong to `docs/spec/architecture.md` (#210); homepage copy and hint copy are separate content deliverables.

Primary sources: the `/backup` branch homepage (rose/amber palette, Playfair Display + Public Sans, gradient accents, soft blobs, card shimmer) and the settled prototypes: `prototype/wizard-flow` (chrome and progress), `prototype/auto-advance` commit `3a643e4` (B1 choice and slide motion), and `prototype/aroma-picker` (wheel, chips, sheets). The `/backup` page is a reference to refine, not a layout to copy. The prototypes are throwaway code; their harness chrome, fake phone frame, and stub content are not product requirements.

## Visual direction

The product is warm, editorial, and restrained: cream and stone neutrals, a muted rose primary, an amber accent, serif display titles over sans body text, and light decoration (gradient accent, soft blobs, card shimmer) reserved for Home.

Refinements over the `/backup` homepage:

- Every text and control pair meets WCAG AA. The backup's rose-500/amber-500 gradient stops (amber-500 is 2.2:1 on cream) and its `stone-200` card borders (1.4:1) fail, so the tokens below use deeper rose/amber for text and a separate, stronger control border token.
- Fonts are self-hosted. v1 makes no third-party network request at runtime, matching the "nothing leaves your device" promise.
- Motion is opt-out by default. The backup animates its blobs and shimmer unconditionally; v1 stops all decorative and navigation motion under `prefers-reduced-motion: reduce`.
- Blobs, shimmer, and gradient text appear on Home only. Wizard, Results, sheets, and dialogs use solid surfaces and tokens only.
- The backup's fake browser-window chrome dots on the preview card are dropped.
- Content that contradicts v1 scope is dropped: the body/method name and level badge in the hero, and the four-profile section with its profile samples (v1 ships one default Note profile). Home shows one example Tasting note card instead.

## Theme strategy

- **Class strategy.** Dark mode is the `.dark` class on `<html>`. It drives Tailwind's `dark:` variant (`@custom-variant dark (&:where(.dark, .dark *));`) and the few dark-only numeric tokens (wheel fill opacities, shimmer opacity). Never put `.dark` on `<body>` or on a section.
- **Preference state and persistence.** One `createColorScheme({ global: true, storage: createLocalStorage("wtn-theme") })` from `@ui-sdk/core`, created once in a module outside any component. Values are `system` (default), `light`, and `dark`. The choice persists in `localStorage` under the key `wtn-theme` as the raw value string, syncs across tabs through ui-sdk storage, and follows `prefers-color-scheme` while set to `system`.
- **Pre-paint.** Pass the scheme to `<Preferences :preferences="[colorScheme]" :nonce="...">` at the app root, as flow #207 requires. Its inline script writes `data-color-scheme` onto `<html>` before first paint. `data-color-scheme` maps to the CSS `color-scheme` property below, so `light-dark()` values, `--ui-*` tokens, and `--color-*` tokens resolve correctly on the first frame with no theme flash.
- **Class bridge.** The app shell mirrors `resolved` onto the `.dark` class so Tailwind `dark:` utilities and dark-only numeric tokens agree with the preference. `data-color-scheme` stays the source for `color-scheme` and `light-dark()`; never set `color-scheme` on `.dark`, never add `[data-color-scheme]` rules after the `color-scheme` mapping, and never set `color-scheme` through an inline style, a meta tag, or a second `:root` rule. Lightning CSS rewrites `light-dark()` at build time and only stylesheet `color-scheme` rules update it.
- **Toggle control.** A 44px icon button on Home, the wizard header, and Results (flow #207). Toggling sets an explicit `light` or `dark` value from the current `resolved` value (`colorScheme.set(next, { reason: "toggle-press", event })`); the app stays on `system` until the first toggle. The accessible name is action-oriented and localized (`Switch to dark theme` / `Switch to light theme` via vue-i18n). The sun/moon glyph is a 20px inline SVG with `aria-hidden="true"`.
- **Strict CSP.** Pass the page nonce to `Preferences`, and configure Vite's `html.cspNonce` if the host sends a strict `style-src` policy (research #203). Do not use a nonce-less inline theme script; `Preferences` is the only pre-paint script.

```ts
// theme.ts: one instance shared by the app
import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const colorScheme = createColorScheme({
  global: true,
  storage: createLocalStorage("wtn-theme"),
})
```

```vue
<!-- App.vue: class bridge and pre-paint attribute -->
<script setup lang="ts">
import { watchEffect } from "vue"
import { Preferences, usePreference } from "@ui-sdk/vue/preferences"
import { RouterView } from "vue-router"
import { colorScheme } from "./theme"

const scheme = usePreference(colorScheme)
watchEffect(() => {
  document.documentElement.classList.toggle(
    "dark",
    scheme.value.resolved === "dark",
  )
})
</script>

<template>
  <Preferences :preferences="[colorScheme]" :nonce="nonce">
    <RouterView />
  </Preferences>
</template>
```

## Global stylesheet and token wiring

One global stylesheet, imported once from the app entry. The first three lines are the verified Tailwind v4 order from research #203 and must not be reordered. `layer.css` stays in the global stylesheet, never in a component `<style>` block.

```css
/* src/style.css */
@import "@ui-sdk/core/layer.css";
@import "tailwindcss";
@import "@ui-sdk/core/web.css" layer(components);

@custom-variant dark (&:where(.dark, .dark *));

/* Unlayered: must beat web.css defaults and be processed into color-scheme variables. */
:root,
[data-color-scheme="system"] {
  color-scheme: light dark;
}
[data-color-scheme="light"] {
  color-scheme: light;
}
[data-color-scheme="dark"] {
  color-scheme: dark;
}

/* Unlayered: web.css declares --ui-* in :where(:root, :host) inside a layer, so these win. */
:root {
  --ui-background: light-dark(#fffaf6, #1b1512);
  --ui-foreground: light-dark(#2b1d17, #f5ede7);
  --ui-muted: light-dark(#f4eae3, #2e2521);
  --ui-muted-foreground: light-dark(#745f54, #b9a79c);
  --ui-border: light-dark(#e6d7cd, #3c302a);
  --ui-input: light-dark(#8f7a6e, #8a766a);
  --ui-primary: light-dark(#b84a66, #d06a82);
  --ui-primary-foreground: light-dark(#ffffff, #1b1512);
  --ui-destructive: light-dark(#b3261e, #f2a59a);
  --ui-ring: light-dark(#2f6fed, #8fb4ff);
  --ui-ring-border: var(--ui-ring);
  --ui-overlay: light-dark(rgb(30 18 14 / 0.45), rgb(0 0 0 / 0.6));
  --ui-shadow: light-dark(rgb(40 20 15 / 0.18), rgb(0 0 0 / 0.5));
  --ui-radius: 0.875rem;
  --ui-spacing: 0.25rem;
  --ui-font-size: 0.875rem;
  --ui-line-height: 1.5;
  --ui-font-sans:
    "Public Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    sans-serif;
  --ui-font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;

  /* app tokens that are not Tailwind theme values */
  --primary-hover: light-dark(#a83a57, #de7d94);
  --track: light-dark(#eadbd1, #3a2f2a);
  --shadow-card-color: light-dark(rgb(40 20 15 / 0.06), rgb(0 0 0 / 0.35));
  --motion-fast: 150ms;
  --motion-press: 120ms;
  --motion-choice: 450ms;
  --motion-screen: 550ms;
  --motion-progress: 250ms;
  --motion-sheet: 280ms;
  --motion-scrim: 220ms;
  --motion-blob-a: 10s;
  --motion-blob-b: 13s;
  --motion-shimmer: 6s;

  /* wheel fill opacities; .dark raises them over dark surfaces */
  --wedge-rest: 0.22;
  --wedge-picked: 0.5;
  --wedge-active: 0.66;
  --shimmer-opacity: 0.5;
}

:root.dark {
  --wedge-rest: 0.3;
  --wedge-picked: 0.6;
  --wedge-active: 0.75;
  --shimmer-opacity: 0.35;
}

/* static: every token is emitted, including ones only referenced from plain CSS and keyframes */
@theme static {
  --font-display: "Playfair Display", Georgia, "Times New Roman", serif;
  --font-sans: var(--ui-font-sans);

  /* semantic colours: Tailwind utilities and ui-sdk parts share these values */
  --color-background: var(--ui-background);
  --color-foreground: var(--ui-foreground);
  --color-surface: light-dark(#ffffff, #241c18);
  --color-muted: var(--ui-muted);
  --color-muted-foreground: var(--ui-muted-foreground);
  --color-border: var(--ui-border);
  --color-input: var(--ui-input);
  --color-primary: var(--ui-primary);
  --color-primary-foreground: var(--ui-primary-foreground);
  --color-primary-hover: var(--primary-hover);
  --color-accent: light-dark(#9a4d08, #e8a655);
  --color-destructive: var(--ui-destructive);
  --color-ring: var(--ui-ring);
  --color-track: var(--track);

  /* wine colour swatches (theme-independent; visual identity only) */
  --color-wine-white-lemon-green: #cfdc74;
  --color-wine-white-lemon: #e8de6b;
  --color-wine-white-gold: #e2bc4f;
  --color-wine-white-amber: #c78a34;
  --color-wine-white-brown: #8a5a2f;
  --color-wine-rose-pink: #f4a7b9;
  --color-wine-rose-pink-orange: #f29b7f;
  --color-wine-rose-orange: #e58a4f;
  --color-wine-red-purple: #7a2e5f;
  --color-wine-red-ruby: #a31f3f;
  --color-wine-red-garnet: #8c2130;
  --color-wine-red-tawny: #b25d2e;
  --color-wine-red-brown: #7a4b2c;

  /* cluster palette for wheel wedges and chip dots */
  --color-cluster-floral: #9b59b6;
  --color-cluster-green-fruit: #4f8f45;
  --color-cluster-citrus-fruit: #b7950b;
  --color-cluster-stone-fruit: #d2691e;
  --color-cluster-tropical-fruit: #1e8f6a;
  --color-cluster-red-fruit: #c0392b;
  --color-cluster-black-fruit: #6c3483;
  --color-cluster-herbaceous: #6b8e23;
  --color-cluster-herbal: #148f77;
  --color-cluster-spice: #8d5b3f;
  --color-cluster-ripeness: #a04000;
  --color-cluster-other: #6e7b7f;
  --color-cluster-yeast: #c49a6c;
  --color-cluster-malolactic: #c9a227;
  --color-cluster-oak: #8b5a2b;
  --color-cluster-tert-red: #7b3f61;
  --color-cluster-tert-white: #b9962a;
  --color-cluster-tert-oxidised: #a8762a;

  /* type scale */
  --text-caption: 0.75rem;
  --text-caption--line-height: 1.35;
  --text-body: 0.875rem;
  --text-body--line-height: 1.5;
  --text-lead: 1rem;
  --text-lead--line-height: 1.55;
  --text-title: 1.5rem;
  --text-title--line-height: 1.15;
  --text-subtitle: 1.25rem;
  --text-subtitle--line-height: 1.2;
  --text-heading: clamp(1.875rem, 3vw + 1rem, 3rem);
  --text-heading--line-height: 1.12;
  --text-display: clamp(2.125rem, 6vw + 0.5rem, 3.5rem);
  --text-display--line-height: 1.05;

  --tracking-eyebrow: 0.07em;

  --radius-control: 0.625rem;
  --radius-card: 0.875rem;
  --radius-overlay: 1.25rem;

  --shadow-card: 0 8px 24px var(--shadow-card-color);
  --shadow-sheet: 0 -12px 30px
    light-dark(rgb(40 20 15 / 0.24), rgb(0 0 0 / 0.5));
  --shadow-pop: 0 18px 50px light-dark(rgb(30 15 11 / 0.3), rgb(0 0 0 / 0.55));

  --ease-slide: cubic-bezier(0.22, 0.9, 0.3, 1);
  --ease-pop: cubic-bezier(0, 0, 0.58, 1);
}
```

Rules:

- Tailwind `--color-*` tokens alias `--ui-*` values where both systems need the same colour, so `bg-background`/`text-foreground` and ui-sdk parts change together. Do not define a second palette.
- `--ui-*` overrides stay unlayered. `@theme` emits into the `theme` layer, which sits below `components` where `web.css` lives, so `--ui-*` declared in `@theme` would lose.
- Never set `--ui-*` or `color-scheme` in a component `<style>` block or an inline style.
- `--color-wine-*` and `--color-cluster-*` are theme-independent fills. Swatches and dots stay the same in both themes; contrast comes from their ring or border, not from the fill.
- `--shadow-sheet`/`--shadow-pop` use `light-dark()` directly in the shadow value; this is valid CSS and is rewritten with the rest of the file.

## Colour tokens

All pairs below were checked against WCAG 2.1: 4.5:1 minimum for body text (large text 3:1), 3:1 minimum for control boundaries, focus indicators, and state fills.

| Semantic token                                   | Light     | Dark      | Role                                                                                          | Checked pairs                                                                       |
| ------------------------------------------------ | --------- | --------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `--ui-background` / `background`                 | `#fffaf6` | `#1b1512` | App and screen background                                                                     | foreground 15.7:1 / 15.6:1                                                          |
| `--color-surface` / `surface`                    | `#ffffff` | `#241c18` | Cards, option cards, sheets, chips                                                            | foreground 16.3:1 / 14.5:1                                                          |
| `--ui-foreground` / `foreground`                 | `#2b1d17` | `#f5ede7` | Primary text, labels, icons                                                                   | every surface above                                                                 |
| `--ui-muted` / `muted`                           | `#f4eae3` | `#2e2521` | Muted fills, tracks, selected tint base                                                       | muted-foreground 5.05:1 / 6.47:1                                                    |
| `--ui-muted-foreground` / `muted-foreground`     | `#745f54` | `#b9a79c` | Hints, cues, captions, placeholder, legal text                                                | on background 5.78:1 / 7.8:1; on surface 5.99:1 / 7.23:1; on muted 5.05:1 / 6.47:1  |
| `--ui-border` / `border`                         | `#e6d7cd` | `#3c302a` | Decorative dividers and card edges only                                                       | not a control boundary                                                              |
| `--ui-input` / `input`                           | `#8f7a6e` | `#8a766a` | Tap-target boundaries: ghost buttons, chips, inputs, selected summary, empty progress markers | on background 3.91:1 / 4.2:1; on surface 4.06:1 / 3.89:1; on muted 3.42:1 / 3.48:1  |
| `--ui-primary` / `primary`                       | `#b84a66` | `#d06a82` | Accent: primary buttons, selected borders, progress fill, eyebrows, note section headings     | on background 4.81:1 / 5.22:1; on surface 4.99:1 / 4.84:1                           |
| `--ui-primary-foreground` / `primary-foreground` | `#ffffff` | `#1b1512` | Text and icons on primary                                                                     | 4.99:1 / 5.22:1                                                                     |
| `--color-primary-hover` / `primary-hover`        | `#a83a57` | `#de7d94` | Primary button hover and pressed                                                              | foreground on it 6.16:1 / 6.42:1                                                    |
| `--color-accent` / `accent`                      | `#9a4d08` | `#e8a655` | Amber accent text and gradient end stop                                                       | on background 5.89:1 / 8.62:1; on surface 6.11:1 / 7.99:1; on muted 5.15:1 / 7.14:1 |
| `--ui-destructive` / `destructive`               | `#b3261e` | `#f2a59a` | Error text, invalid borders                                                                   | on background 6.31:1 / 9.14:1; on surface 6.54:1 / 8.47:1                           |
| `--ui-ring` / `ring`                             | `#2f6fed` | `#8fb4ff` | Focus indicator; also `--ui-ring-border`                                                      | on background 4.39:1 / 8.72:1; on surface 4.55:1 / 7.23:1; on muted 3.84:1 / 7.23:1 |
| `--color-track` / `track`                        | `#eadbd1` | `#3a2f2a` | Progress segment tracks                                                                       | fill vs track 3.69:1 / 3.74:1                                                       |

Rules:

- Primary-coloured text (eyebrows, note section headings) sits only on `background` or `surface`. `primary` on `muted` (4.21:1 light, 4.32:1 dark) and on the selected tint (4.43:1 light, 4.32:1 dark) fails AA, so selected labels and muted-area text use `foreground` or `muted-foreground`.
- Tap targets whose shape is not already clear from their label or glyph get a boundary at 3:1: ghost buttons, chips, inputs, and the selected summary use `--ui-input`; icon buttons and text buttons have no border and rely on their glyph or label. Option and descriptor cards keep the softer `--ui-border` edge because the label identifies the card; their selected state moves the edge to `--ui-primary` (≥3:1). Decorative dividers use `--ui-border`.
- `--ui-overlay` (scrim): light `rgb(30 18 14 / 0.45)`, dark `rgb(0 0 0 / 0.6)`.
- Wine colour swatches use the `--color-wine-<colour>-<option>` tokens with a 1px ring: `rgb(0 0 0 / 0.14)` in light, `rgb(255 255 255 / 0.18)` in dark. Swatches are rendered at 18px as the leading element of the colour option card.
- Cluster palette: the 18 `--color-cluster-*` tokens drive wheel wedges (fill with `--wedge-*` opacities), 12px cluster dots in cluster sheet headers, and 10px chip dots in Review picks. Cluster colours never carry text.

## Typography

Fonts are self-hosted (for example `@fontsource-variable/playfair-display` and `@fontsource-variable/public-sans`, or bundled woff2 files) with `font-display: swap`; no Google Fonts or other third-party request at runtime. Preload the display face used above the fold.

- Display: `Playfair Display` (fallback `Georgia`, `Times New Roman`, serif) for Home hero and section headings, every screen `h1`, sheet and dialog titles, and the note classification title.
- Sans: `Public Sans` (fallback system sans) for body, option labels and cues, buttons, chips, eyebrows, progress captions, note prose, and legal text.

| Token           | Size / line height                             | Weight               | Tracking                                | Use                                                            |
| --------------- | ---------------------------------------------- | -------------------- | --------------------------------------- | -------------------------------------------------------------- |
| `text-display`  | `clamp(2.125rem, 6vw + 0.5rem, 3.5rem)` / 1.05 | 700                  | -0.02em                                 | Home hero `h1`                                                 |
| `text-heading`  | `clamp(1.875rem, 3vw + 1rem, 3rem)` / 1.12     | 600                  | -0.02em                                 | Home section `h2`                                              |
| `text-title`    | 1.5rem / 1.15                                  | 600                  | -0.01em                                 | Question `h1`, Results `h1`, sheet titles                      |
| `text-subtitle` | 1.25rem / 1.2                                  | 600                  | 0                                       | Note card classification title, confirm dialog title           |
| `text-lead`     | 1rem / 1.55                                    | 400                  | 0                                       | Home intro copy, Results note prose at ≥640px                  |
| `text-body`     | 0.875rem / 1.5                                 | 400 (600 for labels) | 0                                       | Body copy, option labels, buttons, chips, note prose on phones |
| `text-caption`  | 0.75rem / 1.35                                 | 600                  | 0 (uppercase labels `tracking-eyebrow`) | Eyebrows, progress captions, legal text, option cues, hints    |

Rules:

- Only one display-face `h1` per screen. Section headings inside the Results note card use the sans uppercase caption style, not the display face.
- Eyebrow and meta labels (`Palate · Acidity`, `Required`, `Optional`, progress caption): uppercase, `text-caption`, weight 700, `tracking-eyebrow`; `Optional` uses `muted-foreground`, `Required` and the section name use `primary`.
- Numbers in progress captions use `font-variant-numeric: tabular-nums`.
- Text inputs, if ever added, use at least 16px text so iOS Safari does not zoom on focus (see Inputs).
- Never set type below 12px. Text is not smaller than `text-caption` anywhere, including legal text.

## Layout, spacing, radii, shadows

Mobile-first rules:

- Root app: `min-height: 100dvh`, `viewport-fit=cover`. Screens scroll inside the shell; the wizard header and dock are fixed (flow #207).
- Safe areas: the wizard header pads its top with `env(safe-area-inset-top)`; the bottom dock and sheets pad with `env(safe-area-inset-bottom)`. Sheets and full-height dialogs also respect `env(safe-area-inset-top)`.
- Breakpoints: Tailwind defaults (`sm` 640px, `md` 768px, `lg` 1024px). The wizard shell also sets `container-type: inline-size`; the progress named section labels appear at a container width ≥600px (flow #207), not a viewport query.
- Content widths: wizard and Results single column `max-w-[40rem]` (640px) centred, gutters 16px on phones and 24px at ≥640px. Home `max-w-6xl` (72rem) centred, gutters 16px on phones and 24px at ≥640px.
- No device frame, phone border, or fake chrome on larger viewports: the wizard column sits directly on `--ui-background`.
- Use CSS logical properties for padding, margin, and borders (`ps-*`, `pe-*`, `border-s`) so the layout survives RTL.
- Spacing uses Tailwind's 4px base (`--spacing: 0.25rem`): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Screen body padding 16px (vertical rhythm: 8px top, 16px bottom). Option stack gap 8px. Header and dock horizontal padding 16px. Home section vertical padding 64px on phones, 96px at ≥640px.
- Touch targets: every interactive target is at least 44×44 CSS px. Icon and text buttons 44px high, primary/ghost dock buttons 48px, option cards ≥52px, descriptor cards and chips ≥44px, inputs 48px. Hit areas are achieved with padding, never by shrinking the target.

Radii and shadows:

| Token             | Value                                      | Use                                                                                                                                     |
| ----------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `rounded-control` | 10px (`--radius-control`)                  | Text buttons, compact controls, notice corners                                                                                          |
| `rounded-card`    | 14px (`--radius-card`, also `--ui-radius`) | Option cards, descriptor cards, buttons, inputs, selected summary, note card, Home cards (chips, swatches, and dots are `rounded-full`) |
| `rounded-overlay` | 20px (`--radius-overlay`)                  | Sheet top corners, confirm dialogs, full-screen sheet corners                                                                           |
| `rounded-full`    | pill                                       | Chips, icon buttons, progress segments, swatches, cluster dots                                                                          |
| `shadow-card`     | `0 8px 24px` shadow colour                 | Note card, Home cards                                                                                                                   |
| `shadow-sheet`    | `0 -12px 30px`                             | Bottom sheets                                                                                                                           |
| `shadow-pop`      | `0 18px 50px`                              | Confirm dialog, popovers                                                                                                                |

## Motion

Motion tokens and easings:

| Token                                 | Value                             | Use                                                                      |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------------------------ |
| `--motion-fast`                       | 150ms                             | Hover, colour, border, toggle transitions                                |
| `--motion-press`                      | 120ms                             | Pressed feedback scale                                                   |
| `--motion-choice`                     | 450ms                             | B1 option-card choice pop before auto-advance (flow #212; tunable token) |
| `--motion-screen`                     | 550ms                             | B1 screen slide (forward from right, Back from left)                     |
| `--motion-progress`                   | 250ms                             | Progress segment fill width                                              |
| `--motion-sheet`                      | 280ms                             | Sheet slide-up                                                           |
| `--motion-scrim`                      | 220ms                             | Scrim fade                                                               |
| `--motion-blob-a` / `--motion-blob-b` | 10s / 13s                         | Home blob drift (alternating)                                            |
| `--motion-shimmer`                    | 6s                                | Home card shimmer rotation                                               |
| `--ease-slide`                        | `cubic-bezier(0.22, 0.9, 0.3, 1)` | Screen slide, sheet slide-up                                             |
| `--ease-pop`                          | `cubic-bezier(0, 0, 0.58, 1)`     | Choice pop, scrim fade                                                   |

```css
/* Unlayered animation classes */
@keyframes choice-pop {
  0% {
    transform: scale(1);
    background: color-mix(in oklab, var(--ui-primary) 9%, var(--color-surface));
  }
  30% {
    transform: scale(0.965);
    background: color-mix(
      in oklab,
      var(--ui-primary) 16%,
      var(--color-surface)
    );
  }
  65% {
    transform: scale(1.018);
    box-shadow:
      inset 0 0 0 1px var(--ui-primary),
      0 0 0 6px color-mix(in oklab, var(--ui-primary) 22%, transparent);
  }
  100% {
    transform: scale(1);
    box-shadow: inset 0 0 0 1px var(--ui-primary);
    background: color-mix(in oklab, var(--ui-primary) 9%, var(--color-surface));
  }
}
@keyframes screen-slide-in {
  from {
    opacity: 0;
    transform: translateX(64px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes screen-slide-back {
  from {
    opacity: 0;
    transform: translateX(-64px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes sheet-slide-up {
  from {
    transform: translateY(102%);
  }
  to {
    transform: translateY(0);
  }
}
@keyframes scrim-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes blob-float {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-24px) scale(1.04);
  }
}
@keyframes blob-float-reverse {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(18px) scale(0.96);
  }
}
@keyframes shimmer-rotate {
  to {
    --gradient-angle: 360deg;
  }
}

.choice-pop {
  animation: choice-pop var(--motion-choice) var(--ease-pop) both;
}
.screen-slide-in {
  animation: screen-slide-in var(--motion-screen) var(--ease-slide) both;
}
.screen-slide-back {
  animation: screen-slide-back var(--motion-screen) var(--ease-slide) both;
}
.sheet-slide-up {
  animation: sheet-slide-up var(--motion-sheet) var(--ease-slide) both;
}
.scrim-fade-in {
  animation: scrim-fade-in var(--motion-scrim) ease both;
}
.animate-blob-float {
  animation: blob-float var(--motion-blob-a) ease-in-out infinite;
}
.animate-blob-float-reverse {
  animation: blob-float-reverse var(--motion-blob-b) ease-in-out infinite;
}

/* Reduced motion: skip the choice pop, screen slides, sheet slide, blob drift, and shimmer;
   keep focus and live-region behaviour. */
@media (prefers-reduced-motion: reduce) {
  .choice-pop,
  .screen-slide-in,
  .screen-slide-back,
  .sheet-slide-up,
  .scrim-fade-in,
  .animate-blob-float,
  .animate-blob-float-reverse,
  .card-shimmer::before {
    animation: none;
  }
  .card-shimmer::before {
    opacity: 0;
  }
  .progress-fill {
    transition: none;
  }
  html {
    scroll-behavior: auto;
  }
}
```

Rules:

- The B1 timing is 450ms choice pop then the 550ms screen slide (flow #212 allows tuning these tokens). Back slides from the left; forward slides from the right. The prune-notice state plays the choice pop but does not auto-advance.
- Motion is feedback, never the only signal. Every selected state reads from border and fill without animation (see Option card).
- Under reduced motion, steps swap instantly and the progress fill transition is disabled; focus moves to the new `h1` and the polite live region still announces position. ui-sdk ships no built-in sheet animation and no reduced-motion CSS, so the `.sheet-slide-up` and `.scrim-fade-in` classes above are the only sheet motion and the media query above is the only thing that has to turn them off.
- Only Home uses decorative motion (blobs, shimmer). Never animate blobs, shimmer, or gradient text inside wizard screens, Results, sheets, or dialogs.
- Hover-only effects never carry information. Use `@media (hover: hover)` for hover styles so touch does not stick states.

## Focus, contrast, accessibility rules

- Focus indicator: 3px solid `--ui-ring`, offset 2px, on every focusable element. One unlayered rule normalizes it over `web.css`'s default 4px outline:

  ```css
  :focus-visible {
    outline: 3px solid var(--ui-ring);
    outline-offset: 2px;
  }
  ```

  The ring colour is ≥3:1 on background, surface, and muted in both themes. On filled controls the offset keeps the ring outside the fill against the page background. Programmatically focused headings (`tabindex="-1"`, flow #207) suppress the outline because they are not keyboard reachable: `[tabindex="-1"]:focus { outline: none; }`.

- Never remove an outline without a replacement indicator of at least 3:1. Do not rely on browser default outlines.
- Selected and pressed states change border and fill, not tint alone: a `primary` border at ≥3:1 plus a 9% tint plus the choice animation. ui-sdk parts read state from `data-checked`, `data-pressed`, `data-open`, and similar attributes.
- Text contrast: 4.5:1 minimum for all text including hints, cues, placeholder, and legal text; 3:1 for large text (≥24px, or ≥18.66px bold) and for control edges, focus indicators, and state fills. Verify with a real browser (Playwright computed styles); jsdom cannot measure colour.
- Gradient accent text uses `linear-gradient(105deg, var(--ui-primary), var(--color-accent))` with `background-clip: text`. Both ends are ≥4.8:1 on `background` in both themes, so the lockup passes even at body size; use it on display or heading type only.
- All interactive targets are ≥44×44 CSS px. Icon-only buttons have an `aria-label`; toggles keep a stable accessible name and expose state through `aria-pressed`/`aria-checked` (flow #207).
- No hover-only information anywhere. Hints are inline and always visible (flow #207).
- No blinking or flashing; the shimmer is a 1px border rotation at 6s with opacity ≤0.5 and stops under reduced motion.

## Component visual specs

All components use the tokens above. Use `@ui-sdk/vue` entry imports and style parts by `data-slot` and state attributes; never override `data-slot`. `web.css` sets button/trigger/input height to `calc(var(--ui-spacing) * 8)` (32px) and Progress `min-width: 12rem`, so every ui-sdk button usage passes `h-auto min-h-11` (icon/text) or `min-h-12` (dock/primary) and Progress passes `w-full min-w-0`.

### Option cards

Single-select option cards (Classification, Appearance, Nose single fields, Palate single fields, Conclusions).

- Layout: one column, gap 8px, full width of the question body. No two-column grid in v1.
- Card: min-height 52px, padding 12px 14px, `rounded-card` (14px), 1px `border` in `--ui-border`, background `surface`, text left, gap 10px. No visible radio dot and no `RadioIndicator` (flow #212).
- Anatomy: leading 18px swatch for Appearance → Colour only (wine swatch tokens with a 1px ring); label (`text-body`, weight 600, `foreground`, line-height 1.3); optional cue below (`text-caption`, `muted-foreground`, line-height 1.35). The required/optional marker lives in the meta row, not in the card.
- States:
  - Hover (`@media (hover: hover)`): border `--ui-muted-foreground`, 150ms.
  - Selected: border `--ui-primary` plus `box-shadow: inset 0 0 0 1px var(--ui-primary)`, background `color-mix(in oklab, var(--ui-primary) 9%, var(--color-surface))`. Label stays `foreground`; cue stays `muted-foreground` (5.32:1 light, 6.46:1 dark on the tint).
  - Activating (explicit tap/click/Enter/Space/AT click): `.choice-pop` plays for `--motion-choice`, then the screen advances (flow #212). Arrow-key selection does not advance and does not play the pop.
  - Disabled (rare): opacity 0.5, default cursor.
- ui-sdk mapping: `FieldSet`, `FieldLegend`, `Field`, `FieldLabel`, `FieldDescription`, `RadioGroup`, `Radio` with an empty indicator slot (no `RadioIndicator`). The whole card is the label; focus ring sits outside the card.

### Descriptor cards, chips, and wheel

Descriptor cards (cluster sheet):

- Grid: two columns on phones, gap 8px, collapsing to one column when the viewport or labels require it (`grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr))`).
- Card: min-height 44px (typically ~56px with clue), padding 10px 12px, `rounded-card`, 1px `--ui-border`, `surface`; label `text-body` weight 600 `foreground`; clue `text-caption` `muted-foreground`.
- States: `aria-pressed="true"` from ui-sdk `Toggle` gives the same accent state as an option card (primary border, inset ring, 9% tint). Clue keeps ≥4.5:1 on the tint. No dot, no auto-advance; selection applies immediately.
- ui-sdk mapping: `ToggleGroup multiple` + `Toggle`, clue text inside the toggle content. The cluster-level hint renders under the sheet title as `muted-foreground` text.

Removable chips (Review picks sheet):

- Pill: `rounded-full`, min-height 44px, padding 0 14px, 1px `--ui-input` border, `surface` background, `text-body` weight 500/600 `foreground`, gap 7px.
- Leading 10px cluster dot (`--color-cluster-*`), label, trailing `×` glyph (14px, `aria-hidden`). The chip is a ui-sdk `Button` whose accessible name includes removal and the cluster when labels repeat (flow #207).
- Selected/unselected tint is not used here; chips are removable actions, not toggles. Hover: border `--ui-muted-foreground`, 150ms. Focus ring per global rule.

Descriptor wheel (visual tokens only; geometry and interaction are in flow #207 and prototype A #204):

- Wedges fill with the cluster colour at `--wedge-rest` opacity; picked clusters use `--wedge-picked`; the active cluster (tap/hover/focus) uses `--wedge-active` with a 3px `foreground` stroke; picked labels use weight 700/800.
- Hub: `--ui-muted` fill, 1px `--ui-border` stroke, eyebrow caption `muted-foreground`, count `foreground` weight 700.
- Labels and strokes use `foreground`; cluster colours never carry text. Category ring uses the category colour at 17% opacity.

### Progress indicator

Header progress block (wizard screens only, view-only, not tappable):

- Bar: five segments in fixed order (Classification, Appearance, Nose, Palate, Conclusions) with proportional widths 2/3/3/(7 or 8)/1, 2px gaps, 6px height, `rounded-full`. Track `--color-track`, fill `--ui-primary`. Completed sections full, current section partially filled by step position, upcoming empty. Fill width transitions 250ms (`--motion-progress`), disabled under reduced motion.
- Caption row: space-between, margin-top 4px, `text-caption` weight 600 `muted-foreground`, `tabular-nums`: section + position on the left (`Palate · 2 of 8`), overall position on the right (`10 of 17`).
- Named section labels at container width ≥600px: row below the caption, gap 14px, `text-caption` weight 600; completed marker 7px `--ui-primary` at 50% with muted label; current item `foreground` weight 700 with an 8px solid `--ui-primary` marker; upcoming marker 7px outline in `--ui-input` (3.9:1, not the faint `--ui-border`) with muted label.
- Header: top row 44px (back, flexible spacer, `Start over` text button, 44px theme icon button), progress block below; total about 66px on phones; padding 0 16px 6px; 1px bottom separation in `--ui-border`; background `--ui-background`.
- ui-sdk mapping: `Progress` with `ProgressLabel` (visually hidden or the caption), `ProgressTrack`, and `get-value-label` per flow #207. Replace the single default indicator with the five-segment markup and pass `w-full min-w-0` to beat `web.css`'s `min-width: 12rem`. Style segment fills with `--ui-primary` and `--color-track`.

### Buttons and header controls

| Variant | Height                         | Surface / border                                                                                                                 | Text                                                            | Radius            | Use                                                                   |
| ------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------- |
| Primary | 48px (44px in dialogs)         | `--ui-primary` fill, hover/pressed `--color-primary-hover`, disabled opacity 0.42                                                | `primary-foreground`, `text-body` weight 600                    | `rounded-card`    | Copy, Next (prune state, descriptors), Start tasting, confirm actions |
| Ghost   | 48px                           | `surface` fill, 1px `--ui-input` border, hover border `--ui-muted-foreground`                                                    | `foreground`, weight 600                                        | `rounded-card`    | Skip, Download, Share, Cancel, Same as nose                           |
| Text    | 44px min-height, padding 0 8px | transparent, no border                                                                                                           | `muted-foreground`, hover `foreground`, weight 600, `text-body` | `rounded-control` | Start over, Clear answer, Edit answers                                |
| Icon    | 44×44                          | transparent (Back) or `surface` + 1px `--ui-border` (theme toggle, sheet close), hover border `--ui-input`, disabled opacity 0.3 | 20px inline SVG `foreground`, `aria-hidden`                     | `rounded-full`    | Back, theme toggle, sheet close                                       |

- All buttons: gap 8px between icon and label, padding 0 16px (primary/ghost), 150ms colour/border transitions, pressed scale 0.985 with `--motion-press` (skipped under reduced motion), focus ring per global rule.
- Pending state (ui-sdk `Button` async handlers for Copy/Download/Share): keep the label visible, show a 16px leading spinner (static glyph under reduced motion), disable further presses, and keep `aria-busy` from ui-sdk.
- Primary buttons are full width in the bottom dock. On the Results screen Copy is full width primary; Download and Share (when `navigator.share` exists) sit side by side in a two-column grid (gap 8px) as ghost buttons; when Share is absent, Download spans full width. Edit answers and Start over are text buttons in a row below the output actions, space-between.
- `Same as nose` is a full-width ghost button above the wheel on Palate → Flavour characteristics, 44px min height, with a copy icon and `text-body` weight 600; it disappears after use (flow #207).
- ui-sdk mapping: `Button` from `@ui-sdk/vue/button` for every button, including icon buttons. Pass `h-auto min-h-11`/`min-h-12` as above. `web.css` sizes a button with an `aria-label` and only an SVG as a square icon button; set `size-11` (44px) for those. Do not put `aria-label` on a button with visible text.

### Bottom dock, selected summary, sheets, and dialogs

Bottom dock (wizard):

- Fixed to the bottom of the shell: column, gap 8px, padding 10px 16px `calc(10px + env(safe-area-inset-bottom))`, background `--ui-background`, 1px top border `--ui-border`.
- Order: selected summary row (descriptor screens, when at least one pick), `Clear answer` text action (answered optional single-select), then the action slot (`Next` primary full width; `Skip` ghost full width; muted `Tap an option to continue` hint in `text-caption` `muted-foreground`; `Clear answer` text action when answered).
- Selected summary row: full-width button, min-height 48px, padding 0 14px, `rounded-card`, `surface` fill, 1px `--ui-input` border; left text `Selected — N` in `text-body` weight 600 `foreground`; right `Review picks ›` in `text-body` weight 600 `primary` (4.99:1 light, 4.84:1 dark on `surface`). Hover border `--ui-muted-foreground`. Chevron 16px inline SVG.

Sheets (cluster sheet, Review picks sheet; ui-sdk `Dialog presentation="auto"`/`"sheet"`):

- Slides up over the bottom dock and action bar, scrim `--ui-overlay` behind, `--shadow-sheet`, background `surface`, top corners `rounded-overlay` (20px top-left/top-right, bottom square unless the sheet leaves a gap), 1px top border `--ui-border`, max-height 92dvh (full-screen variant) or 82% for the cluster sheet; pads top with `env(safe-area-inset-top)` when full height and bottom with `env(safe-area-inset-bottom)`.
- Motion: sheet slide-up `--motion-sheet` `--ease-slide`, scrim fade `--motion-scrim`; both off under reduced motion (instant).
- Header: eyebrow (cluster colour context or section name, `text-caption` uppercase `primary`), serif `text-title` weight 600 (`foreground`), 44px close icon button; header padding 12px 16px 0; body scrolls with padding 0 16px 16px; sticky header with `surface` background.
- Footer buttons (Clear all in Review picks, sheet actions): 44px min height, full-width ghost/primary per the button table, padding below respects the safe area.
- ui-sdk mapping: `Dialog`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogClose`; scrim and `--sheet-backdrop` come from ui-sdk tokens (`--ui-overlay`).

Confirm dialog (Start over; ui-sdk `AlertDialog` or `createConfirm` via `OverlayHost`):

- Centred card, max-width 300px, padding 18px, `rounded-overlay`, `surface` background, 1px `--ui-border`, `--shadow-pop`; scrim `--ui-overlay`.
- Title serif `text-subtitle` weight 600; body `text-body` `muted-foreground`; actions row gap 8px, two equal 44px buttons (Cancel ghost, confirm primary or destructive). Focus ring on the first focusable element; Escape and backdrop close without changes (flow #207).

### Inputs

v1 has no text inputs, textareas, selects, or search fields; the wizard is built from option cards, descriptor toggles, buttons, and the custom wheel. If a future ticket adds one, use this spec:

- Height 48px (textarea min-height 96px), padding 0 12px, `rounded-card`, `surface` background, 1px `--ui-input` border, `text-lead` 16px text (prevents iOS zoom), `foreground` text, `muted-foreground` placeholder (≥4.5:1).
- Focus: border `--ui-ring` plus the global 3px ring. Invalid: border `--ui-destructive` plus an error message in `text-caption` `--ui-destructive` linked through `aria-describedby`. Disabled: opacity 0.5.
- ui-sdk mapping: `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `Input`/`Textarea`. Override `web.css`'s 32px height with `h-auto min-h-12`.

### Note result card

- Card: `surface` background, 1px `--ui-border`, `rounded-card`, padding 16px (20px at ≥640px), `--shadow-card`, `user-select: text`, no shimmer or blobs.
- Classification title: serif (`font-display`), `text-subtitle` weight 600, `foreground`, margin-bottom 12px.
- Section blocks: gap 12px. Section heading: 12px uppercase (English uppercase copy comes from the generated document), weight 700, tracking 0.08em, `primary`. Prose: `text-body` (14px/1.55) `foreground` on phones, `text-lead` (16px/1.55) at ≥640px. Never render raw Markdown markers (`#`, `##`); render the `TastingNoteDocument` structure.
- Omitted sections are not rendered; classification-only shows the title alone, with the muted prompt below the card in `text-caption` `muted-foreground`.
- Results `h1` (`Tasting note`) uses `text-title`, focused on arrival (`tabindex="-1"`, outline suppressed).
- Legal disclaimer (`LegalDisclaimer.vue`): plain muted footer text, `text-caption` (12px) `muted-foreground`, centred, below the actions on Home and Results only.
- ui-sdk mapping: custom markup inside the card (no shipped primitive matches the note typography); actions are ui-sdk `Button`s.

### Home visual direction and suggestions for improvement

Keep from the `/backup` homepage:

- The warm cream canvas with two or three soft rose/amber blobs behind the hero, blurred 100px, low opacity (`rgb(251 113 133 / 0.20)` and `rgb(252 211 77 / 0.20)` light; `rgb(244 63 94 / 0.10)` and `rgb(245 158 11 / 0.08)` dark), drifting on `--motion-blob-a`/`--motion-blob-b` on Home only and stopped under reduced motion.
- The centred display-serif hero headline with one gradient-accent word using `linear-gradient(105deg, var(--ui-primary), var(--color-accent))`, lead copy in `text-lead` `muted-foreground`, and a full-width primary `Start tasting` button (48px) on phones, auto width at ≥640px.
- A single example Tasting note card with the 1px rotating rose/amber shimmer border. The card content is static example note text.

  ```css
  @property --gradient-angle {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
  }
  .card-shimmer {
    position: relative;
  }
  .card-shimmer::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1px;
    background: conic-gradient(
      from var(--gradient-angle),
      transparent 40%,
      rgb(251 113 133) 50%,
      rgb(251 191 36) 55%,
      transparent 65%
    );
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    animation: shimmer-rotate var(--motion-shimmer) linear infinite;
    opacity: var(--shimmer-opacity);
    pointer-events: none;
  }
  ```

  The shimmer stops and its border disappears under reduced motion. Use the same ring on the Home hero card only.

- The four step cards (Appearance, Nose, Palate, Conclusions) in a responsive grid (1 column on phones, 2 at ≥640px, 4 at ≥1024px) with icon blocks on `primary/10` tint, numbered pills, `rounded-card`, and `--shadow-card` on hover.

Improvements over the backup:

- Remove the body/method name, level badge, and any Level 3 wording from the hero and copy. The disclaimer is the only place those names appear (flow #205).
- Drop the "Four writing profiles" section and profile samples; v1 ships one default Note profile. Replace it with one example note card plus one short "how it works" strip (relabel the backup preview card, minus the fake window dots).
- Self-host the fonts; the backup requested Playfair Display from Google Fonts and set Public Sans without loading it.
- Swap the backup's gradient stops (`rose-500`/`amber-500`) for the token gradient, which passes AA; swap `stone-*` translucent card borders for `--ui-border` cards with `--ui-input` on controls.
- Cap decorative blobs at three on Home (the backup renders six across sections), drop the blur-heavy per-section blob clusters, and keep iOS scroll smooth by avoiding `background-attachment: fixed` on the blob layer (use an absolutely positioned, `overflow: hidden` container inside the hero).
- Use logical properties and `dir`-safe layout so Home and the wizard follow RTL if a future locale needs it.
- Content and final onboarding copy stay with the content deliverable (flow #207, map "Not yet specified").

## Verification expectations

Checked in real browsers (Playwright) against the production build, both themes, with computed styles:

- Theme: default follows `prefers-color-scheme`; toggle switches light/dark; the choice persists across reload; reloading in dark mode shows no light first paint (screenshot or computed background on the first frame); system preference changes are followed while set to `system`.
- Contrast: text pairs from the colour table in both themes; focus ring against background, surface, and muted; selected option border against the card background; progress fill against track.
- Touch targets: every visible button, option card, descriptor card, chip, and icon button is at least 44×44.
- Reduced motion: choice pop, screen slide, sheet slide, progress fill transition, blob drift, and shimmer are not running under `prefers-reduced-motion: reduce`; focus and live-region announcements still work.
- Layout: progress named section labels appear at ≥600px container width and not below; no device frame around the wizard column on desktop; safe-area padding present on the dock and sheets.
- Decoration: no blobs or shimmer inside the wizard or Results.

## Owned elsewhere and deferred

- Theme bootstrap code, storage key wiring, CSP nonce plumbing, and CI test wiring: `docs/spec/architecture.md` (#210).
- Homepage copy, onboarding copy, and edge-state copy: content deliverable after flow and design system.
- Full hint copy: separate reviewed content deliverable per #206.
- Wheel geometry and interaction, sheet contents, and prune-notice behaviour: `docs/spec/flow.md` (#207) and prototype A (`prototype/aroma-picker`).
- Icon delivery choice (inline SVG or icon package): implementation detail; sizes and `aria-hidden` rules are fixed here.
