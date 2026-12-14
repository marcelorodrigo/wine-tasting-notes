# Level 2 Tasting Model, Styles, and Visibility Rules

Research brief for ticket #202. It is derived from the owner-provided reference material: the current Level 2 grid and Level 2 lexicon, with the Level 3 reference used only to corroborate and clarify. **v1 scope is Level 2.** Level 3 fields, scale gradations, and lexicon items are recorded as deltas and excluded from v1.

**Legend**

- **Fact** — directly stated or printed in the owner-provided reference material.
- **Proposal** — a product/domain recommendation not stated in the reference.
- **Level 3 only** — present in the Level 3 reference; excluded from v1.

---

## 1. Level 2 Grid: Sections, Fields, Scales, and Options

### 1.1 Structure

**Facts**

- The grid has four sections in fixed order: **Appearance → Nose → Palate → Conclusions**.
- There are 15 fields in total: 3 in Appearance, 3 in Nose, 8 in Palate, and 1 in Conclusions.
- Hyphen-separated lines are option scales; the companion Level 3 grid notes state that exactly one option must be selected from a hyphen-separated line. The Level 2 grid prints the same hyphen convention, though it does not include the student notes.
- Lines beginning `e.g.` are prompts, not restricted single-select scales. In the Level 2 grid, `Aroma characteristics` and `Flavour characteristics` both read `e.g. primary, secondary, tertiary`.
- The grid itself contains no style rows (no still/sparkling/sweet/fortified branches) and no colour-independent fault list. Its only branching structure is the three-way **Colour** palette by wine colour.
- Product scope (owner decision, not a grid fact): classification is the only required part of the wizard; every tasting field is skippable.

### 1.2 Appearance

| Field | Control | Options (in printed order) | Notes |
| --- | --- | --- | --- |
| Clarity | Single-select | `clear`; `hazy (faulty?)` | **Fact.** `(faulty?)` is printed as part of the hazy entry, not a separate option. |
| Intensity | Single-select | `pale`; `medium`; `deep` | **Fact.** |
| Colour — white | Single-select palette | `lemon-green`; `lemon`; `gold`; `amber`; `brown` | **Fact.** Shown when wine colour is white. |
| Colour — rosé | Single-select palette | `pink`; `pink-orange`; `orange` | **Fact.** Shown when wine colour is rosé. The Level 3 grid uses `salmon` instead of `pink-orange`; see §5. |
| Colour — red | Single-select palette | `purple`; `ruby`; `garnet`; `tawny`; `brown` | **Fact.** Shown when wine colour is red. |

**Modeling note (Proposal):** store `hazy` and `unclean` as option IDs with the parenthetical `(faulty?)` as a separate hint/helper string, so UI copy can style or localize it without changing the option identity. Same approach for Nose → Condition.

### 1.3 Nose

| Field | Control | Options / content | Notes |
| --- | --- | --- | --- |
| Condition | Single-select | `clean`; `unclean (faulty?)` | **Fact.** Parenthetical is a prompt/hint, not an automatic fault diagnosis. |
| Intensity | Single-select | `light`; `medium`; `pronounced` | **Fact.** Level 2 uses a three-point scale. |
| Aroma characteristics | Multi-select descriptors drawn from the lexicon | `e.g. primary, secondary, tertiary` | **Fact** that the grid gives `e.g.` prompts rather than fixed scale options. **Proposal:** implement as descriptor picker over the Level 2 lexicon (§2), grouped by primary/secondary/tertiary. |

### 1.4 Palate

| Field | Control | Options / content | Notes |
| --- | --- | --- | --- |
| Sweetness | Single-select | `dry`; `off-dry`; `medium`; `sweet` | **Fact.** Four-point Level 2 scale. |
| Acidity | Single-select | `low`; `medium`; `high` | **Fact.** Three-point scale. |
| Tannin | Single-select | `low`; `medium`; `high` | **Fact** that the field/options are printed without colour caveat. **Proposal:** show for red only; hide for white and rosé (see §3). |
| Alcohol | Single-select | `low`; `medium`; `high` | **Fact** for the labels. No thresholds and no fortified-specific line appear in the Level 2 grid; see §3 and §5. |
| Body | Single-select | `light`; `medium`; `full` | **Fact.** |
| Flavour intensity | Single-select | `light`; `medium`; `pronounced` | **Fact.** |
| Flavour characteristics | Multi-select descriptors drawn from the lexicon | `e.g. primary, secondary, tertiary` | **Fact** prompt format. **Proposal:** same descriptor picker/filtering as Nose → Aroma characteristics, with a `Same as nose` convenience (§4.2). |
| Finish | Single-select | `short`; `medium`; `long` | **Fact.** |

### 1.5 Conclusions

| Field | Control | Options (in printed order) | Notes |
| --- | --- | --- | --- |
| Quality level | Single-select | `faulty`; `poor`; `acceptable`; `good`; `very good`; `outstanding` | **Fact.** Only Conclusions field at Level 2. There is no readiness-for-drinking field at Level 2. |

