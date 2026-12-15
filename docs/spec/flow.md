# v1 wizard flow, screens, and results surface

This spec locks the v1 tasting wizard flow, screen chrome, navigation, required and optional behaviour, aroma picker placement, hint layout, results surface, and accessibility conventions. It implements the domain model from `GLOSSARY.md`, ADR-0001, and ADR-0002, the disclaimer rules from #205, and the note generation/export rules in `docs/spec/note-generation.md` (#208). Exact prompt copy, error copy, and visual tokens remain with the design system (#209), architecture (#210), and final assembly (#211). It also incorporates the auto-advance, option-card, and motion decisions from #212.

Prototype that settled the chrome: branch `prototype/wizard-flow`, file `prototype/wizard-flow.html`, commit `1520e33`. Variant A, "Stacked header", won. The prototype's dashed harness strip, floating variant switcher, placeholder wheel, and stub content are prototype-only and are not product requirements.

Prototype that settled auto-advance, option-card selection, and motion: branch `prototype/auto-advance`, file `prototype/auto-advance.html`, commit `3a643e4`, Variant B1. Option cards have no visible radio dot; selection is the accent card state plus the choice animation. Prototype-only harness controls, other variants, and stub content are not product requirements.

## Screen inventory and order

The app has one Home entry screen, 17 required-or-optional question screens at most (16 when Tannin is hidden), and one Results screen. Each Field is one screen.

| Stage          | Screen                  | Notes                                                                                                    |
| -------------- | ----------------------- | -------------------------------------------------------------------------------------------------------- |
| Home           | Entry screen            | Start tasting, theme toggle, `legal.disclaimer` footer. Copy and onboarding content are specified later. |
| Classification | Wine style              | Required, no default. Order: Still, Sparkling, Sweet, Fortified.                                         |
| Classification | Wine colour             | Required, no default. Order: White, Rosé, Red.                                                           |
| Appearance     | Clarity                 | Optional.                                                                                                |
| Appearance     | Intensity               | Optional.                                                                                                |
| Appearance     | Colour                  | Optional. Palette follows Wine colour.                                                                   |
| Nose           | Condition               | Optional.                                                                                                |
| Nose           | Intensity               | Optional.                                                                                                |
| Nose           | Aroma characteristics   | Optional. Shared wheel picker from #204.                                                                 |
| Palate         | Sweetness               | Optional.                                                                                                |
| Palate         | Acidity                 | Optional.                                                                                                |
| Palate         | Tannin                  | Optional. Hidden for White and Rosé; shown for Red only.                                                 |
| Palate         | Alcohol                 | Optional.                                                                                                |
| Palate         | Body                    | Optional.                                                                                                |
| Palate         | Flavour intensity       | Optional.                                                                                                |
| Palate         | Flavour characteristics | Optional. Shared wheel picker plus Same as nose control.                                                 |
| Palate         | Finish                  | Optional.                                                                                                |
| Conclusions    | Quality level           | Optional. No fault checklist or branching.                                                               |
| Results        | Tasting note            | Structured read-only note and output actions.                                                            |

There are no section intro screens and no review or summary screen between Conclusions and Results. Unanswered and skipped fields are omitted from the Tasting note per ADR-0002. The Results note is the only summary.

The visible step total is 16 for White and Rosé and 17 for Red because Palate loses the Tannin step for White and Rosé.

## Wizard chrome (Variant A)

The wizard uses the Stacked header chrome from the chosen prototype. It has a fixed header, a scrolling question body, and a fixed bottom dock.

### Header

The fixed header has two parts:

1. A top row with a 44px back button on the left, a flexible spacer, a visible `Start over` text button, and a 44px theme toggle button on the right.
2. A progress block below the top row: the segmented progress bar, the caption row, and on wide containers the named section labels.

The header has a faint bottom separation from the scrolling body and keeps the phone viewport compact (about 66px total height on phones). The scroll region contains the question title, field hint, and options or picker.

### Progress indicator

The progress indicator is view-only and part of the wizard chrome only. Its segments and fills are styled by #209, using the ui-sdk `Progress` primitive with an accessible value label.

