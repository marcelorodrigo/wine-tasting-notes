# v1 tasting domain model and visibility rules

The v1 app records a Level 2 tasting across Still, Sparkling, Sweet, and Fortified wines in White, Rosé, and Red. This ADR locks the domain model, style and colour visibility rules, shared lexicon shape, Same as nose behaviour, and hint metadata so the build tickets follow one model. Canonical vocabulary lives in `GLOSSARY.md`; the Level 2 field, scale, and lexicon data is the research brief in issue #202.

## Decisions

### Scope

- v1 stays strictly on the Level 2 model: four sections, 15 fields, Level 2 scales, and the Level 2 lexicon with exact labels and order.
- Excluded from v1: Level 3-only fields (Other observations, Development, Mousse, readiness/potential for ageing), Level 3 scale gradations, `salmon`, Level 3-only lexicon descriptors, and alcohol ABV teaching bands.
- No wine identity metadata fields in v1: no name, producer, vintage, date, region, grape, price, or photo.
- The descriptor picker offers only the fixed Level 2 lexicon; free-text/custom descriptors are out.
- `Fruit ripeness` stays a pickable Primary cluster with its literal Level 2 descriptors (`unripe fruit`, `ripe fruit`, `dried fruit`, `cooked fruit`).
- `black/white pepper` stays one combined descriptor as printed.
- No fault checklist or fault guidance. The `(faulty?)` hint stays attached to `hazy` and `unclean` as a separate hint string; selecting them never auto-sets Conclusions → Quality level to `faulty`.

### Styles, colours, and classification flow

- Four mutually exclusive **Wine styles**: `still`, `sparkling`, `sweet`, `fortified`.
  - `sweet` means unfortified still sweet/dessert wine. Sweet sparkling is classified as `sparkling`; sweet fortified as `fortified`. Residual sweetness is always captured by Palate → Sweetness.
  - `Deliberately oxidised` is a tertiary lexicon cluster, not a style.
- Three **Wine colours**: `white`, `rose`, `red`. All three are offered for every style.
- Classification is two required one-question-per-screen steps in fixed order: **Wine style**, then **Wine colour**. No default selection; the step cannot advance until an option is chosen. Colour order is White → Rosé → Red.
- Changing style or colour keeps the tasting session but recomputes visibility and prunes incompatible picks.

### Visibility and filtering

Field visibility:

- All 15 fields are available for all styles. No field is added or hidden by style.
- **Tannin** is hidden for `white` and `rose`, and shown for `red` (including red sparkling, sweet, and fortified wines).
- Appearance → Colour palette switches by wine colour: white (`lemon-green`, `lemon`, `gold`, `amber`, `brown`), rosé (`pink`, `pink-orange`, `orange`), red (`purple`, `ruby`, `garnet`, `tawny`, `brown`).
- No Level 2 option label changes by style. Alcohol is `low`/`medium`/`high` for every style.

Lexicon filtering by wine colour:

| Cluster                                | White  | Rosé   | Red    |
| -------------------------------------- | ------ | ------ | ------ |
| Primary — Red fruit                    | Hidden | Shown  | Shown  |
| Primary — Black fruit                  | Hidden | Hidden | Shown  |
| Tertiary — Red wine                    | Hidden | Hidden | Shown  |
| Tertiary — White wine                  | Shown  | Shown  | Hidden |
| Tertiary — Deliberately oxidised wines | Shown  | Shown  | Shown  |

All other Primary and Secondary clusters are shown for every colour. The same filters apply to both Nose → Aroma characteristics and Palate → Flavour characteristics.

Style behaviour:

- Style never hides descriptors; it only adds **suggestion tags** to clusters: `sparkling` → Yeast cluster; `fortified` → Yeast and Deliberately oxidised wines clusters; `still` and `sweet` → none.

Clearing rules when classification changes:

- Clear Appearance → Colour if its palette changes.
- Clear Palate → Tannin if the new colour is not `red`.
- Remove any selected descriptors filtered out by the new colour from both Nose and Palate.
- Preserve compatible selections.
- Copied Same as nose picks are pruned as ordinary picks; the action stays hidden if already used in the current Palate section.

### Shared lexicon ownership and data shape