### 1.6 Suggested stable field identifiers (Proposal)

| Section | Field | Suggested key |
| --- | --- | --- |
| Appearance | Clarity | `appearance.clarity` |
| Appearance | Intensity | `appearance.intensity` |
| Appearance | Colour (palette by wine colour) | `appearance.colour` |
| Nose | Condition | `nose.condition` |
| Nose | Intensity | `nose.intensity` |
| Nose | Aroma characteristics | `nose.aromaCharacteristics` |
| Palate | Sweetness | `palate.sweetness` |
| Palate | Acidity | `palate.acidity` |
| Palate | Tannin | `palate.tannin` |
| Palate | Alcohol | `palate.alcohol` |
| Palate | Body | `palate.body` |
| Palate | Flavour intensity | `palate.flavourIntensity` |
| Palate | Flavour characteristics | `palate.flavourCharacteristics` |
| Palate | Finish | `palate.finish` |
| Conclusions | Quality level | `conclusions.qualityLevel` |

**Proposal:** model each single-select field as `{ fieldId, optionId | null }`, preserving option order and exact labels. Model descriptor fields as `{ fieldId, descriptorIds: string[] }` where descriptor IDs are category/cluster-scoped (see §5 on duplicate labels).

---

## 2. Level 2 Aroma / Flavour Lexicon

### 2.1 Category definitions (Facts)

| Category | Definition printed in the Level 2 lexicon |
| --- | --- |
| Primary | Aromas and flavours from the grape and alcoholic fermentation |
| Secondary | Aromas and flavours from post-fermentation winemaking |
| Tertiary | Aromas and flavours from maturation |

The same lexicon backs both **Nose → Aroma characteristics** and **Palate → Flavour characteristics**.

### 2.2 Primary characteristics

| Cluster | Descriptors (in printed order) |
| --- | --- |
| Floral | blossom; rose; violet |
| Green fruit | apple; pear; gooseberry; grape |
| Citrus fruit | grapefruit; lemon; lime; orange |
| Stone fruit | peach; apricot; nectarine |
| Tropical fruit | banana; lychee; mango; melon; passion fruit; pineapple |
| Red fruit | redcurrant; cranberry; raspberry; strawberry; red cherry; red plum |
| Black fruit | blackcurrant; blackberry; blueberry; black cherry; black plum |
| Herbaceous | green bell pepper (capsicum); grass; tomato leaf; asparagus |
| Herbal | eucalyptus; mint; fennel; dill; dried herbs |
| Spice | black/white pepper; liquorice |
| Fruit ripeness | unripe fruit; ripe fruit; dried fruit; cooked fruit |
| Other | wet stones; candy |

**Notes**

- `black/white pepper` is printed as a single combined descriptor. **Proposal:** keep it as one descriptor in v1, or split into `black pepper` and `white pepper` if finer filtering is desired; decide before data freeze.
- `Fruit ripeness` is printed as a cluster alongside aroma clusters, although its descriptors (`unripe fruit`, `ripe fruit`, `dried fruit`, `cooked fruit`) describe ripeness/cooking state rather than specific aromas. **Fact** that it is part of the Level 2 lexicon table; see §5 for modeling ambiguity.

### 2.3 Secondary characteristics

| Cluster | Descriptors (in printed order) |
| --- | --- |
| Yeast (lees, autolysis, flor) | biscuit; pastry; bread; toasted bread; bread dough; cheese; yogurt |
| Malolactic conversion | butter; cheese; cream |
| Oak | vanilla; cloves; coconut; cedar; charred wood; smoke; chocolate; coffee |

### 2.4 Tertiary characteristics

| Row label | Descriptors (in printed order) | Scope note |
| --- | --- | --- |
| Red wine | dried fruit; leather; earth; mushroom; meat; tobacco; wet leaves; forest floor; caramel | Printed as a colour-scoped row (`Red wine`). |
| White wine | dried fruit; orange marmalade; petrol (gasoline); cinnamon; ginger; nutmeg; almond; hazelnut; honey; caramel | Printed as a colour-scoped row (`White wine`). |
| Deliberately oxidised wines | almond; hazelnut; walnut; chocolate; coffee; caramel | Printed as a separate row, not colour-scoped; no rosé row exists. |

### 2.5 Cross-check against the Level 3 reference

The Level 3 reference has the same three-category model but expands many clusters and renames/splits several. **All Level 3-only items below are excluded from v1** (v1 keeps the Level 2 lexicon as printed).

#### Primary characteristics deltas