- Five segments in fixed order: Classification, Appearance, Nose, Palate, Conclusions.
- Segment widths are proportional to each section's visible step count: Classification 2, Appearance 3, Nose 3, Palate 7 or 8, Conclusions 1.
- Completed sections are fully filled, the current section is partially filled according to the current step position inside the section, and upcoming sections are empty.
- The caption below the bar shows the current section and section position on the left (`Palate · 2 of 8`) and the overall position on the right (`10 of 17`).
- On containers at least 600px wide, named section labels appear in order: Classification, Appearance, Nose, Palate, Conclusions. Completed sections are muted with a filled marker, the current section is emphasized, and upcoming sections are muted with an empty marker. The base prototype CSS uses a container query on the phone shell; implementation uses responsive layout per #209.
- Progress tracks screen position, not answer count. Skipping a field advances the bar. The bar reaches full position on Conclusions; Results uses its own screen chrome and does not repeat the wizard header.
- Before Wine colour is answered, the total uses the White/Rosé baseline of 16 steps. Answering White or Rosé keeps 16; answering Red changes the total to 17 because Tannin becomes visible. The position text updates live when classification changes.
- The progress control is not tappable. There is no tap-to-jump navigation.

### Question body

Each question screen shows:

- A meta row with the Section and Field eyebrow (for example `Palate · Acidity`) and a `Required` or `Optional` label.
- The question title as the page heading (`h1`).
- The always-visible field-level hint under the title.
- Option cards for single-select fields (no visible radio dot; the selected card uses the accent card state and choice animation), or the wheel picker for descriptor fields.

The body scrolls between the fixed header and the bottom dock. Forward navigation resets scroll to the top. Back navigation restores the previous screen's scroll position.

### Bottom dock

The fixed bottom dock contains, in order:

1. On descriptor screens, the selected summary row (`Selected — N · Review picks ›`) when at least one descriptor is picked. It opens the Review picks sheet.
2. A right-aligned `Clear answer` text action when the current optional single-select field has an answer (and is not a descriptor).
3. A bottom action slot whose content depends on the screen:

   - **Descriptor screens:** a full-width primary `Next` button. Descriptor picks are edited through the picker sheets; `Clear all` lives in the Review picks sheet. Individual chips can be removed there.
   - **Optional single-select screens, unanswered:** a full-width ghost `Skip` button.
   - **Optional single-select screens, answered:** a muted hint `Tap an option to continue` with `Clear answer` above it; there is no `Next` button. Tapping or activating any option, including the currently selected one, re-answers and advances.
   - **Classification screens:** a muted hint `Tap an option to continue`; there is no `Skip` or `Clear answer`. When a Wine colour change produced the inline prune notice below, auto-advance pauses and a full-width primary `Next` button replaces the hint.

`Clear answer` clears the current optional single-select answer, returns the screen to its unanswered state, and restores the ghost `Skip` button. No skipped marker is stored. Skipped and never-visited fields are equivalent and are omitted from the Tasting note.

## Navigation, editing, and restart

Navigation is strictly linear. The progress indicator has no jump controls.

- Forward movement: single-select screens auto-advance on explicit option activation (tap/click, Enter/Space, or assistive-tech activation); descriptor screens advance with `Next`; the Wine colour prune-notice state advances with `Next`. Back is always explicit and moves to the previous screen, restoring answers and scroll.
- Back preserves all answers and the scroll position. On the first Classification screen (Wine style), Back returns to Home. Home is entered with an empty session from that path.
- Forward navigation resets scroll to the top. Question screens move with Variant B1 motion: a choice pop on the selected card, then the next screen slides in from the right; Back slides in from the left. Reduced motion swaps instantly.
- There is no mid-wizard Home or exit control. There is no browser refresh or unsaved-changes prompt. The Tasting session is memory-only in v1, so refreshing or leaving the SPA discards it.
- Results offers `Edit answers` and `Start over`. `Edit answers` returns to the last wizard screen (Conclusions) with every answer intact.
- `Start over` is available mid-wizard in the header and on Results. It opens a confirmation dialog: "Start over? This clears all your answers and returns to the first question." Cancel, Escape, or backdrop dismissal keeps the session unchanged. Confirming clears the session and returns to the Wine style screen.
- The dialog uses ui-sdk `AlertDialog` or `createConfirm` through `OverlayHost`.

### Changing Classification

Wine style and Wine colour are editable only by walking Back to those screens. There is no Classification shortcut from later screens and no tap-to-jump from the progress bar.