- One shared content module owns the Level 2 lexicon as `Category → Cluster → Descriptor`, plus the field/scale definitions and hint metadata. Both descriptor pickers and note generation read the same data.
- Stable IDs:
  - Categories: `primary`, `secondary`, `tertiary`.
  - Clusters: `floral`, `greenFruit`, `citrusFruit`, `stoneFruit`, `tropicalFruit`, `redFruit`, `blackFruit`, `herbaceous`, `herbal`, `spice`, `ripeness`, `other`, `yeast`, `malolactic`, `oak`, `tertRed`, `tertWhite`, `tertOxidised`.
  - Descriptors: `${clusterId}:${slug(label)}` (lowercase, accent-stripped, non-alphanumeric runs to `-`), so repeated labels such as `cheese`, `dried fruit`, and `caramel` stay distinct by cluster.
- Field IDs: `appearance.clarity`, `appearance.intensity`, `appearance.colour`, `nose.condition`, `nose.intensity`, `nose.aromaCharacteristics`, `palate.sweetness`, `palate.acidity`, `palate.tannin`, `palate.alcohol`, `palate.body`, `palate.flavourIntensity`, `palate.flavourCharacteristics`, `palate.finish`, `conclusions.qualityLevel`.
- Answers are stored by ID: single-select `{ fieldId, optionId | null }`; descriptor fields `{ fieldId, descriptorIds: string[] }`. Sessions never store display strings.
- Display labels keep exact Level 2 wording and order. The `faulty?` hint is separate metadata, not part of the `hazy`/`unclean` option identity.

### Same as nose

- A one-time copy action on Palate → Flavour characteristics: it snapshots the current Nose → Aroma characteristics descriptor IDs into the palate flavour picks. The copies are then ordinary editable flavour picks; there is no live link, and later nose edits do not change them.
- The action copies only descriptor picks: not condition, intensity, appearance, flavour intensity, or finish.
- The action is hidden when nose has no picks. After use it is hidden for the remainder of the Palate section in that session. A new session restores it.
- The copy control mechanism (button, sheet, or other) is a wizard-flow decision for issue #207.

### Study hints

- Hints are optional metadata keyed by stable ID in the shared content module: `field.hint`, `option.hint`, `cluster.hint`, `descriptor.hint`. Missing hint means no hint is rendered. Hints use i18n keys and are never stored in a tasting session, never affect visibility/clearing, and never appear in a generated tasting note.
- Coverage: all 15 fields and every visible lexicon cluster and descriptor. Hidden fields, clusters, and descriptors show no hint.
- Granularity: each cluster sheet shows a cluster-level "what to look for" hint plus a one-line clue per descriptor. Each single-select field shows a field-level "how to assess" hint plus short per-option cues where the scale is sensory.
- Presentation: always-visible, mobile-friendly inline hints on the question screen and inside the cluster sheet; no hover-only tooltips or hidden info icons. Exact layout and interaction details belong to issue #207.
- Content: original, derivative study cues written for this repo, strictly scoped to Level 2 content and never copying source material or naming the originating body or its method. If Level 3-only study cues such as ABV bands are wanted later, reopening this scope is required.
- Issue #206 records the schema, rules, and representative examples. The full hint copy is a separate reviewed content deliverable.

## Considered Options

- **Softer lexicon filtering** (show all primary clusters and filter only colour-scoped tertiary rows and Tannin): rejected in favour of hiding Red fruit for white and Black fruit for white/rosé, matching the colour pedagogy.
- **`Sweet` as any sweet wine including sparkling/fortified**: rejected; production style takes precedence and residual sweetness lives on Palate → Sweetness.
- **Tannin optional for rosé**: rejected; hidden for white and rosé, shown for red only.
- **Live linked Same as nose**: rejected; a one-time editable snapshot avoids surprising divergence when the nose changes.
- **Free-text descriptor escape hatch**: rejected for v1; fixed lexicon only.
- **Tap-to-reveal hints**: rejected; hints are always visible inline so they help identification in the moment.

## Consequences

- Build tickets must derive visible fields and descriptor clusters from the classification, prune answers on classification change, and keep the shared lexicon as the single source for both pickers and note generation.
- Exact prompt copy and hint layout live in issue #207; note template contract and full hint copy are separate deliverables.
