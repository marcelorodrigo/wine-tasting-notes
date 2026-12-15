# v1 domain model, Level 2 data, and visibility rules

This spec consolidates the locked domain model: ADR-0001, `GLOSSARY.md`, and the derived structured data from the Level 2 research brief (issue `#202`, branch `research/level2-tasting-model`, `docs/research/level2-tasting-model.md`). It is the build source for the static field definitions, the shared Lexicon, and derived visibility rules. It contains derived structured data and original wording only — no source filenames, titles, URLs, or marks.

Canonical vocabulary is `GLOSSARY.md`; implementation boundaries (stable i18n keys, module layout, pure engine constraints) are in `docs/spec/architecture.md` and ADR-0005.

## Scope and exclusions

v1 is strictly Level 2: four Sections, 15 Fields, the Level 2 Scales, and the Level 2 Lexicon with exact labels and order.

Excluded from v1:

- Level 3-only Fields: Other observations, Nose Development, Palate Mousse, readiness/potential for ageing.
- Level 3 scale gradations: `medium(−)/medium(+)`, expanded sweetness (`medium-dry`, `medium-sweet`, `luscious`), and rosé `salmon`.
- Level 3-only Lexicon descriptors and restructured tertiary clusters (for example split fruit-development/bottle-age clusters); v1 keeps the flat Level 2 rows.
- Alcohol ABV teaching bands (fortified or still); Alcohol keeps `low`/`medium`/`high` for every style.
- Free-text/custom descriptors; fault checklist or fault guidance.
- Wine identity metadata: name, producer, vintage, date, region, grape, price, photo.

## Wine styles, colours, and classification

**Wine styles** (mutually exclusive, stable IDs and labels):

| ID          | Label     | Meaning                                                                                                                                                                    |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `still`     | Still     | Unfortified, non-sparkling wine                                                                                                                                            |
| `sparkling` | Sparkling | Wine with significant dissolved bubbles or pressure                                                                                                                        |
| `sweet`     | Sweet     | Unfortified still sweet or dessert-style wine; sweet sparkling is `sparkling`, sweet fortified is `fortified`; residual sweetness is always captured by Palate → Sweetness |
| `fortified` | Fortified | Wine whose alcohol is raised and/or fermentation stopped by adding grape spirit                                                                                            |

**Wine colours** (stable IDs and labels): `white` White, `rose` Rosé, `red` Red. All three are offered for every style (including red sparkling, sweet, and fortified wines).

**Classification** is two required one-question-per-screen steps in fixed order: Wine style, then Wine colour. No defaults; neither screen can be skipped or cleared. Changing style or colour keeps the Tasting session but recomputes visibility and prunes incompatible picks.

**Deliberately oxidised wines** is a Tertiary cluster available to every colour and style, not a Wine style.

## Fields and scales

Stable field IDs follow `section.field`; option IDs are the label slug (lowercase, accent-stripped, non-alphanumeric runs to `-`); display labels keep the exact Level 2 wording and order. All 15 Fields are optional. No option label changes by style; Tannin is the only field hidden by colour, and Appearance → Colour changes its palette by colour.

### Appearance

| Field ID               | Label     | Kind   | Options / content (in order)                             |
| ---------------------- | --------- | ------ | -------------------------------------------------------- |
| `appearance.clarity`   | Clarity   | single | `clear` clear; `hazy` hazy, with separate hint `faulty?` |
| `appearance.intensity` | Intensity | single | `pale` pale; `medium` medium; `deep` deep                |
| `appearance.colour`    | Colour    | single | Palette by Wine colour (below)                           |

Appearance → Colour palettes:

| Wine colour | Option IDs and labels (in order)                                                    |
| ----------- | ----------------------------------------------------------------------------------- |
| `white`     | `lemon-green` lemon-green; `lemon` lemon; `gold` gold; `amber` amber; `brown` brown |
| `rose`      | `pink` pink; `pink-orange` pink-orange; `orange` orange                             |
| `red`       | `purple` purple; `ruby` ruby; `garnet` garnet; `tawny` tawny; `brown` brown         |