- Changing Wine style updates style suggestion tags only. It clears no answers.
- Changing Wine colour applies the ADR-0001 clearing rules: clear Appearance → Colour when the new palette does not contain the answer; clear Palate → Tannin when the new colour is not Red; remove descriptor IDs hidden by the new colour from both Nose → Aroma characteristics and Palate → Flavour characteristics; preserve compatible answers.
- After a colour change clears answers, suppress auto-advance and stay on the Colour screen: play the choice pop on the selected card, show an inline persistent notice, and replace the dock hint with a primary `Next` button. The notice reads, for example, `Cleared answers not available for White: Appearance colour, 2 aroma picks.` Summarize the cleared answer types and counts. The notice uses a polite `role="status"` live region and stays visible until the next classification change or until the taster leaves the screen; the taster continues with `Next`. Selecting a colour that clears nothing auto-advances normally. Do not use a blocking confirmation or a floating toast. A style change that clears nothing shows no notice. ui-sdk has no inline-status primitive, so this is plain semantic markup styled with app tokens.

## Classification requirements

Classification is the only required part of a Tasting session. It consists of two one-question screens in fixed order:

1. Wine style: Still, Sparkling, Sweet, Fortified. No default.
2. Wine colour: White, Rosé, Red. No default.

Both screens are required and have no default. Selecting an option advances automatically after the choice acknowledgment, except the Wine colour prune-notice state above, which pauses and offers `Next`. All 15 Fields across the four Sections are optional. Every optional field can be skipped or cleared, and every optional answer can be edited by returning with Back.

## Aroma and flavour picker placement

The shared wheel picker from #204 fills the question body of the two descriptor Fields: Nose → Aroma characteristics and Palate → Flavour characteristics.

- The wheel shows visible clusters per the #206 visibility rules, grouped under Primary, Secondary, Tertiary, with picked wedges highlighted and the hub showing the picked count.
- Tapping a cluster opens its descriptor sheet as a full-screen bottom sheet covering the action bar and bottom dock. Descriptor cards are multi-select and show a one-line study clue.
- Style suggestion tags appear on suggested clusters (Sparkling: Yeast; Fortified: Yeast and Deliberately oxidised wines). Style never hides descriptors.
- Colour changes prune incompatible picks with the notice above.
- When at least one descriptor is picked, the `Selected — N · Review picks ›` row appears above the bottom dock. It opens the Review picks sheet, grouped by cluster in lexicon order, with removable chips for each pick.
- Picks apply immediately when a chip is tapped. There is no Save or Done step inside a sheet. Closing a sheet, moving Back or Next, or reopening the picker preserves picks. Removing a chip in the Review picks sheet updates the wheel, counts, summary row, and hub immediately. `Clear all` in the Review picks sheet clears the current descriptor field's picks.
- Sheets close on scrim tap, close button, or Escape, and return focus to the triggering control. Sheet focus trapping comes from ui-sdk `Dialog`.
- Descriptor chips use stable descriptor IDs. Duplicate labels across clusters are distinguished by cluster context.

### Same as nose

The Same as nose action appears above the wheel on Palate → Flavour characteristics only, and only while usable:

- Hidden when Nose → Aroma characteristics has no picks.
- Hidden for the remainder of the Palate section once used in the current session. A new session restores it.
- Tapping it takes a one-time snapshot of the current Nose descriptor IDs and merges them into the current Palate → Flavour characteristics picks as a union with no duplicates. It does not replace existing flavour picks and it copies descriptors only (not condition, intensity, or other fields).
- The copied picks become ordinary editable flavour picks. There is no live link, mirroring, or `Edit separately` mode; this supersedes the live-mirror prototype from #204 per ADR-0001.
- After the copy, announce the copied count via a polite live region, for example `Copied 3 nose picks.` Then hide the control.
- The action uses a ui-sdk `Button`.

## Conclusions and fault-related answers

Conclusions has one Question: Conclusions → Quality level, a single-select screen with options `faulty`, `poor`, `acceptable`, `good`, `very good`, `outstanding` with cues from the field hint metadata.

- There is no fault checklist and no fault guidance flow.
- Selecting `hazy` in Clarity or `unclean` in Condition never changes Conclusions → Quality level or any other answer.
- Selecting `faulty` in Conclusions only records the quality answer. No warning banners, extra prompts, or section changes appear.
- The `faulty?` hint stays attached to `hazy` and `unclean` as a study cue and never appears in the Tasting note.
- Output phrasing for faulty or conflicting answers is locked in `docs/spec/note-generation.md`: answers print as recorded with no contradiction commentary; quality `faulty` renders as `The wine is faulty.`

## Always-visible inline hints

Hints use the metadata schema from #206 and are always visible inline. There are no hover-only tooltips, info icons, or hide-hints toggles.