| Level 2 cluster | Level 3 cluster/label | Level 3-only additions (excluded from v1) | Level 2-only / wording differences | Notes |
| --- | --- | --- | --- | --- |
| Floral | Floral | acacia; honeysuckle; chamomile; elderflower; geranium | — | Level 3 keeps blossom, rose, violet. |
| Green fruit | Green fruit | pear drop; quince | — | Level 3 order: apple, gooseberry, pear, pear drop, quince, grape. |
| Citrus fruit | Citrus fruit | orange peel; lemon peel; `lime (juice or zest?)` wording | Level 2-only plain `orange`; plain `lime` | Level 3 replaces plain `orange` with `orange peel` and parenthesizes `lime`. |
| Stone fruit | Stone fruit | — | — | Identical descriptors. |
| Tropical fruit | Tropical fruit | — | — | Identical descriptors. |
| Red fruit | Red fruit | — | — | Identical descriptors. |
| Black fruit | Black fruit | bramble | — | — |
| Fruit ripeness | No equivalent cluster; Level 3 uses cluster `Dried/cooked fruit` plus key question `under-ripe or ripe or over-ripe?` | fig; prune; raisin; sultana; kirsch; jamminess; baked/stewed fruits; preserved fruits | Level 2's generic `unripe fruit`, `ripe fruit`, `dried fruit`, `cooked fruit` cluster is not printed at Level 3 | Material semantic difference. v1 keeps the Level 2 `Fruit ripeness` cluster. |
| Herbaceous | Herbaceous | blackcurrant leaf | — | — |
| Herbal | Herbal | medicinal; lavender | Level 2-only `dried herbs` (not printed at Level 3) | — |
| Spice | Pungent spice | — | Label `Spice` at Level 2 | Label renamed at Level 3; descriptors identical. |
| Other | Other | flint; wet wool | Level 2-only `candy` (not printed at Level 3) | — |

**Level 3-only primary guidance (excluded from v1 fields):** Level 3 prints key questions per category (`delicate or intense?`, `simple or complex?`, `generic or well-defined?`, `fresh or cooked?`, `under-ripe or ripe or over-ripe?`). Level 2 lexicon prints no key-question column.

#### Secondary characteristics deltas

| Level 2 cluster | Level 3 cluster/label | Level 3-only additions (excluded from v1) | Level 2-only / wording differences | Notes |
| --- | --- | --- | --- | --- |
| Yeast (lees, autolysis, flor) | Yeast (lees, autolysis) | toast; brioche | Level 2 `toasted bread`; `yogurt`; `flor` in cluster label | Level 3 writes `toast` where Level 2 writes `toasted bread`; Level 3 drops `flor` and `yogurt`, adds `brioche`. v1 keeps Level 2 wording. |
| Malolactic conversion | MLF | — | Label `Malolactic conversion` at Level 2 | Label abbreviation only; descriptors identical (`butter`, `cheese`, `cream`). |
| Oak | Oak | nutmeg; butterscotch; toast; resinous | — | Level 3 keeps vanilla, cloves, coconut, cedar, charred wood, smoke, chocolate, coffee. |

#### Tertiary characteristics deltas

| Level 2 row | Level 3 structure | Level 3-only additions (excluded from v1) | Level 2-only / wording differences | Notes |
| --- | --- | --- | --- | --- |
| Red wine | Split into `Fruit development (red)` and `Bottle age (red)` | Fruit development (red): fig; prune; tar; dried blackberry; dried cranberry; cooked blackberry; cooked red plum; `etc.` open-ended. Bottle age (red): game; vegetal; savoury; meaty; farmyard (retains leather, forest floor, earth, mushroom, tobacco, wet leaves) | Level 2 `dried fruit` (generic); `meat` (Level 3 uses `meaty`); `caramel` (moved to Deliberate oxidation at Level 3); Level 2 row is closed list | v1 keeps the single `Red wine` row and its exact Level 2 descriptor list. |
| White wine | Split into `Fruit development (white)` and `Bottle age (white)` | Fruit development (white): dried apricot; marmalade; dried apple; dried banana; `etc.` open-ended. Bottle age (white): kerosene; toast; nutty; mushroom; hay (retains petrol, cinnamon, ginger, nutmeg, honey) | Level 2 `dried fruit` (generic); `orange marmalade` (Level 3 prints `marmalade`); `petrol (gasoline)` (Level 3 prints `petrol`); `almond`; `hazelnut`; `caramel` (moved to Deliberate oxidation at Level 3) | v1 keeps the single `White wine` row and its exact Level 2 list. |
| Deliberately oxidised wines | Deliberate oxidation | marzipan; toffee | Label wording `Deliberately oxidised wines` vs `Deliberate oxidation` | Level 3 keeps almond, hazelnut, walnut, chocolate, coffee, caramel. v1 keeps Level 2 label. |

**Structural delta (excluded from v1):** Level 3 orders tertiary as `Deliberate oxidation`, then `Fruit development (white)`, `Fruit development (red)`, `Bottle age (white)`, `Bottle age (red)`. Level 2 uses `Red wine`, `White wine`, `Deliberately oxidised wines`.

### 2.6 Consolidated list: Level 3-only fields, scale gradations, and lexicon items excluded from v1

#### Fields

