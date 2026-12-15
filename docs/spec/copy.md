# v1 UI copy and vue-i18n keys

This spec locks the v1 English UI copy and its `vue-i18n` keys. It implements the copy obligations in `docs/spec/flow.md` (#207, #212), `docs/spec/design-system.md` (#209), `docs/spec/architecture.md` (#210), and `docs/spec/note-generation.md` (#208), and uses the approved disclaimer boundary from #205.

The hard naming rule still applies: no stored artifact or UI string may name the originating wine-education body or its tasting-method trademark outside the approved in-app disclaimer copy. This spec references the `legal.disclaimer` key from #205 and does not reproduce that text.

## Scope and conventions

- **Owned here:** `home.*`, `common.*`, `wizard.*`, and the static page metadata in `index.html`.
- **Not owned here:** `domain.*` labels and study hints, `note.*` profile templates, and `legal.disclaimer`. Domain labels use `GLOSSARY.md`; full study hints are a separate reviewed deliverable per #206; note templates are locked in `docs/spec/note-generation.md`; the disclaimer copy is locked in #205.
- **Form of address:** Home, onboarding, and guidance copy uses the second person. Tasting note prose stays impersonal as locked in `docs/spec/note-generation.md`.
- **Language:** British English (`colour`, `flavour`), sentence case for headings, labels, and buttons, no exclamation marks, and no Oxford comma.
- **Onboarding:** guidance is static and always visible. Home carries it through the hero, step cards, and feature strip; the wizard carries it through the Wine style and Wine colour hints. There is no dismissible tour, intro screen, or onboarding flag. `wtn-theme` remains the only persisted browser value.
- **Keys:** nested camelCase leaves under the root namespaces. Components resolve every UI string through `vue-i18n`; no English UI text is hard-coded in components.
- **Placeholders:** `{name}` placeholders are passed as `vue-i18n` message parameters.
- **Plurals:** count-dependent messages use vue-i18n pipe syntax. The two forms are singular and other; the other form receives `{count}`.
- **Punctuation:** message strings use plain ASCII apostrophes (`'`). Typographic `…`, `·`, `—`, and `›` appear only where specified below.
- **List joining:** `common.list.two` and `common.list.separator` join UI lists as `A`, `A and B`, or `A, B and C`. The note profile keeps its own `note.list.*` keys.

## `common.*`

| Key                                    | English string                                                       | Notes                                                              |
| -------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `common.actions.back`                  | `Back`                                                               | Back button                                                        |
| `common.actions.next`                  | `Next`                                                               | Next button (descriptor screens and prune-notice state)            |
| `common.actions.skip`                  | `Skip`                                                               | Skip button on unanswered optional single-select fields            |
| `common.actions.startOver`             | `Start over`                                                         | Header/Results text action and confirmation button                 |
| `common.actions.cancel`                | `Cancel`                                                             | Confirmation dialog cancel button                                  |
| `common.actions.clearAnswer`           | `Clear answer`                                                       | Optional single-select clear action                                |
| `common.actions.copy`                  | `Copy`                                                               | Results output action                                              |
| `common.actions.download`              | `Download .md`                                                       | Results output action label                                        |
| `common.actions.share`                 | `Share`                                                              | Results output action; rendered only when `navigator.share` exists |
| `common.actions.editAnswers`           | `Edit answers`                                                       | Results secondary action                                           |
| `common.actions.close`                 | `Close`                                                              | Accessible name for sheet and dialog close buttons                 |
| `common.theme.switchToDark`            | `Switch to dark theme`                                               | Accessible label when the resolved theme is light                  |
| `common.theme.switchToLight`           | `Switch to light theme`                                              | Accessible label when the resolved theme is dark                   |
| `common.toast.regionLabel`             | `Notifications`                                                      | `ToastRegion` `aria-label`                                         |
| `common.pending.loading`               | `Loading…`                                                           | Generic pending announcement for ui-sdk `Dialog` and `ToastRegion` |
| `common.pending.copy`                  | `Copying tasting note…`                                              | Copy button `pendingAnnouncement`                                  |
| `common.pending.download`              | `Downloading tasting note…`                                          | Download button `pendingAnnouncement`                              |
| `common.pending.share`                 | `Sharing tasting note…`                                              | Share button `pendingAnnouncement`                                 |
| `common.feedback.copySuccess`          | `Tasting note copied to clipboard.`                                  | Copy success toast                                                 |
| `common.feedback.copyFailure`          | `Couldn't copy the tasting note. Try Download .md instead.`          | Copy failure toast                                                 |
| `common.feedback.downloadStarted`      | `Tasting note download started.`                                     | Download started toast                                             |
| `common.feedback.downloadFailure`      | `Couldn't download the tasting note. Try Copy instead.`              | Download failure toast                                             |
| `common.feedback.shareSuccess`         | `Tasting note shared.`                                               | Share success toast                                                |
| `common.feedback.shareFallback`        | `Couldn't share the tasting note. Copied to clipboard instead.`      | Non-cancel Share failure that falls back to Copy                   |
| `common.feedback.shareFallbackFailure` | `Couldn't share or copy the tasting note. Try Download .md instead.` | Non-cancel Share failure when the fallback Copy also fails         |
| `common.list.two`                      | `{a} and {b}`                                                        | Two-item list connector                                            |
| `common.list.separator`                | `, `                                                                 | List separator                                                     |

Share feedback rules: an `AbortError` cancellation shows no message. Unsupported Share is omitted. A non-cancel share failure copies to the clipboard and announces only `common.feedback.shareFallback`; if that copy fails, announce `common.feedback.shareFallbackFailure`.

Output feedback uses the root `ToastRegion` only. No duplicate inline status is shown for Copy, Download, or Share.

Theme toggle labels follow the resolved theme. There is no separate label for the stored `system` state.

## `home.*`

### Brand, hero, and static metadata

| Key / location                | English string                                                                                                                                                                               | Notes                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `home.wordmark`               | `Wine Tasting Notes`                                                                                                                                                                         | Home top-bar wordmark                                            |
| `home.hero.title`             | `Taste the wine. Write the {accent}.`                                                                                                                                                        | Renders as “Taste the wine. Write the note.”                     |
| `home.hero.accent`            | `note`                                                                                                                                                                                       | Passed as `{accent}`; styled with the primary-to-accent gradient |
| `home.hero.lead`              | `A guided tasting wizard that turns what you see, smell and taste into a structured tasting note. After a quick classification, every question is optional, and nothing leaves your device.` | Hero lead                                                        |
| `home.hero.primaryCta`        | `Start tasting`                                                                                                                                                                              | Primary hero button                                              |
| `home.hero.secondaryCta`      | `See how it works`                                                                                                                                                                           | Secondary hero link to `#how-it-works`                           |
| `index.html` `<title>`        | `Wine Tasting Notes`                                                                                                                                                                         | Static page title; same on all routes                            |
| `index.html` meta description | `A guided wine tasting wizard that turns what you see, smell and taste into a structured note you can copy, download or share. Nothing leaves your device.`                                  | Static metadata; not a vue-i18n key                              |

### Step section

| Key                                  | English string                                                                                         | Notes                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ | ---------------------------- |
| `home.steps.eyebrow`                 | `How it works`                                                                                         | Step section eyebrow         |
| `home.steps.title`                   | `A tasting in four sections`                                                                           | Step section heading         |
| `home.steps.lead`                    | `Work through the sections in order. Only the classification is required; skip any question you like.` | Step section lead            |
| `home.steps.appearance.description`  | `Clarity, intensity and colour.`                                                                       | Appearance card description  |
| `home.steps.nose.description`        | `Condition, intensity and the aromas you find.`                                                        | Nose card description        |
| `home.steps.palate.description`      | `Sweetness, acidity, tannin, alcohol, body, flavour and finish.`                                       | Palate card description      |
| `home.steps.conclusions.description` | `A quality level, from faulty to outstanding.`                                                         | Conclusions card description |

Card titles reuse `domain.sections.appearance`, `.nose`, `.palate`, and `.conclusions`.

### Feature strip

| Key                                        | English string                                                                           | Notes                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------- |
| `home.features.eyebrow`                    | `Why it works`                                                                           | Feature strip eyebrow |
| `home.features.title`                      | `Simple, private and ready to share`                                                     | Feature strip heading |
| `home.features.oneQuestion.title`          | `One question at a time`                                                                 | Feature 1 title       |
| `home.features.oneQuestion.description`    | `Each screen asks for a single thing. Skip anything you are unsure about.`               | Feature 1 description |
| `home.features.structuredNote.title`       | `A consistent tasting note`                                                              | Feature 2 title       |
| `home.features.structuredNote.description` | `Your answers become a structured note, ready to copy, download or share.`               | Feature 2 description |
| `home.features.private.title`              | `Nothing leaves your device`                                                             | Feature 3 title       |
| `home.features.private.description`        | `Your session stays in your browser. There are no accounts, no uploads and no tracking.` | Feature 3 description |

### Example Tasting note card

| Key                        | English string                                                                                                                                                                                                                                                        | Notes                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `home.example.label`       | `Example tasting note`                                                                                                                                                                                                                                                | Card label; replaces the backup preview card chrome |
| `home.example.appearance`  | `The wine is clear with a deep ruby colour.`                                                                                                                                                                                                                          | Appearance body                                     |
| `home.example.nose`        | `The nose is clean with pronounced intensity, showing blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary).`                                                                                                   | Nose body                                           |
| `home.example.palate`      | `The palate is dry, with high acidity, high tannin, medium alcohol and full body. Flavour intensity is pronounced, with flavours of blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary). The finish is long.` | Palate body                                         |
| `home.example.conclusions` | `The wine is of very good quality.`                                                                                                                                                                                                                                   | Conclusions body                                    |

The card classification heading composes `domain.styles.still` + `·` + `domain.colours.red` (`Still · Red`). Section headings reuse `note.sections.*` (`APPEARANCE`, `NOSE`, `PALATE`, `CONCLUSIONS`). The example carries no wine identity metadata and uses the locked default-profile wording.

## `wizard.*`

### Meta row, dock, and progress

| Key                                | English string                                                                    | Notes                                                                                                                  |
| ---------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `wizard.meta.required`             | `Required`                                                                        | Classification meta label                                                                                              |
| `wizard.meta.optional`             | `Optional`                                                                        | Optional field meta label                                                                                              |
| `wizard.meta.eyebrow`              | `{section} · {field}`                                                             | Example: `Palate · Acidity`; classification screens use `Classification · Wine style` / `Classification · Wine colour` |
| `wizard.dock.tapToContinue`        | `Tap an option to continue`                                                       | Muted dock hint on classification and answered optional single-select screens                                          |
| `wizard.progress.label`            | `Tasting progress`                                                                | Accessible label passed to `Progress`                                                                                  |
| `wizard.progress.sectionCaption`   | `{section} · {position} of {total}`                                               | Left caption; example: `Palate · 2 of 8`                                                                               |
| `wizard.progress.overallCaption`   | `{position} of {total}`                                                           | Right caption; example: `10 of 17`                                                                                     |
| `wizard.progress.stepAnnouncement` | `{section}, question {position} of {sectionTotal}`                                | Polite step-change announcement; example: `Nose, question 2 of 3`                                                      |
| `wizard.progress.valueLabel`       | `{section}, question {position} of {sectionTotal}; {overall} of {total} complete` | `Progress` `get-value-label`; example: `Nose, question 2 of 3; 6 of 16 complete`                                       |

`wizard.meta.eyebrow` passes localized section labels from `domain.sections.*`. Field labels come from `domain.fields.*`, except the classification screens, which use `wizard.classification.style.label` and `wizard.classification.colour.label`.

### Classification (wizard-entry onboarding)

| Key                                  | English string                                                                                            | Notes                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `wizard.classification.style.label`  | `Wine style`                                                                                              | Question heading and meta field label |
| `wizard.classification.style.hint`   | `Choose the wine style. This and the next question are required; after that, skip any question you like.` | Always-visible hint                   |
| `wizard.classification.colour.label` | `Wine colour`                                                                                             | Question heading and meta field label |
| `wizard.classification.colour.hint`  | `Choose the wine's colour. The questions that follow adapt to it.`                                        | Always-visible hint                   |

Option labels reuse `domain.styles.*` and `domain.colours.*`. These hints are the only wizard-entry onboarding copy.

### Descriptor picker and Review picks

| Key                               | English string                                                | Notes                                                                                            |
| --------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `wizard.picker.selectedSummary`   | `Selected — {count} · Review picks ›`                         | Dock summary row; shown when `{count}` is at least 1                                             |
| `wizard.picker.reviewPicks`       | `Review picks`                                                | Review picks sheet title                                                                         |
| `wizard.picker.selectionEyebrow`  | `{count} selected`                                            | Review picks sheet eyebrow                                                                       |
| `wizard.picker.clusterSuggestion` | `Suggested for {style}`                                       | Appended to the category eyebrow on suggested clusters, e.g. `Primary · Suggested for Sparkling` |
| `wizard.picker.hubCount`          | `{count} picked`                                              | Wheel hub count below the section eyebrow (`domain.sections.nose` or `.palate`)                  |
| `wizard.picker.remove`            | `Remove {descriptor}`                                         | Accessible name for a removable pick chip                                                        |
| `wizard.picker.removeWithCluster` | `Remove {descriptor} ({cluster})`                             | Accessible name when the descriptor label repeats across clusters                                |
| `wizard.picker.clearAll`          | `Clear all`                                                   | Review picks clear action                                                                        |
| `wizard.picker.reviewEmpty`       | `No picks yet. Pick a group on the wheel to add descriptors.` | Shown when the Review picks sheet is open with zero picks                                        |
| `wizard.sameAsNose.label`         | `Same as nose`                                                | Action label on Palate → Flavour characteristics                                                 |
| `wizard.sameAsNose.copied`        | `Copied 1 nose pick. \| Copied {count} nose picks.`           | Polite announcement after the one-time copy; one form for `1`, other form for all other counts   |

`wizard.picker.clusterSuggestion` combines with the localized category label from `domain.lexicon.categories.*` as `{category} · {suggestion}` when a style suggestion applies. Sheet close buttons use `common.actions.close`.

If the taster removes the last pick while the Review picks sheet is open, or taps `Clear all`, the sheet stays open. `Clear all` is hidden while the count is zero and `wizard.picker.reviewEmpty` is shown in place of the chip groups. Closing the sheet returns to the wheel with the updated counts.

### Wine colour prune notice

| Key                                   | English string                                         | Notes                                                             |
| ------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| `wizard.prune.notice`                 | `Cleared answers not available for {colour}: {items}.` | Inline `role="status"` notice; `{colour}` uses `domain.colours.*` |
| `wizard.prune.parts.appearanceColour` | `Appearance colour`                                    | Cleared Appearance colour answer                                  |
| `wizard.prune.parts.palateTannin`     | `Palate tannin`                                        | Cleared Palate tannin answer                                      |
| `wizard.prune.parts.aromaPick`        | `1 aroma pick \| {count} aroma picks`                  | Cleared Nose descriptor count; plural key                         |
| `wizard.prune.parts.flavourPick`      | `1 flavour pick \| {count} flavour picks`              | Cleared Palate descriptor count; plural key                       |

Only cleared, non-zero items appear. Items are ordered by wizard screen position: Appearance colour, aroma picks, Palate tannin, flavour picks. Items join through `common.list.two` and `common.list.separator`.

Examples:

- `Cleared answers not available for White: Appearance colour.`
- `Cleared answers not available for Rosé: Palate tannin.`
- `Cleared answers not available for White: Appearance colour, 2 aroma picks and 1 flavour pick.`
- `Cleared answers not available for White: 1 aroma pick, Palate tannin and 1 flavour pick.`

On this screen the dock shows `common.actions.next` (`Next`) instead of `wizard.dock.tapToContinue`; the hint for that dock state is not shown.

### Start over confirmation

| Key                             | English string                                                    | Notes                                              |
| ------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------- |
| `wizard.dialog.startOver.title` | `Start over?`                                                     | Confirmation title, used mid-wizard and on Results |
| `wizard.dialog.startOver.body`  | `This clears all your answers and returns to the first question.` | Confirmation body                                  |

Confirm uses `common.actions.startOver`; cancel uses `common.actions.cancel`. Escape or backdrop dismissal keeps the session unchanged.

### Results

| Key                                 | English string                                                     | Notes                                              |
| ----------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------- |
| `wizard.results.heading`            | `Tasting note`                                                     | Results `h1`, focused on arrival                   |
| `wizard.results.classificationOnly` | `Only the classification is set. Edit answers to add more detail.` | Muted prompt below a classification-only note card |

Results action labels reuse `common.actions.copy`, `.download`, `.share`, `.editAnswers`, and `.startOver`. The legal disclaimer uses `legal.disclaimer` through `LegalDisclaimer.vue` (#205); this spec does not duplicate its text.

## Remaining states and accessibility

- No separate 404 or not-found view exists. The Results route guard redirects to Home silently when the classification is incomplete.
- The classification-only Results prompt above is the only Results empty state.
- The Review picks empty line above is the only picker empty state.
- The prune notice and Same as nose copy announce through polite `role="status"` live regions. Copy, Download, and Share announce through toasts and button pending announcements.
- Step changes move focus to the `h1` and announce `wizard.progress.stepAnnouncement`; `Progress` carries `wizard.progress.label` and `wizard.progress.valueLabel`.
- Icon-only buttons use accessible names: `common.actions.back`, `common.theme.switchToDark` / `common.theme.switchToLight`, and `common.actions.close`.
- Removable chips use `wizard.picker.remove` or `wizard.picker.removeWithCluster`.
- ui-sdk defaults are localized at usage sites: `common.toast.regionLabel` for `ToastRegion`, pending announcements for `Button`, `Dialog`, and `ToastRegion`, and `wizard.progress.*` for `Progress`.

## Verification expectations

- Every key in the tables above resolves in the English locale with no missing or extra UI strings.
- Prune notice tests render each item alone, singular and plural counts, and the ordered mixed examples above.
- `wizard.sameAsNose.copied` renders `Copied 1 nose pick.` for one pick and `Copied N nose picks.` otherwise.
- Share fallback tests cover non-cancel failure with successful copy, fallback copy failure, and silent `AbortError` cancellation.
- Home example tests match the locked default-profile example wording and include no wine identity metadata.
- No component contains hard-coded English UI text outside tests, and no artifact outside `legal.disclaimer` names the originating wine-education body or its tasting-method trademark.