### Nose

| Field ID                    | Label                 | Kind        | Options / content (in order)                                   |
| --------------------------- | --------------------- | ----------- | -------------------------------------------------------------- |
| `nose.condition`            | Condition             | single      | `clean` clean; `unclean` unclean, with separate hint `faulty?` |
| `nose.intensity`            | Intensity             | single      | `light` light; `medium` medium; `pronounced` pronounced        |
| `nose.aromaCharacteristics` | Aroma characteristics | descriptors | Multi-select Descriptors from the shared Lexicon (below)       |

### Palate

| Field ID                        | Label                   | Kind        | Options / content (in order)                                            |
| ------------------------------- | ----------------------- | ----------- | ----------------------------------------------------------------------- |
| `palate.sweetness`              | Sweetness               | single      | `dry` dry; `off-dry` off-dry; `medium` medium; `sweet` sweet            |
| `palate.acidity`                | Acidity                 | single      | `low` low; `medium` medium; `high` high                                 |
| `palate.tannin`                 | Tannin                  | single      | `low` low; `medium` medium; `high` high; visible for `red` only         |
| `palate.alcohol`                | Alcohol                 | single      | `low` low; `medium` medium; `high` high                                 |
| `palate.body`                   | Body                    | single      | `light` light; `medium` medium; `full` full                             |
| `palate.flavourIntensity`       | Flavour intensity       | single      | `light` light; `medium` medium; `pronounced` pronounced                 |
| `palate.flavourCharacteristics` | Flavour characteristics | descriptors | Multi-select Descriptors from the shared Lexicon; supports Same as nose |
| `palate.finish`                 | Finish                  | single      | `short` short; `medium` medium; `long` long                             |

### Conclusions

| Field ID                   | Label         | Kind   | Options (in order)                                                                                                   |
| -------------------------- | ------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| `conclusions.qualityLevel` | Quality level | single | `faulty` faulty; `poor` poor; `acceptable` acceptable; `good` good; `very-good` very good; `outstanding` outstanding |

Conclusions has no fault checklist, fault guidance, or branching. Selecting `hazy` or `unclean` never changes Quality level or any other answer; selecting `faulty` only records the answer.

## Shared Lexicon

One shared content module owns the Level 2 Lexicon as `Category → Cluster → Descriptor`, plus field/scale definitions and hint metadata. Both descriptor pickers (Nose → Aroma characteristics and Palate → Flavour characteristics) and the Note profile read this single module.

**Categories** (fixed order):

| ID          | Label     | Definition                                                    |
| ----------- | --------- | ------------------------------------------------------------- |
| `primary`   | Primary   | Aromas and flavours from the grape and alcoholic fermentation |
| `secondary` | Secondary | Aromas and flavours from post-fermentation winemaking         |
| `tertiary`  | Tertiary  | Aromas and flavours from maturation                           |

**Stable IDs**: Descriptor ID = `${clusterId}:${slug(label)}` where `slug` is lowercase, accent-stripped, non-alphanumeric runs to `-` (for example `floral:blossom`, `herbaceous:green-bell-pepper-capsicum`, `spice:black-white-pepper`, `tertWhite:petrol-gasoline`). Repeated labels stay distinct by cluster: `yeast:cheese` and `malolactic:cheese`; `tertRed:dried-fruit` and `tertWhite:dried-fruit`; `tertRed:caramel`, `tertWhite:caramel`, `tertOxidised:caramel`. Display labels keep the exact Level 2 wording and order.

### Primary