- Appearance → **Other observations** (`e.g. legs/tears, deposit, pétillance, bubbles`).
- Nose → **Development** (`youthful` – `developing` – `fully developed` – `tired/past its best`).
- Palate → **Mousse** (`delicate` – `creamy` – `aggressive`).
- Conclusions → **Level of readiness for drinking/potential for ageing** (`too young` – `can drink now, but has potential for ageing` – `drink now: not suitable for ageing or further ageing` – `too old`).
- Conclusions → `Assessment of Quality` subheading grouping Quality level and readiness (Level 2 prints only Quality level).
- Palate → Alcohol **`fortified wines: low – medium – high`** secondary line and the Level 3 reference's fortified ABV bands (`low: 15–16.4% abv`; `medium: 16.5–18.4% abv`; `high: 18.5% abv and above`). Also the Level 3 reference's general still-wine bands (`low: below 11% abv`; `medium: 11–13.9% abv`; `high: 14% abv and above`). None of these appear in the Level 2 grid.

#### Scale gradations

- Nose → Intensity: Level 2 `light – medium – pronounced`; Level 3 adds `medium(−)` and `medium(+)`.
- Palate → Sweetness: Level 2 `dry – off-dry – medium – sweet`; Level 3 expands to `dry – off-dry – medium-dry – medium-sweet – sweet – luscious` (adds `medium-dry`, `medium-sweet`, `luscious`).
- Palate → Acidity, Tannin, Body, Flavour intensity, Finish: Level 2 three-point scales; Level 3 adds `medium(−)` and `medium(+)` around `medium` for each.
- Appearance → Colour — rosé: Level 2 `pink – pink-orange – orange`; Level 3 grid `pink – salmon – orange` (`salmon` excluded from v1).

#### Lexicon items and cluster names (Level 3 only; excluded from v1)

- **Primary additions:** acacia, honeysuckle, chamomile, elderflower, geranium; pear drop, quince; orange peel, lemon peel, `lime (juice or zest?)`; bramble; `Dried/cooked fruit` cluster and its descriptors (fig, prune, raisin, sultana, kirsch, jamminess, baked/stewed fruits, preserved fruits); blackcurrant leaf; medicinal, lavender; flint, wet wool; Level 3 key-question prompts.
- **Secondary additions:** toast, brioche, nutmeg, butterscotch, toast (Oak), resinous; renamed `Yeast (lees, autolysis)` and `MLF`; removal of `flor`, `yogurt`, `toasted bread` from the Level 3 yeast list.
- **Tertiary additions/reorganization:** fig, prune, tar, dried blackberry, dried cranberry, cooked blackberry, cooked red plum; dried apricot, marmalade, dried apple, dried banana; kerosene, toast, nutty, mushroom, hay; game, vegetal, savoury, meaty, farmyard; marzipan, toffee; split `Fruit development (white)/(red)` and `Bottle age (white)/(red)`; renamed `Deliberate oxidation`.

---

## 3. Wine Styles and Proposed Visibility Matrix

### 3.1 What the reference supports (Facts) versus what it leaves open

**Facts from the reference material**

- The Level 2 grid is style-agnostic. It has no rows or options for still, sparkling, sweet, or fortified; only the `Colour` field branches into white, rosé, and red.
- The Level 2 lexicon contains implicit style signals but no formal style rules: `Yeast (lees, autolysis, flor)`, `Malolactic conversion`, `Oak`, and the tertiary row `Deliberately oxidised wines`.
- The Level 2 lexicon has no rosé tertiary row: only `Red wine`, `White wine`, and `Deliberately oxidised wines`.
- The Level 3 reference discusses sparkling wine (mousse; appearance bubbles/pétillance), fortified wine (separate alcohol line and ABV bands), sweet wine (sweetness scale and examples), and still red/white/rosé colour presentation. These corroborate the style set, but the Level 3-only fields and gradations are outside v1.
- The Level 3 reference's explanatory text states that tannin "should be assessed for all red wines, but does not need to be commented on for white wines." It does not address rosé tannin.
- Owner scope (not a reference fact): v1 covers all Level 2 wine styles — still red/white/rosé, sparkling, sweet, and fortified.

### 3.2 Proposed style taxonomy and classification values

| Style key | Label | Proposed definition / scope | Colour options | Basis / caveat |
| --- | --- | --- | --- | --- |
| `still` | Still | Unfortified, non-sparkling table wine; white, rosé, or red (dry to off-dry; sweet still wines use `sweet`) | white; rosé; red | Owner scope; Level 2 colour palettes. |
| `sparkling` | Sparkling | Wine with significant dissolved bubbles/pressure; white, rosé, or red; dry to sweet | white; rosé; red (red less common but valid) | Owner scope; Level 3 reference discusses sparkling/mousse/bubbles. Level 3-only Mousse excluded from v1. |
| `sweet` | Sweet | Unfortified sweet/dessert-style wine; white, rosé, or red. **Proposal:** sweet sparkling is classified as `sparkling` and sweet fortified as `fortified`, with residual sweetness captured by Palate → Sweetness | white; rosé; red | Owner scope; Level 2 sweetness scale. Overlap semantics are an open question (§5). |
| `fortified` | Fortified | Grape spirit added to raise alcohol and/or stop fermentation; white, rosé, or red; dry to sweet | white; rosé; red | Owner scope; Level 3 reference's fortified alcohol line/ABV bands. |

