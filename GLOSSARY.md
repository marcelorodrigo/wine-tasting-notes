# Wine Tasting Notes

Domain vocabulary for the v1 wine tasting notes app: a guided tasting wizard that records a **Tasting session** and generates a deterministic **Tasting note** from the Level 2 tasting model.

## Language

### Session and output

**Tasting session**:
One run through the guided tasting wizard, holding the **Classification** and any **Field** answers the taster chooses to give. It is not persisted in v1.
_Avoid_: Entry, log, record

**Classification**:
The required pair of **Wine style** and **Wine colour** that starts a **Tasting session** and determines its **Visibility rules**.
_Avoid_: Wine type, category

**Wine style**:
One of **Still**, **Sparkling**, **Sweet**, or **Fortified**.
_Avoid_: Wine type

**Still**:
Unfortified, non-sparkling wine.

**Sparkling**:
Wine with significant dissolved bubbles or pressure.

**Sweet**:
Unfortified still sweet or dessert-style wine; sweet sparkling is **Sparkling** and sweet fortified is **Fortified**.

**Fortified**:
Wine whose alcohol is raised and/or fermentation stopped by adding grape spirit.

**Wine colour**:
One of **White**, **Rosé**, or **Red**; every **Wine style** offers all three.
_Avoid_: Color

**Section**:
One of the four fixed stages of a tasting: **Appearance**, **Nose**, **Palate**, **Conclusions**.

**Field**:
One skippable question within a **Section**, answered on a **Scale** or with **Descriptors**.

**Scale**:
The ordered single-select options of a **Field**.
_Avoid_: Score, rating

**Option**:
One choice on a **Scale**; option names use the exact Level 2 display labels.

**Tasting note**:
The deterministic text output generated from a **Tasting session** through a **Note profile**. Not a saved object in v1.
_Avoid_: Review, report, result

**Note profile**:
The presentation layer that turns a **Tasting session** into a **Tasting note**; v1 has one default structured profile plus a seam for future profiles.

**Visibility rule**:
A rule derived from the **Classification** that decides which **Fields**, **Options**, and lexicon **Clusters** are available.

**Same as nose**:
A one-time copy action that copies the current Nose → Aroma characteristics **Descriptors** into Palate → Flavour characteristics, after which the copies are ordinary editable flavour picks.
_Avoid_: Mirror, live link, auto-sync

**Hint**:
An optional study cue on a **Field**, **Option**, **Cluster**, or **Descriptor** that helps the taster identify it. Hints are UI-only and never appear in a **Tasting note**.
_Avoid_: Tooltip, tip

**Wine identity metadata**:
Data identifying a specific bottle or occasion — name, producer, vintage, date, region, grape, price, photo. Deliberately absent from v1.
_Avoid_: Bottle details

### Sections, fields and scales

**Appearance**:
The visual **Section**.

- **Clarity**: `clear`, `hazy` (hint `faulty?`)
- **Intensity**: `pale`, `medium`, `deep`
- **Colour**: palette by **Wine colour** — white: `lemon-green`, `lemon`, `gold`, `amber`, `brown`; rosé: `pink`, `pink-orange`, `orange`; red: `purple`, `ruby`, `garnet`, `tawny`, `brown`

**Nose**:
The smell **Section**.

- **Condition**: `clean`, `unclean` (hint `faulty?`)
- **Intensity**: `light`, `medium`, `pronounced`
- **Aroma characteristics**: multi-select **Descriptors** from the **Lexicon**

**Palate**:
The taste **Section**.

- **Sweetness**: `dry`, `off-dry`, `medium`, `sweet`
- **Acidity**: `low`, `medium`, `high`
- **Tannin**: `low`, `medium`, `high`; shown for **Red** wines only, hidden for **White** and **Rosé**
- **Alcohol**: `low`, `medium`, `high`
- **Body**: `light`, `medium`, `full`
- **Flavour intensity**: `light`, `medium`, `pronounced`
- **Flavour characteristics**: multi-select **Descriptors** from the **Lexicon**; supports **Same as nose**
- **Finish**: `short`, `medium`, `long`

**Conclusions**:
The assessment **Section**.

- **Quality level**: `faulty`, `poor`, `acceptable`, `good`, `very good`, `outstanding`

### Lexicon

**Lexicon**:
The shared Level 2 aroma and flavour descriptor data set used by Nose → Aroma characteristics and Palate → Flavour characteristics; clusters, descriptor labels, and order are defined in the Level 2 research brief (issue #202).

**Category**:
One of the three lexicon groups: **Primary** (aromas and flavours from the grape and alcoholic fermentation), **Secondary** (from post-fermentation winemaking), **Tertiary** (from maturation).

**Cluster**:
A named group of **Descriptors** inside a **Category** (e.g. **Floral**, **Citrus fruit**, **Oak**, **Red wine**).

**Descriptor**:
One pickable lexicon term (e.g. `gooseberry`, `vanilla`, `leather`). Labels use exact Level 2 wording; repeated labels are distinguished by **Cluster**.

**Deliberately oxidised wines**:
A **Tertiary** **Cluster** available to every **Wine colour** and **Wine style**; not a **Wine style**.

**Suggestion tag**:
An emphasis attached to a **Cluster** for a **Wine style**; style never hides **Descriptors**, it only adds suggestions.
_Avoid_: Style filter