| Cluster ID      | Cluster label  | Descriptors (in printed order)                                     |
| --------------- | -------------- | ------------------------------------------------------------------ |
| `floral`        | Floral         | blossom; rose; violet                                              |
| `greenFruit`    | Green fruit    | apple; pear; gooseberry; grape                                     |
| `citrusFruit`   | Citrus fruit   | grapefruit; lemon; lime; orange                                    |
| `stoneFruit`    | Stone fruit    | peach; apricot; nectarine                                          |
| `tropicalFruit` | Tropical fruit | banana; lychee; mango; melon; passion fruit; pineapple             |
| `redFruit`      | Red fruit      | redcurrant; cranberry; raspberry; strawberry; red cherry; red plum |
| `blackFruit`    | Black fruit    | blackcurrant; blackberry; blueberry; black cherry; black plum      |
| `herbaceous`    | Herbaceous     | green bell pepper (capsicum); grass; tomato leaf; asparagus        |
| `herbal`        | Herbal         | eucalyptus; mint; fennel; dill; dried herbs                        |
| `spice`         | Spice          | black/white pepper; liquorice                                      |
| `ripeness`      | Fruit ripeness | unripe fruit; ripe fruit; dried fruit; cooked fruit                |
| `other`         | Other          | wet stones; candy                                                  |

`black/white pepper` stays one combined descriptor. `Fruit ripeness` stays a pickable Primary cluster with its literal descriptors.

### Secondary

| Cluster ID   | Cluster label                 | Descriptors (in printed order)                                          |
| ------------ | ----------------------------- | ----------------------------------------------------------------------- |
| `yeast`      | Yeast (lees, autolysis, flor) | biscuit; pastry; bread; toasted bread; bread dough; cheese; yogurt      |
| `malolactic` | Malolactic conversion         | butter; cheese; cream                                                   |
| `oak`        | Oak                           | vanilla; cloves; coconut; cedar; charred wood; smoke; chocolate; coffee |

### Tertiary

| Cluster ID     | Cluster label               | Descriptors (in printed order)                                                                               |
| -------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `tertRed`      | Red wine                    | dried fruit; leather; earth; mushroom; meat; tobacco; wet leaves; forest floor; caramel                      |
| `tertWhite`    | White wine                  | dried fruit; orange marmalade; petrol (gasoline); cinnamon; ginger; nutmeg; almond; hazelnut; honey; caramel |
| `tertOxidised` | Deliberately oxidised wines | almond; hazelnut; walnut; chocolate; coffee; caramel                                                         |

## Visibility rules

### Fields and options

- All 15 Fields are available for all styles; style never adds, removes, or renames a Field or option.
- **Tannin** (`palate.tannin`) is hidden for `white` and `rose`, and shown for `red` (including red sparkling, sweet, and fortified wines).
- **Appearance → Colour** switches its palette by Wine colour as tabled above.
- Every other Field and option is visible for every classification.

### Lexicon filtering by Wine colour

Applies to both `nose.aromaCharacteristics` and `palate.flavourCharacteristics`.

| Cluster                                      | White  | Rosé   | Red    |
| -------------------------------------------- | ------ | ------ | ------ |
| `redFruit` (Red fruit)                       | Hidden | Shown  | Shown  |
| `blackFruit` (Black fruit)                   | Hidden | Hidden | Shown  |
| `tertRed` (Red wine)                         | Hidden | Hidden | Shown  |
| `tertWhite` (White wine)                     | Shown  | Shown  | Hidden |
| `tertOxidised` (Deliberately oxidised wines) | Shown  | Shown  | Shown  |
| All other clusters                           | Shown  | Shown  | Shown  |

### Style suggestion tags

Style never hides descriptors; it only adds **suggestion tags** to clusters:

| Style            | Suggested clusters                                               |
| ---------------- | ---------------------------------------------------------------- |
| `sparkling`      | `yeast` (Yeast)                                                  |
| `fortified`      | `yeast` (Yeast) and `tertOxidised` (Deliberately oxidised wines) |
| `still`, `sweet` | None                                                             |

### Clearing rules when Classification changes