**Proposal:** Treat `deliberately oxidised` as a cross-cutting tertiary descriptor group (`Deliberately oxidised wines`) rather than a fifth mutually exclusive style. It is available across styles/colours (emphasized for fortified and nutty/oxidative styles), because the reference lists it as a lexicon row, not a classification category. Open question: whether to add a classification toggle/style later.

### 3.3 Field visibility by colour and style (Proposal unless marked Fact)

| Field | White | Rosé | Red | Style notes |
| --- | --- | --- | --- | --- |
| Appearance → Clarity | Show | Show | Show | All styles; `(faulty?)` hint only. |
| Appearance → Intensity | Show | Show | Show | All styles. |
| Appearance → Colour | Show | Show | Show | Palette switches by colour: white / rosé / red. All styles use the same three palettes; no style-specific palette in Level 2. |
| Nose → Condition | Show | Show | Show | All styles. |
| Nose → Intensity | Show | Show | Show | All styles; Level 2 three-point labels. |
| Nose → Aroma characteristics | Show | Show | Show | All styles; descriptor filtering per §3.4. `Same as nose` applies to Palate screen. |
| Palate → Sweetness | Show | Show | Show | All styles; same Level 2 four-point labels. |
| Palate → Acidity | Show | Show | Show | All styles. |
| Palate → Tannin | **Hide** | **Hide** | **Show** | **Proposal** based on Level 3 text for red/white; Level 2 grid prints field for all. Hide for white/rosé; show for red (including red sparkling/sweet/fortified). Rosé edge is an open question. |
| Palate → Alcohol | Show | Show | Show | All styles; labels unchanged. **Proposal:** for `fortified`, show style-specific ABV guidance from Level 3 reference while keeping L2 `low/medium/high` values; whether to include guidance in v1 is open. |
| Palate → Body | Show | Show | Show | All styles. |
| Palate → Flavour intensity | Show | Show | Show | All styles. |
| Palate → Flavour characteristics | Show | Show | Show | All styles; same lexicon/filter as nose; `Same as nose` convenience (§4.2). |
| Palate → Finish | Show | Show | Show | All styles. |
| Conclusions → Quality level | Show | Show | Show | All styles; same Level 2 six-point scale. |

**Style-level summary**

| Style | Hidden / added / modified fields | Option-set changes | Descriptor handling (Proposal) |
| --- | --- | --- | --- |
| Still | No style-specific field changes; Tannin hidden for white/rosé per colour matrix | Colour palette by colour; no other Level 2 option changes | Descriptor filters per §3.4. |
| Sparkling | No L2 field added. Level 3-only `Mousse` and `Other observations` remain excluded from v1 | No option-set changes; Tannin hidden white/rosé, shown red | No hard style filter; surface secondary Yeast/lees/autolysis descriptors as suggested picks; full lexicon otherwise subject to colour filters. |
| Sweet | No L2 field added; Level 3-only extra sweetness gradations excluded from v1 | Sweetness uses exact Level 2 four-point scale (no `luscious` etc.) | No style-specific descriptor hide; tertiary rows by colour; deliberate oxidation optional; honey/dried-fruit/caramel descriptors naturally available via L2 list. |
| Fortified | No L2 field added; Level 3-only separate fortified alcohol line/ABV bands are not new v1 fields | Alcohol labels remain `low/medium/high`; **Proposal:** style-specific help thresholds (`15–16.4%`, `16.5–18.4%`, `>=18.5% abv`) from Level 3 reference; open question whether v1 shows them | No descriptors removed; surface `Deliberately oxidised wines` trio and yeast/flor cluster prominently; Tannin hidden white/rosé, shown red. |

**Key finding (Fact + Proposal):** In the Level 2 grid, no option *label* changes by style and no field is officially style-conditional. The only printed option-set change is the Appearance → Colour palette by wine colour. All other visibility changes above (tannin hiding, fortified alcohol guidance, descriptor filtering) are **proposals** derived from wine knowledge and Level 3 explanatory text.

### 3.4 Proposed lexicon visibility / filtering matrix

The Level 2 lexicon does *not* explicitly restrict primary aroma descriptors by wine colour; the only explicitly colour-scoped rows are the tertiary `Red wine` and `White wine` rows. The following is therefore a **recommended proposal**, with a softer alternative noted below.