- Single-select field screens: the field-level how-to hint appears as a muted line under the question title. Each option card shows its label and, where defined, its one-line cue beneath the label; no visible radio dot or `RadioIndicator` is rendered (selection is the card state). Colour/palette options keep a small colour swatch as part of the option content. The `faulty?` cue for `hazy` and `unclean` renders through the same option-cue slot.
- Field and option labels use the Level 2 wording and order. Cues and labels are localized through vue-i18n keys keyed by stable IDs.
- Descriptor field screens: the field hint sits under the question title above the wheel.
- Cluster sheet: the cluster-level "what to look for" hint appears under the cluster title. Each descriptor is a selectable two-line card showing the label and a one-line clue, laid out in a responsive 2-column grid on phones with a single-column fallback when labels or the viewport require it. Cards are at least 44px tall, and the selected state keeps the clue legible.
- Review picks keeps compact removable chips without clues.
- Hints are never stored in a Tasting session, never affect visibility or clearing, and never appear in a Tasting note.

## Results surface

Results is a dedicated screen after Conclusions with its own top bar containing the theme toggle. It does not show the wizard progress header. The page heading is "Tasting note" (`h1`), focused on arrival.

### Note display

- The generated Tasting note renders as a structured, read-only card with the classification header, uppercase Section headings, and narrative prose blocks from ADR-0002 and `docs/spec/note-generation.md`. The card renders the Markdown structure visually; it does not show raw Markdown markers or an editable text area.
- v1 shows no profile selector, profile switcher, or profile badge. The single default Note profile (`structured`) is used; the profile seam remains internal for future profiles.
- Unanswered fields and empty Sections are omitted per ADR-0002.
- Classification-only partial state: if the taster reaches Results with only Classification answered, the card shows the classification header only. A muted prompt below the card invites editing answers for more detail (for example "Only the classification is set. Edit answers to add more detail."; final i18n copy belongs to the copy deliverable). Copy, Download, and Share remain enabled. Do not show an empty state or block Results.
- The legal disclaimer from `LegalDisclaimer.vue` (`legal.disclaimer` key) renders in the Results page footer below the actions per #205, always visible as plain text. Generated output does not include the disclaimer.

### Output actions

Actions sit below the note card in this order:

1. `Copy` (primary action).
2. `Download .md`.
3. `Share`.

Copy, Download, and Share all emit the same Markdown string produced by the single serializer defined in `docs/spec/note-generation.md`: `# <style> · <colour>`, `##` uppercase section headings, narrative prose blocks, and one trailing newline. Download saves that string as `tasting-note-<styleId>-<colourId>.md` using stable ASCII IDs (for example `tasting-note-still-red.md`).

- `Copy` uses the Clipboard API with a legacy copy fallback and writes the exact export string. Success and failure are announced with ui-sdk `Toast` and/or an inline polite status; the button uses ui-sdk `Button` pending and async states.
- `Download .md` triggers a client-side file download of the Markdown note with the ID-based filename above.
- `Share` is rendered only when `navigator.share` is available. When available, it calls `navigator.share({ text: markdown })` with only `text` — no title, URL, or files — and the Markdown note text is identical to the clipboard/download payload. If `navigator.share` rejects for a reason other than the user cancelling (for example `AbortError`), fall back to copying the note to the clipboard and announce that fallback. When `navigator.share` is unsupported, omit the Share button because Copy already provides the fallback.
- Secondary actions `Edit answers` and `Start over` sit below the output actions as described in Navigation. `Start over` opens the same confirmation dialog.

## Theme toggle

- The theme toggle appears on Home, every wizard screen, and Results. On the wizard it sits in the top row as a 44px icon button; Home and Results use a matching top-bar control.
- The app defaults to the system colour scheme. The taster's choice (system, light, or dark) persists across future visits via local storage.
- Use ui-sdk `createColorScheme` and `Preferences` for storage, system following, and pre-paint application, and ui-sdk `Toggle` or `Button` for the control. Keep the accessible label action-oriented and localizable (for example "Switch to dark theme" / "Switch to light theme"). #209 and #210 own the token bridge (`data-color-scheme` or synchronized `.dark` class) and visual styling.

## Accessibility and motion

