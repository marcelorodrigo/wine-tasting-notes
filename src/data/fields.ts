import type {
  DescriptorFieldId,
  FieldId,
  FieldSectionId,
  SingleSelectFieldId,
  WineColourId,
} from "@/domain/types"

export interface OptionDefinition {
  id: string
  labelKey: string
  hintKey?: string
}

export interface BaseFieldDefinition {
  id: FieldId
  section: FieldSectionId
  kind: "single" | "descriptors"
  labelKey: string
  hintKey?: string
  visibleForColours?: readonly WineColourId[]
}

export interface SingleSelectFieldDefinition extends BaseFieldDefinition {
  id: SingleSelectFieldId
  kind: "single"
  options?: readonly OptionDefinition[]
  paletteByColour?: Readonly<Record<WineColourId, readonly OptionDefinition[]>>
}

export interface DescriptorFieldDefinition extends BaseFieldDefinition {
  id: DescriptorFieldId
  kind: "descriptors"
}

export type FieldDefinition =
  SingleSelectFieldDefinition | DescriptorFieldDefinition

export interface SectionDefinition {
  id: FieldSectionId
  labelKey: string
}

function fieldLabelKey(id: FieldId): string {
  return `domain.fields.${id}.label`
}

function option(
  fieldId: SingleSelectFieldId,
  id: string,
  hintKey?: string,
): OptionDefinition {
  return {
    id,
    labelKey: `domain.fields.${fieldId}.options.${id}.label`,
    ...(hintKey ? { hintKey } : {}),
  }
}

function singleField(
  id: SingleSelectFieldId,
  options: readonly OptionDefinition[],
  visibility: Partial<
    Pick<SingleSelectFieldDefinition, "visibleForColours">
  > = {},
): SingleSelectFieldDefinition {
  return {
    id,
    section: id.split(".")[0] as FieldSectionId,
    kind: "single",
    labelKey: fieldLabelKey(id),
    options,
    ...visibility,
  }
}

function descriptorField(id: DescriptorFieldId): DescriptorFieldDefinition {
  return {
    id,
    section: id.split(".")[0] as FieldSectionId,
    kind: "descriptors",
    labelKey: fieldLabelKey(id),
  }
}

export const sections: readonly SectionDefinition[] = [
  { id: "appearance", labelKey: "domain.sections.appearance" },
  { id: "nose", labelKey: "domain.sections.nose" },
  { id: "palate", labelKey: "domain.sections.palate" },
  { id: "conclusions", labelKey: "domain.sections.conclusions" },
]

const colourField = "appearance.colour" as const
const brown = option(colourField, "brown")

const colourPalettes: Readonly<
  Record<WineColourId, readonly OptionDefinition[]>
> = {
  white: [
    option(colourField, "lemon-green"),
    option(colourField, "lemon"),
    option(colourField, "gold"),
    option(colourField, "amber"),
    brown,
  ],
  rose: [
    option(colourField, "pink"),
    option(colourField, "pink-orange"),
    option(colourField, "orange"),
  ],
  red: [
    option(colourField, "purple"),
    option(colourField, "ruby"),
    option(colourField, "garnet"),
    option(colourField, "tawny"),
    brown,
  ],
}

export const fields: readonly FieldDefinition[] = [
  singleField("appearance.clarity", [
    option("appearance.clarity", "clear"),
    option(
      "appearance.clarity",
      "hazy",
      "domain.fields.appearance.clarity.options.hazy.hint",
    ),
  ]),
  singleField("appearance.intensity", [
    option("appearance.intensity", "pale"),
    option("appearance.intensity", "medium"),
    option("appearance.intensity", "deep"),
  ]),
  {
    ...singleField(colourField, []),
    options: undefined,
    paletteByColour: colourPalettes,
  },
  singleField("nose.condition", [
    option("nose.condition", "clean"),
    option(
      "nose.condition",
      "unclean",
      "domain.fields.nose.condition.options.unclean.hint",
    ),
  ]),
  singleField("nose.intensity", [
    option("nose.intensity", "light"),
    option("nose.intensity", "medium"),
    option("nose.intensity", "pronounced"),
  ]),
  descriptorField("nose.aromaCharacteristics"),
  singleField("palate.sweetness", [
    option("palate.sweetness", "dry"),
    option("palate.sweetness", "off-dry"),
    option("palate.sweetness", "medium"),
    option("palate.sweetness", "sweet"),
  ]),
  singleField("palate.acidity", [
    option("palate.acidity", "low"),
    option("palate.acidity", "medium"),
    option("palate.acidity", "high"),
  ]),
  singleField(
    "palate.tannin",
    [
      option("palate.tannin", "low"),
      option("palate.tannin", "medium"),
      option("palate.tannin", "high"),
    ],
    { visibleForColours: ["red"] },
  ),
  singleField("palate.alcohol", [
    option("palate.alcohol", "low"),
    option("palate.alcohol", "medium"),
    option("palate.alcohol", "high"),
  ]),
  singleField("palate.body", [
    option("palate.body", "light"),
    option("palate.body", "medium"),
    option("palate.body", "full"),
  ]),
  singleField("palate.flavourIntensity", [
    option("palate.flavourIntensity", "light"),
    option("palate.flavourIntensity", "medium"),
    option("palate.flavourIntensity", "pronounced"),
  ]),
  descriptorField("palate.flavourCharacteristics"),
  singleField("palate.finish", [
    option("palate.finish", "short"),
    option("palate.finish", "medium"),
    option("palate.finish", "long"),
  ]),
  singleField("conclusions.qualityLevel", [
    option("conclusions.qualityLevel", "faulty"),
    option("conclusions.qualityLevel", "poor"),
    option("conclusions.qualityLevel", "acceptable"),
    option("conclusions.qualityLevel", "good"),
    option("conclusions.qualityLevel", "very-good"),
    option("conclusions.qualityLevel", "outstanding"),
  ]),
]

export const fieldsById = Object.fromEntries(
  fields.map((field) => [field.id, field]),
) as Record<FieldId, FieldDefinition>