| Lexicon group | White | Rosé | Red | Proposal notes |
| --- | --- | --- | --- | --- |
| Primary — Floral, Green fruit, Citrus fruit, Stone fruit, Tropical fruit, Herbaceous, Herbal, Spice, Fruit ripeness, Other | Show | Show | Show | **Proposal:** no colour filtering. |
| Primary — Red fruit | Hidden | Show | Show | **Proposal:** hide for white; show for rosé and red. |
| Primary — Black fruit | Hidden | Hidden | Show | **Proposal:** hide for white and rosé; show for red. |
| Secondary — Yeast (lees, autolysis, flor) | Show | Show | Show | **Proposal:** show for all; emphasize lees/autolysis for sparkling and yeast/flor for fortified whites. Keep Level 2 cluster label with `flor`. |
| Secondary — Malolactic conversion | Show | Show | Show | **Proposal:** show for all. |
| Secondary — Oak | Show | Show | Show | **Proposal:** show for all. |
| Tertiary — Red wine | Hidden | Hidden | Show | **Proposal:** row printed for `Red wine`; show for red colour only (including red style variants). |
| Tertiary — White wine | Show | Show | Hidden | **Proposal:** show for white and rosé (no rosé row exists in either reference); hide for red. |
| Tertiary — Deliberately oxidised wines | Show | Show | Show | **Proposal:** always available, emphasized for fortified and deliberately oxidised wines; not colour-scoped in reference. |

**Softer alternative (Proposal):** do not filter primary descriptor clusters at all; only filter the explicitly colour-scoped tertiary rows (`Red wine`, `White wine`) and hide Tannin for white/rosé. This is closer to the literal reference and avoids hiding a descriptor a taster genuinely perceives (e.g. red-fruit notes in a white wine or rosé). The recommended matrix above is pedagogically aligned with Level 2 colour categories; choose before data freeze.

### 3.5 Classification-change clearing rules (Proposal)

When the user changes style or colour:

- Recompute visible fields and descriptor filters.
- Clear the Appearance → Colour value if the colour palette changes; clear Tannin if switching from red to white/rosé.
- Remove any selected descriptors that are filtered out under the new colour/style (e.g. Black fruit when red → white/rosé; Red wine tertiary row when red → white/rosé).
- Preserve compatible selections (e.g. Floral descriptors stay across colour changes).
- Re-evaluate `flavourSameAsNose` (§4.2) so linked palate picks stay consistent.

---

## 4. Proposed First-Question Classification Flow and "Same as Nose"

### 4.1 Proposed flow (Proposal)

**Ordering rationale:** Style comes first because it sets the wine context (and will gate any future style-specific fields/guidance, e.g. fortified alcohol help). Colour comes second because it selects the Appearance → Colour palette, Tannin visibility, and tertiary/primary descriptor filters. Both are part of classification, which is the only required step; all later tasting screens are skippable.

| Step | Screen / question | Control | Required | Options (proposed order) | Behaviour |
| --- | --- | --- | --- | --- | --- |
| 1 | Wine style | Single-select | Yes | Still; Sparkling; Sweet; Fortified | No default selection; Next disabled until chosen. Helper text shows the short definition from §3.2. |
| 2 | Wine colour | Single-select | Yes | White; Rosé; Red | Order follows the Level 2 grid's colour palette order (white → rosé → red). All three offered for every style in the initial proposal, including red sparkling/sweet/fortified. Selecting colour sets the Appearance palette and visibility rules. |
| 3 | Appearance → Clarity | Single-select | No | clear; hazy (faulty?) | Standard wizard flow. |

**Notes / open questions**

- One-question-per-screen is preserved by splitting style and colour into two screens. Alternative: combine both into one "classification" screen; the map's wizard model treats classification as one required stage, so product can decide whether to split.
- All three colours are offered for sparkling/sweet/fortified in the initial proposal because red sparkling (e.g. sparkling reds), sweet red (e.g. sweet red still wines), and red fortified wines exist. If the owner prefers simpler colour lists for some styles, filter `Red` out per style, but that would hide valid Level 2 examples.
- Back navigation from later screens returns to Colour, then Style; changing either triggers §3.5 clearing rules.

### 4.2 What the "same as nose" shortcut implies

**Reference corroboration (Fact):** The Level 3 reference states that flavours on the palate should generally be the same as aromas detected on the nose, but that warming in the mouth can make some characteristics more prominent (earthy, spicy, toasty) while fruity and floral characteristics are sometimes less prominent on the palate. Level 2 already has parallel `Aroma characteristics` (Nose) and `Flavour characteristics` (Palate) fields over the same lexicon. Therefore a `Same as nose` shortcut is a **copy/link convenience**, not a claim that nose and palate are always identical.

**Proposed semantics**

