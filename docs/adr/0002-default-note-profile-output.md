# Default tasting note profile output

v1 ships one default structured **Note profile** that turns a **Tasting session** into deterministic, copyable text. This ADR locks its output shape and omission rules. The exact per-field sentence templates, profile contract, and Markdown serialization are locked in `docs/spec/note-generation.md` (#208). The profile uses natural narrative prose ("Variant B" from #208), which supersedes the terse examples originally sketched here.

## Decisions

Output shape:

- First line is the Markdown H1 classification header: `# <Wine style> · <Wine colour>`, using canonical labels, e.g. `# Still · Red`.
- Then fixed-order H2 section headings in uppercase: `## APPEARANCE`, `## NOSE`, `## PALATE`, `## CONCLUSIONS`, separated by blank lines.
- Each section is one concise narrative prose block built from deterministic sentence templates in field order.
- Descriptors are listed in lexicon order, grouped by category with semicolon-separated groups and lowercase parenthetical labels `(primary)`, `(secondary)`, `(tertiary)` when picks span more than one category. When all picks in a field belong to one category, no category label is printed. Repeated identical labels within one category collapse to a single occurrence; see `docs/spec/note-generation.md` for exact rules.
- Unanswered fields are omitted; a section with no answers is omitted entirely. Classification-only output is just the classification header (`# Still · Red`).
- Fields hidden by the visibility rules are never emitted (e.g. Tannin for white and rosé).
- The `(faulty?)` hint is never emitted; output uses the recorded `hazy` / `unclean` wording inside the Appearance/Nose sentences. Contradictory or faulty answers are printed as recorded with no commentary; quality `faulty` renders as `The wine is faulty.`
- Picks copied via **Same as nose** print as ordinary flavour descriptors with no "same as nose" provenance.
- Output contains no wine identity metadata, no date, no disclaimer, and no footer. It is fully deterministic: no AI or network calls.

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

Partial example (palate skipped, white wine, one-category picks simplified):

```md
# Still · White

## APPEARANCE

The wine is hazy with a medium lemon-green colour.

## NOSE

The nose is clean with light intensity, showing blossom, lemon and wet stones.

## CONCLUSIONS

The wine is of good quality.
```

## Considered Options

- **Key-value lines under each heading** (`Clarity: Clear`): rejected in favour of concise prose that reads like a tasting note.
- **One unheaded flowing paragraph**: rejected; section headings keep the four-section structure scannable.
- **Category labels on every descriptor field**: rejected; labels appear only when picks span multiple categories.

## Consequences

- Issue #208 defines the exact template contract, sentence templates, profile seam, and export format in `docs/spec/note-generation.md`.
- Issue #207 owns the copy/download/share UI interactions that present the generated text.

## Export format (added by #207, completed by #208)

Copy, Download, and Share all emit the same Markdown string from one serializer: `#` classification title, `##` uppercase section headings, prose blocks, and exactly one trailing newline. Download saves `tasting-note-<styleId>-<colourId>.md` using stable ASCII IDs (for example `tasting-note-still-red.md`). Share passes only `{ text: markdown }` to `navigator.share`; clipboard content is byte-identical to the downloaded file. See `docs/spec/note-generation.md`.
