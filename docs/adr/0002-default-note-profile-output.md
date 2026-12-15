# Default tasting note profile output

v1 ships one default structured **Note profile** that turns a **Tasting session** into deterministic, copyable text. This ADR locks its output shape and omission rules; the exact per-field sentence templates and profile contract belong to the note generation ticket (#208).

## Decisions

Output shape:

- First line is the classification header: `<Wine style> · <Wine colour>`, using canonical labels, e.g. `Still · Red`.
- Then fixed-order section headings in uppercase: `APPEARANCE`, `NOSE`, `PALATE`, `CONCLUSIONS`, separated by blank lines.
- Each section is one concise prose block built from deterministic sentence templates in field order.
- Descriptors are listed in lexicon order, grouped by category with parenthetical labels `(primary)`, `(secondary)`, `(tertiary)` when picks span more than one category. When all picks in a field belong to one category, no category label is printed.
- Unanswered fields are omitted; a section with no answers is omitted entirely. Classification-only output is just the classification header.
- Fields hidden by the visibility rules are never emitted (e.g. Tannin for white and rosé).
- The `(faulty?)` hint is never emitted; output uses `Hazy` / `Unclean`.
- Picks copied via **Same as nose** print as ordinary flavour descriptors with no "same as nose" provenance.
- Output contains no wine identity metadata and no date. It is fully deterministic: no AI or network calls.

Full example:

```text
Still · Red

APPEARANCE
Clear, deep ruby.

NOSE
Clean, pronounced intensity. Aromas: blackcurrant, blackberry and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary).

PALATE
Dry, high acidity, high tannin, medium alcohol, full body, pronounced flavour intensity. Flavours: blackcurrant, blackberry and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary). Long finish.

CONCLUSIONS
Very good.
```

Partial example (palate skipped, white wine, one-category picks simplified):

```text
Still · White

APPEARANCE
Hazy, medium lemon-green.

NOSE
Clean, light intensity. Aromas: blossom, lemon and wet stones.

CONCLUSIONS
Good.
```

## Considered Options

- **Key-value lines under each heading** (`Clarity: Clear`): rejected in favour of concise prose that reads like a tasting note.
- **One unheaded flowing paragraph**: rejected; section headings keep the four-section structure scannable.
- **Category labels on every descriptor field**: rejected; labels appear only when picks span multiple categories.

## Consequences

- Issue #208 defines the exact template contract and sentence templates against this locked shape.
- Issue #207 owns the copy/download/share UI interactions that present the generated text.

## Export format (added by #207)

Copy, Download, and Share all emit the same Markdown string of the Tasting note, and Download saves a `.md` file. The content shape above is unchanged; exact Markdown syntax, heading levels, and filename convention belong to issue #208.