- **Placement:** Palate → Flavour characteristics screen, as a toggle/action `Same as nose`.
- **What is copied:** only the descriptor selections for Nose → Aroma characteristics (category/cluster/descriptor IDs). Do **not** copy Nose → Condition, Nose → Intensity, nor any Appearance field. Flavour intensity and Finish are independent fields and remain separate.
- **Recommended link model:** a boolean `flavourSameAsNose` (Proposal). When true, the palate descriptor set is derived live from the nose descriptor set; changing nose selections updates palate automatically. The UI shows a clear "Same as nose" badge and an `Edit separately` action that copies the current nose picks into an independent flavour list and sets the flag to false. This keeps one source of truth and avoids silent divergence.
- **Alternative snapshot model:** copy once at the moment of pressing; later nose edits diverge. Simpler to implement but risks user confusion; not recommended unless spec prioritizes minimal coupling.
- **Edge cases:**
  - If no nose descriptors are selected, disable the shortcut (or show an explanatory empty state); a skipped nose cannot provide picks.
  - If the user clears the nose while linked, palate renders empty under the link; either keep link on with empty state or auto-detach; decide in spec.
  - Style/colour changes prune nose and linked palate picks together using the same filters (§3.5); if the link is on and compatible picks remain, keep it on.
  - If the user skips the Palate section entirely, `flavourSameAsNose` is not auto-enabled; skipping remains possible.
- **Note-generation implication:** deterministic templates should resolve the linked palate descriptor list from the nose selection and avoid awkwardly duplicating the same descriptor list twice; wording should reflect that palate flavours mirror the nose where appropriate, while respecting the Level 3 nuance that perception can differ.

---

## 5. Contradictions, Ambiguities, and Open Questions

1. **Style-agnostic Level 2 grid vs. style scope.** The grid has no style branches, yet v1 covers still, sparkling, sweet, and fortified wines. Sparkling-specific Mousse and Other observations, and fortified alcohol lines/ABV bands, exist only in the Level 3 reference. **Impact:** all style visibility rules in §3 are product proposals rather than grid facts. **Resolution:** confirm the proposed style semantics and visibility matrix before spec freeze.
2. **Tannin printed for every wine; Level 3 text says red-only.** The Level 2 grid prints Tannin `low – medium – high` with no colour caveat. The Level 3 explanatory text says tannin should be assessed for all red wines and need not be commented on for white wines; rosé is not mentioned. **Proposal:** hide for white/rosé, show for red. **Open question:** should rosé (especially darker or fortified rosé) allow Tannin as an optional field?
3. **Rosé colour label mismatch.** Level 2 uses `pink – pink-orange – orange`; Level 3 grid uses `pink – salmon – orange`, and the Level 3 explanatory text defines `salmon` as pink with a hint of orange. v1 must use the Level 2 labels (`pink-orange`); do not import `salmon`. **Open question:** keep only `pink-orange` in v1 data (recommended) and treat `salmon` as a future Level 3 alias, or display a helper note?
4. **No rosé tertiary row.** Both Level 2 and Level 3 lexicons offer only `Red wine`, `White wine`, and (at Level 2) `Deliberately oxidised wines`. There is no rosé tertiary cluster. **Proposal:** map rosé to the `White wine` tertiary row; hide `Red wine` row for rosé. **Open question:** should rosé instead show both white and red tertiary rows, or a bespoke filtered subset?
5. **`Fruit ripeness` cluster vs. Level 3 `Dried/cooked fruit`.** Level 2 prints `Fruit ripeness` as a cluster with generic descriptors (`unripe fruit`, `ripe fruit`, `dried fruit`, `cooked fruit`). Level 3 removes that cluster, promotes ripeness to a key question, and introduces a `Dried/cooked fruit` cluster with concrete descriptors. **Impact:** v1 keeps Level 2's cluster as printed, but the UX may feel unlike other aroma clusters. **Open question:** present it as pickable descriptors (literal) or as a separate optional ripeness attribute/helper?
6. **`(faulty?)` and quality option `faulty` are undefined.** Level 2 prints `hazy (faulty?)`, `unclean (faulty?)`, and quality option `faulty`, but gives no fault list or rules. The Level 3 reference lists faults (TCA, reduction, sulfur dioxide, oxidation, out of condition, volatile acidity, brettanomyces) while also noting that fault assessment is not assessed in its own tasting examination. **Impact:** `(faulty?)` is a prompt, not an automatic deduction; `hazy` does not automatically mean `faulty` quality (could be unfiltered/sediment). **Proposal:** never auto-select quality `faulty`; keep parenthetical as a hint; defer fault help copy/fault checklist from v1 or make it optional. **Open question:** does v1 include any fault guidance?
7. **`e.g. primary, secondary, tertiary` input model.** The grid gives only category examples for Aroma/Flavour characteristics and does not say whether the user selects category labels or individual descriptors. The Level 3 reference notes confirm `e.g.` lines are prompts, not restricted lists, and lexicon terms are guidance rather than mandatory. **Proposal:** structured multi-select picker over Level 2 lexicon descriptors, implicitly grouped by primary/secondary/tertiary; category groups are display/filter structure, not separate required answers. **Open question:** allow free-text/custom descriptors in v1? Reference permits other accurate descriptors at Level 3; Level 2 lexicon prints no such note. Recommend fixed lexicon for v1 unless product wants an "Other" free-text escape hatch.
8. **Missing student notes on the Level 2 grid.** The Level 3 grid includes explicit notes that hyphen lines are select-one and `e.g.` lines are prompts that need not all be commented on. The Level 2 grid omits those notes. **Proposal:** infer the same input semantics for Level 2 (single-select for hyphen scales; multi-select/skippable for `e.g.` descriptor fields). Low risk; document for spec.
9. **Scale migration ambiguity (future).** Level 2 `medium` on Nose intensity/Acidity/Tannin/Body/Flavour intensity/Finish maps to Level 3's `medium(−)/medium/medium(+)` band, and Level 2 sweetness `medium` maps into Level 3's `medium-dry`/`medium-sweet`, while Level 2 `sweet` maps to Level 3 `sweet`/`luscious`. Do not assume a 1:1 future mapping; v1 should store stable Level 2 option IDs. **Open question:** decide migration/alias notes only when a future profile or Level 3 expansion exists.
10. **Duplicate descriptor labels.** Several descriptors repeat across clusters/categories: `cheese` (Yeast and Malolactic conversion), `dried fruit` (Red wine and White wine), and `caramel`/`almond`/`hazelnut`/`chocolate`/`coffee` (White wine and/or Red wine and Deliberately oxidised wines). **Proposal:** descriptor IDs must be scoped by category + cluster (+ tertiary colour row) or selections must retain cluster context, otherwise filtering and generated notes are ambiguous.
11. **Style classification overlaps.** Sweet sparkling (e.g. Moscato/Asti), sweet fortified (Port, sweet Sherry), red sparkling, and rosé fortified are all both sweet/sparkling/fortified or colour-ambiguous. **Proposal:** `sparkling` and `fortified` are production styles; `sweet` means unfortified still sweet wine; residual sweetness is always recorded via Palate → Sweetness. **Open question:** confirm with owner whether `Sweet` should instead mean any sweet wine (including sparkling/fortified) or be a modifier.
12. **Fortified alcohol thresholds.** The Level 2 grid has one `Alcohol: low – medium – high` scale for all wines. The Level 3 reference adds a separate `fortified wines: low – medium – high` line and defines fortified bands (`15–16.4%`, `16.5–18.4%`, `>=18.5% abv`) plus general bands (`<11%`, `11–13.9%`, `>=14% abv`). **Proposal:** keep Level 2 labels; optionally show ABV guidance by style for fortified (and perhaps general). **Open question:** include thresholds/helper text in v1 or keep purely Level 2 labels without ABV teaching?
13. **`Deliberately oxidised wines` scope.** The reference presents this as a tertiary lexicon row, not a style classification, and does not list which styles it covers. **Proposal:** expose as an always-available tertiary category (emphasized for fortified). **Open question:** add a deliberate-oxidation toggle/style or rely on descriptor selection alone?
14. **L2-only vs. L3 lexicon wording divergences.** Level 2 prints `Spice` (L3 `Pungent spice`), `Yeast (lees, autolysis, flor)` (L3 drops `flor`), `yogurt`, `toasted bread`, `dried herbs`, `candy`, and `Malolactic conversion` (L3 `MLF`); L3 adds `brioche`, `toast`, etc. Not contradictions for v1 (v1 uses L2 as primary), but a future Level 3 profile/import must not silently merge them. **Resolution:** keep L2 strings exact in v1; document mapping in §2.5.
15. **Level 3 reference internal note on faults.** The Level 3 reference grid retains `(faulty?)` and quality option `faulty`, while its explanatory text says fault assessment is not assessed in the Level 3 examination. This is a reference-level nuance, not a v1 contradiction; it supports treating `(faulty?)` as a prompt and avoiding a fault-diagnosis workflow in v1.