- On every wizard screen change, move focus to the question heading (`h1` with `tabindex="-1"`). On Results, move focus to the "Tasting note" heading.
- Announce each step change in a polite live region with the section and position, for example `Nose, question 2 of 3`. The ui-sdk `Progress` component carries a label and `get-value-label` such as `Nose, question 2 of 3; 6 of 16 complete`. Avoid assertive announcements on navigation.
- Back restores the previous screen's scroll position and answers. Forward navigation resets scroll to the top.
- Option cards use ui-sdk `RadioGroup` and `Radio` semantics with field labels and descriptions, and render no visible radio dot or `RadioIndicator`; the option card itself is the visual selection state and choice animation. Arrow keys move focus and change selection without advancing; explicit activation (pointer tap/click, Enter/Space, or assistive-tech click) is the only action that auto-advances. Descriptor cards use ui-sdk `ToggleGroup multiple` with `Toggle` controls and expose selected state through `aria-pressed`. Individual selection changes rely on the control's native announcement and add no extra chatter.
- Descriptor sheets use ui-sdk `Dialog` focus management: focus moves into the sheet, Tab stays inside, Escape closes, and focus returns to the trigger. Review picks removes chips with ui-sdk `Button` controls labelled for removal (including the cluster when labels repeat).
- Copy, download, and share feedback uses ui-sdk `ToastRegion` with a localized `aria-label` and localized `pendingAnnouncement` strings. Classification prune notices use the inline `role="status"` region described above.
- All interactive targets are at least 44×44 CSS px. The back, theme, and menu controls are 44px; option cards, descriptor cards, chips, and primary buttons meet the minimum height. Preserve a visible 3:1 focus indicator.
- Motion (Variant B1): an explicit option activation plays a short selected-card choice pop (450ms default), then the next screen slides in from the right (550ms default, ease-out). Back slides in from the left. On the Wine colour prune-notice state the choice pop plays on the selected card but auto-advance is paused; `Next` advances. Step changes move focus and announce at the new screen. Durations are design tokens (#209 may tune the values); reduced motion (`prefers-reduced-motion: reduce`) skips the choice pop and slide transition and swaps instantly while keeping focus and announcement behavior. ui-sdk `Dialog` sheet motion and the progress fill transition are also disabled under reduced motion. No hover-only information is required to complete a Field.

## ui-sdk-first component mapping

Use `@ui-sdk/vue` entry imports for components before building custom UI. Import from component entries rather than the package root. Custom code is reserved for elements without a ui-sdk primitive, such as the radial wheel SVG, the Results note card typography, the legal disclaimer text, the inline classification prune status, and the segment overlay styling on `Progress`.

| UI need                          | ui-sdk components                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single-select field option cards | `FieldSet`, `FieldLegend`, `Field`, `FieldLabel`, `FieldDescription`, `RadioGroup`, `Radio` (card visual with no visible radio dot or `RadioIndicator`) |
| Field and option hints           | `FieldDescription` or rendered slot content inside `Field`/`Radio`                                                                                      |
| Multi-select descriptor cards    | `ToggleGroup multiple`, `Toggle`, with clue text in rendered content                                                                                    |
| Removable picks and Clear all    | `Button` (or `Toggle` for descriptor selection; `Button` for removal)                                                                                   |
| Cluster and Review picks sheets  | `Dialog`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogClose`, with `presentation="auto"` or `"sheet"`                                      |
| Progress indicator               | `Progress`, `ProgressLabel`, `ProgressTrack`, `ProgressIndicator`, with `get-value-label` and localized `locale`/`format`                               |
| Header and action buttons        | `Button` (Back, Start over, Skip/Next, Clear answer, Copy, Download, Share, Edit answers)                                                               |
| Theme toggle                     | `Toggle` or `Button` plus `createColorScheme` and `Preferences`                                                                                         |
| Start over confirmation          | `AlertDialog` or `createConfirm` via `OverlayHost`                                                                                                      |
| Copy/download/share feedback     | `ToastRegion`, `Toast`, `toast` with localized labels and `pendingAnnouncement`                                                                         |
| Descriptor wheel                 | Custom SVG and button markup following ui-sdk custom-component guidance; no shipped primitive covers a radial cluster wheel                             |

## Owned elsewhere and deferred items

- #208 locked: exact Markdown syntax, filename convention, share text format, note sentence templates, profile contract, and faulty-answer phrasing in `docs/spec/note-generation.md`; ADR-0002 updated.
- #209: design tokens, typography, spacing, radii, shadows, motion token values, component visual specs (including the option card without a visible radio dot and the B1 choice/slide timings), and homepage visual direction.
- #210: routing, state management, folder layout, i18n key structure, theme bootstrap and persistence plumbing, testing, and CI.
- Full hint copy authoring and review: separate content deliverable per #206.
- Homepage content, onboarding copy, and edge-state copy details: after the flow and design system are fixed.
- Prototype #204 A interaction details remain authoritative for the wheel and sheets except where #206 and this spec supersede the live-mirror Same as nose behaviour.