- `setStyle`/changing Wine style clears no answers; it only updates suggestion tags and clears any transient prune notice.
- Changing Wine colour applies the ADR-0001 clearing rules and returns `PruneSummary { clearedColour, clearedTannin, removedAromaPicks, removedFlavourPicks }`:
  - Clear Appearance → Colour when the new colour's palette does not contain the answer.
  - Clear Palate → Tannin when the new colour is not `red`.
  - Remove selected descriptor IDs filtered out by the new colour from both Nose → Aroma characteristics and Palate → Flavour characteristics.
  - Preserve compatible selections.
  - Picks copied via Same as nose are pruned as ordinary flavour picks; the used flag is not restored.
- Clearing or emptying an answer deletes its session entry so skipped and unanswered fields stay equivalent. Hidden fields are never present in the session.

## Session data shape and IDs

Sessions store IDs only, never display strings:

```ts
interface TastingSession {
  classification: { style: WineStyleId | null; colour: WineColourId | null }
  answers: Partial<Record<FieldId, FieldAnswer>>
  sameAsNoseUsed: boolean
}

type FieldAnswer =
  | { fieldId: SingleSelectFieldId; optionId: string | null }
  | { fieldId: DescriptorFieldId; descriptorIds: DescriptorId[] }
```

- Single-select field answer: `{ fieldId, optionId | null }`; descriptor field answer: `{ fieldId, descriptorIds: string[] }`.
- Step IDs are `classification.style`, `classification.colour`, and the field IDs. Field IDs are the 15 IDs tabled above.
- Answers are keyed by stable ID; option IDs are per-field; descriptor IDs are cluster-scoped.
- `(faulty?)` is separate hint metadata, not part of the `hazy`/`unclean` option identity.

## Same as nose

- A one-time copy action on Palate → Flavour characteristics only: it snapshots the current Nose → Aroma characteristics descriptor IDs and merges them into the current Palate → Flavour characteristics picks as a union with no duplicates. It sets `sameAsNoseUsed` and returns the copied nose-pick count.
- It copies descriptor picks only — not Condition, Nose intensity, Appearance, Flavour intensity, or Finish.
- Hidden when Nose → Aroma characteristics has no picks, and hidden for the remainder of the Palate section in the session once used. A new session restores it.
- Copied picks become ordinary editable flavour picks; there is no live link, mirroring, or separate edit mode. Later nose edits do not change them. Generated notes print them as ordinary descriptors with no provenance wording.

## Study hints

- Hints are optional metadata keyed by stable ID in the shared content module: `field.hint`, `option.hint`, `cluster.hint`, `descriptor.hint`. A missing hint means nothing is rendered.
- Coverage: all 15 fields (how-to cues); every visible lexicon cluster (a cluster-level "what to look for" hint) and descriptor (a one-line clue); short per-option cues where the scale is sensory, including the separate `faulty?` cue on `hazy` and `unclean`. Hidden fields, clusters, and descriptors show no hint.
- Content: original, derivative study cues written for this repo, strictly Level 2 — never copied from source material, never naming the originating wine-education body or its tasting-method trademark, and never including Level 3-only content (for example ABV bands). Full hint copy is a separate reviewed content deliverable.
- Presentation: always visible inline on the question screen and inside the cluster sheet; no hover-only tooltips or info icons.
- Hints are UI-only: never stored in a Tasting session, never affect visibility or clearing, and never appear in a generated Tasting note.

## Note output implications

The default profile and serializer rules are in `docs/spec/note-generation.md`. From this domain model:

- Hidden fields are never present in the session and never emitted (Tannin for White/Rosé).
- `hazy`/`unclean` print as recorded with no contradiction commentary and never imply Quality `faulty`.
- Quality `faulty` renders as `The wine is faulty.`
- Descriptors print in lexicon order (category → cluster → descriptor), with repeated labels collapsed only within the same category group and cluster-scoped duplicates distinguished by context.
- No wine identity metadata, date, provenance, disclaimer, or hint text appears in output.
