export type WineStyleId = "still" | "sparkling" | "sweet" | "fortified"
export type WineColourId = "white" | "rose" | "red"

export type SectionId =
  "classification" | "appearance" | "nose" | "palate" | "conclusions"

export type FieldSectionId = Exclude<SectionId, "classification">

export type CategoryId = "primary" | "secondary" | "tertiary"

export type ClusterId =
  | "floral"
  | "greenFruit"
  | "citrusFruit"
  | "stoneFruit"
  | "tropicalFruit"
  | "redFruit"
  | "blackFruit"
  | "herbaceous"
  | "herbal"
  | "spice"
  | "ripeness"
  | "other"
  | "yeast"
  | "malolactic"
  | "oak"
  | "tertRed"
  | "tertWhite"
  | "tertOxidised"

export type DescriptorId = `${ClusterId}:${string}`

export type FieldId =
  | "appearance.clarity"
  | "appearance.intensity"
  | "appearance.colour"
  | "nose.condition"
  | "nose.intensity"
  | "nose.aromaCharacteristics"
  | "palate.sweetness"
  | "palate.acidity"
  | "palate.tannin"
  | "palate.alcohol"
  | "palate.body"
  | "palate.flavourIntensity"
  | "palate.flavourCharacteristics"
  | "palate.finish"
  | "conclusions.qualityLevel"

export type DescriptorFieldId =
  "nose.aromaCharacteristics" | "palate.flavourCharacteristics"

export type SingleSelectFieldId = Exclude<FieldId, DescriptorFieldId>

export type StepId = "classification.style" | "classification.colour" | FieldId

export interface DescriptorDefinition {
  id: DescriptorId
  clusterId: ClusterId
  slug: string
  labelKey: string
  hintKey?: string
}

export interface ClusterDefinition {
  id: ClusterId
  categoryId: CategoryId
  labelKey: string
  hintKey?: string
  visibleForColours?: readonly WineColourId[]
  suggestedForStyles?: readonly WineStyleId[]
  descriptors: readonly DescriptorDefinition[]
}

export interface CategoryDefinition {
  id: CategoryId
  labelKey: string
  clusters: readonly ClusterDefinition[]
}

export interface Lexicon {
  categories: readonly CategoryDefinition[]
}

export interface TastingSession {
  classification: {
    style: WineStyleId | null
    colour: WineColourId | null
  }
  answers: Partial<Record<FieldId, FieldAnswer>>
  sameAsNoseUsed: boolean
}

export type FieldAnswer =
  | { fieldId: SingleSelectFieldId; optionId: string | null }
  | { fieldId: DescriptorFieldId; descriptorIds: DescriptorId[] }

export interface PruneSummary {
  clearedColour: boolean
  clearedTannin: boolean
  removedAromaPicks: number
  removedFlavourPicks: number
}

export interface TastingNoteSection {
  id: SectionId
  heading: string
  body: string
}

export interface TastingNoteDocument {
  title: string
  sections: TastingNoteSection[]
}

export type MessageTranslator = (
  key: string,
  params?: Record<string, string | number | string[]>,
) => string

export interface NoteProfileInput {
  session: TastingSession
  lexicon: Lexicon
  t: MessageTranslator
  locale: string
}

export interface NoteProfile {
  id: string
  generate(input: NoteProfileInput): TastingNoteDocument
}