### 5.1 Open questions checklist for owner / downstream specs

- Confirm the proposed style taxonomy/precedence for overlapping styles (sweet sparkling, sweet fortified, red sparkling, rosé fortified) and whether `Sweet` means still sweet only.
- Confirm primary lexicon filtering by colour vs. the softer literal-reference option (recommended filtering hides Red fruit for white and Black fruit for white/rosé; softer option shows all primary clusters and filters only Tannin and colour-scoped tertiary rows).
- Confirm rosé tertiary mapping (White wine row vs. both rows vs. subset) and Tannin visibility for rosé / rosé fortified.
- Confirm whether fortified ABV help thresholds belong in v1 or remain out of scope with other Level 3-only content.
- Confirm whether fixed Level 2 lexicon descriptors are sufficient for v1 or an "Other/free text" descriptor is needed.
- Confirm `Same as nose` semantics: live link with detach-to-edit (recommended) vs. one-time snapshot copy; and behavior when nose is empty/cleared.
- Confirm whether deliberate oxidation is always-available category, style-filtered, or a classification toggle.
- Confirm whether any fault help/guidance appears around `(faulty?)` and quality `faulty`.
- Confirm whether `Fruit ripeness` is presented as pickable descriptors (literal Level 2) or a separate optional ripeness/helper control.
- Confirm whether `black/white pepper` stays one combined descriptor or splits into two.
