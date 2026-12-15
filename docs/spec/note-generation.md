# v1 note generation, profile contract, and export

This spec locks the v1 **Tasting note** generation model, the default **Note profile** and its seam for future profiles, the deterministic sentence templates, and the export/serializer rules. It implements ADR-0001 and ADR-0002, respects the disclaimer boundary in #205, and uses the Results actions defined in `docs/spec/flow.md` (#207). Exact folder layout, module names, and i18n key tree belong to #210.

The default profile uses concise narrative prose ("Variant B" from the #208 grilling): natural present-tense sentences, no first or second person, and no commentary beyond the recorded answers. It supersedes the terse example wording originally sketched in ADR-0002.

## Default profile and seam

- v1 ships one profile, the structured default, with stable ID `structured`. Results always uses it and shows no profile selector, switcher, or badge.
- A profile is a pure, synchronous function of a Tasting session, the shared lexicon, the active vue-i18n translator, and the active locale. The same inputs and messages always produce the same document.
- Generation performs no AI/LLM calls, network requests, randomness, date/time reads, storage access, or DOM access.
- Future profiles (for example casual or funny) implement the same interface and consume the same Tasting session and shared lexicon without changing the session/input model. Adding a future profile is an additive change; selecting between profiles is out of v1 scope.

```ts
interface NoteProfile {
  id: "structured"
  generate(input: NoteProfileInput): TastingNoteDocument
}

interface NoteProfileInput {
  session: TastingSession // Classification + ID-keyed answers from ADR-0001
  lexicon: Lexicon // Shared content module: IDs, order, label keys
  t: MessageTranslator // vue-i18n translator bound to the active locale
  locale: string // Locale used for locale-sensitive formatting
}

interface TastingNoteDocument {
  title: string // Classification header without Markdown syntax
  sections: Array<{
    id: SectionId
    heading: string // Localized section heading (uppercase in English)
    body: string // Prose block for the section
  }>
}
```

- `session` contains only the Classification and ID-keyed domain answers; the profile never receives display strings from the session.
- `lexicon` supplies descriptor/category identity, ordering, and i18n label keys; both the wizard pickers and the profile read the same module.
- All prose templates, section headings, category labels, descriptor labels, scale labels, and list connectors resolve through `vue-i18n` keys keyed by stable IDs. Profile code hard-codes no output English. Exact key names are settled in #210.
- `MessageTranslator` is the minimal `(key, params?) => string` call surface; future locales translate messages, not profile code.

## Document structure and Markdown serialization

One `formatTastingNoteMarkdown(document: TastingNoteDocument): string` serializer turns the document into the single Markdown string used by Copy, Download, and Share. The Results card renders the same `TastingNoteDocument` structure visually without raw Markdown markers.

Markdown layout:

- First line is the classification header as an H1: `# <Wine style> · <Wine colour>`, using canonical labels, for example `# Still · Red`.
- Each non-empty Section follows as an H2 with its uppercase heading in English: `## APPEARANCE`, `## NOSE`, `## PALATE`, `## CONCLUSIONS`.
- Sections are separated by one blank line, and each heading is separated from its prose block by one blank line.
- No bold, italics, lists, YAML front matter, blockquotes, profile badge, date, provenance, footer, or disclaimer.
- Output ends with exactly one trailing newline. Classification-only output is just `# Still · Red\n`.
- Output contains no wine identity metadata (name, producer, vintage, date, region, grape, price, photo) and no disclaimer.

## Templates and tone

English source wording is defined below; each sentence or clause is a vue-i18n message, not a hard-coded string in profile code. Only the first letter of each sentence is capitalized; option, descriptor, and category labels otherwise keep their lowercase domain wording. Sentence case follows the locale's message text.

Sections and fields are emitted in fixed order: Appearance (Clarity → Intensity → Colour), Nose (Condition → Intensity → Aroma characteristics), Palate (Sweetness → Acidity → Tannin → Alcohol → Body → Flavour intensity → Flavour characteristics → Finish), Conclusions (Quality level). Hidden fields are never present in a session; unanswered fields contribute nothing. A Section with no answered fields is omitted entirely.

### Appearance

| Answered fields              | Template                                                    |
| ---------------------------- | ----------------------------------------------------------- |
| Clarity + Intensity + Colour | `The wine is {clarity} with a {intensity} {colour} colour.` |
| Clarity + Intensity          | `The wine is {clarity} with {intensity} intensity.`         |
| Clarity + Colour             | `The wine is {clarity} with a {colour} colour.`             |
| Intensity + Colour           | `The wine shows a {intensity} {colour} colour.`             |
| Clarity only                 | `The wine is {clarity}.`                                    |
| Intensity only               | `The wine has {intensity} intensity.`                       |
| Colour only                  | `The wine has a {colour} colour.`                           |

Examples: `The wine is clear with a deep ruby colour.` / `The wine is hazy with a medium lemon-green colour.` / `The wine is clear.`

### Nose

| Answered fields                           | Template                                                                     |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| Condition + Intensity + Aroma descriptors | `The nose is {condition} with {intensity} intensity, showing {descriptors}.` |
| Condition + Intensity                     | `The nose is {condition} with {intensity} intensity.`                        |
| Condition + Aroma descriptors             | `The nose is {condition}, showing {descriptors}.`                            |
| Condition only                            | `The nose is {condition}.`                                                   |
| Intensity + Aroma descriptors             | `The nose has {intensity} intensity, showing {descriptors}.`                 |
| Intensity only                            | `The nose has {intensity} intensity.`                                        |
| Aroma descriptors only                    | `The nose shows {descriptors}.`                                              |

Examples: `The nose is clean with pronounced intensity, showing blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary).` / `The nose is clean with light intensity, showing blossom, lemon and wet stones.`

### Palate

Structural items keep field order and use these clause forms:

- Sweetness: `{sweetness}`
- Acidity: `{acidity} acidity`
- Tannin: `{tannin} tannin` (Red only per ADR-0001; never emitted for White or Rosé)
- Alcohol: `{alcohol} alcohol`
- Body: `{body} body`

Structural items other than sweetness are joined as a list with no Oxford comma: `high acidity, high tannin, medium alcohol and full body`.

| Answered fields                    | Template                                             |
| ---------------------------------- | ---------------------------------------------------- |
| Sweetness + other structural items | `The palate is {sweetness}, with {structural list}.` |
| Structural items without sweetness | `The palate has {structural list}.`                  |
| Sweetness only                     | `The palate is {sweetness}.`                         |

Flavour and finish sentences follow in this order:

| Answered fields                         | Template                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------- |
| Flavour intensity + Flavour descriptors | `Flavour intensity is {flavourIntensity}, with flavours of {descriptors}.` |
| Flavour intensity only                  | `Flavour intensity is {flavourIntensity}.`                                 |
| Flavour descriptors only                | `The palate shows flavours of {descriptors}.`                              |
| Finish                                  | `The finish is {finish}.`                                                  |

Examples: `The palate is dry, with high acidity, high tannin, medium alcohol and full body. Flavour intensity is pronounced, with flavours of blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary). The finish is long.` / `The palate has medium acidity.` / `The finish is long.`

### Conclusions

- Quality levels other than `faulty`: `The wine is of {quality} quality.` (for example `The wine is of very good quality.`, `The wine is of good quality.`).
- `faulty`: `The wine is faulty.`

### Contradictions and faulty answers

The profile never reconciles, warns about, or editorializes on contradictions. It prints only the recorded answers as selected:

- `hazy` or `unclean` alongside a high quality level emits both answers without commentary.
- `hazy` and `unclean` never imply or auto-set Conclusions → Quality level to `faulty`.
- The `(faulty?)` hint is UI-only metadata and never appears in a Tasting note.
- Quality `faulty` emits only `The wine is faulty.`; no extra banner, note, or explanation is generated.

## Descriptor lists

Descriptor fields (Nose → Aroma characteristics, Palate → Flavour characteristics) resolve selected stable IDs through the shared lexicon:

1. **Ordering**: category order (Primary → Secondary → Tertiary), then cluster order, then descriptor order as defined by the lexicon. Session storage order never changes output order.
2. **Within a category group**: labels are joined as `A`, `A and B`, `A, B and C` (no Oxford comma) using localized list connectors from vue-i18n messages.
3. **Category labels**: when picks span more than one category, append the lowercase localized category label in parentheses after each group and separate groups with `; `, with the final sentence period after the last group:
   `… (primary); … (secondary); … (tertiary).`
   When all picks belong to one category, no category label is printed: `The nose shows blossom, lemon and wet stones.`
4. **Duplicate labels**: repeated identical display labels within the same category group collapse to one occurrence at the first lexicon position (for example `cheese` selected in both Yeast and Malolactic conversion prints once). The same label in different categories stays because the category parenthetical distinguishes them (for example `dried fruit` under Primary and Tertiary).
5. **Cluster names**: cluster names are not printed in the note.

Example with multi-category picks, including duplicate labels within categories:

```md
Flavour intensity is pronounced, with flavours of lemon, peach and dried fruit (primary); cheese, butter and vanilla (secondary); dried fruit, hazelnut and caramel (tertiary).
```

## Export, filename, and share

- Copy, Download, and Share all consume the exact same serialized Markdown string from `formatTastingNoteMarkdown`; the byte content (including the final newline) is identical everywhere.
- **Copy**: writes that string to the clipboard (with the fallback and feedback rules in `docs/spec/flow.md`).
- **Download**: saves the string as `tasting-note-<styleId>-<colourId>.md`, using stable ASCII IDs: `tasting-note-still-red.md`, `tasting-note-sparkling-white.md`, `tasting-note-sweet-rose.md`, `tasting-note-fortified-red.md`. No date, profile ID, or wine identity appears in the filename; the browser handles duplicate-name suffixes.
- **Share**: when `navigator.share` is available, calls `navigator.share({ text: markdown })` with only `text` — no `title`, `url`, or `files`. Non-cancel share failures fall back to Copy per #207. When unsupported, the Share button is omitted.
- Output never includes the legal disclaimer; the disclaimer remains a Home/Results footer only (#205).

## Examples

Full example:

```md
# Still · Red

## APPEARANCE

The wine is clear with a deep ruby colour.

## NOSE

The nose is clean with pronounced intensity, showing blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary).

## PALATE

The palate is dry, with high acidity, high tannin, medium alcohol and full body. Flavour intensity is pronounced, with flavours of blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary). The finish is long.

## CONCLUSIONS

The wine is of very good quality.
```

Partial example (palate skipped, white wine, single-category descriptors):

```md
# Still · White

## APPEARANCE

The wine is hazy with a medium lemon-green colour.

## NOSE

The nose is clean with light intensity, showing blossom, lemon and wet stones.

## CONCLUSIONS

The wine is of good quality.
```

Classification-only example:

```md
# Still · Red
```

## Verification expectations

The implementation tickets derived from this spec should cover at least:

- Golden-output tests for the full, partial, classification-only, single-category, multi-category, duplicate-label, Tannin-hidden, contradiction, and `faulty` cases.
- Determinism test: repeated generation from the same input returns identical output; no network/AI/date dependencies.
- Serializer test: single trailing newline, `#` title and `##` uppercase headings, no footer/disclaimer/identity metadata.
- Filename and payload tests: ID-based `.md` filename; clipboard/download/share receive the same string; Share passes only `text`.
- Profile-seam test: generating through a fake translator/lexicon works without Vue components or DOM; a second stub profile can implement the same interface with the same input.
