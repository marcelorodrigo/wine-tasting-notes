import { fields, fieldsById } from "@/data/fields"
import type { FieldDefinition, OptionDefinition } from "@/data/fields"
import type {
  ClusterDefinition,
  DescriptorDefinition,
  DescriptorId,
  FieldId,
  Lexicon,
  StepId,
  TastingSession,
  WineColourId,
  WineStyleId,
} from "@/domain/types"

type Classification = TastingSession["classification"]
type ClassificationInput = TastingSession | Classification

function toClassification(input: ClassificationInput): Classification {
  return "classification" in input ? input.classification : input
}

export function isFieldVisible(
  field: FieldDefinition | FieldId,
  colour: WineColourId | null,
): boolean {
  const definition = typeof field === "string" ? fieldsById[field] : field
  if (!definition.visibleForColours) return true
  return colour !== null && definition.visibleForColours.includes(colour)
}

export function getVisibleFields(
  colour: WineColourId | null,
): FieldDefinition[] {
  return fields.filter((field) => isFieldVisible(field, colour))
}

export function getVisibleFieldIds(colour: WineColourId | null): FieldId[] {
  return getVisibleFields(colour).map((field) => field.id)
}

export function getVisibleOptions(
  field: FieldDefinition | string,
  colour: WineColourId | null,
): readonly OptionDefinition[] {
  const definition =
    typeof field === "string" ? fieldsById[field as FieldId] : field
  if (!definition || !isFieldVisible(definition, colour)) return []
  if (definition.kind !== "single") return []
  if (definition.paletteByColour) {
    return colour ? (definition.paletteByColour[colour] ?? []) : []
  }
  return definition.options ?? []
}

export function getColourPalette(
  colour: WineColourId | null,
): readonly OptionDefinition[] {
  return getVisibleOptions("appearance.colour", colour)
}

export function getVisibleSteps(input: ClassificationInput): StepId[] {
  const { colour } = toClassification(input)
  return [
    "classification.style",
    "classification.colour",
    ...getVisibleFieldIds(colour),
  ]
}

export function isClusterVisible(
  cluster: ClusterDefinition,
  colour: WineColourId | null,
): boolean {
  if (!cluster.visibleForColours) return true
  return colour !== null && cluster.visibleForColours.includes(colour)
}

export function getVisibleClusters(
  lexicon: Lexicon,
  colour: WineColourId | null,
): ClusterDefinition[] {
  return lexicon.categories
    .flatMap((category) => category.clusters)
    .filter((cluster) => isClusterVisible(cluster, colour))
}

export function getVisibleDescriptors(
  lexicon: Lexicon,
  colour: WineColourId | null,
): DescriptorDefinition[] {
  return getVisibleClusters(lexicon, colour).flatMap(
    (cluster) => cluster.descriptors,
  )
}

export function isDescriptorVisible(
  lexicon: Lexicon,
  descriptorId: DescriptorId,
  colour: WineColourId | null,
): boolean {
  return getVisibleDescriptors(lexicon, colour).some(
    (descriptor) => descriptor.id === descriptorId,
  )
}

export function isClusterSuggested(
  cluster: ClusterDefinition,
  style: WineStyleId | null,
): boolean {
  return (
    style !== null && (cluster.suggestedForStyles?.includes(style) ?? false)
  )
}

export function getSuggestedClusters(
  lexicon: Lexicon,
  style: WineStyleId | null,
): ClusterDefinition[] {
  return lexicon.categories
    .flatMap((category) => category.clusters)
    .filter((cluster) => isClusterSuggested(cluster, style))
}

export function isSameAsNoseAvailable(session: TastingSession): boolean {
  if (session.sameAsNoseUsed) return false
  const answer = session.answers["nose.aromaCharacteristics"]
  return (
    answer !== undefined &&
    "descriptorIds" in answer &&
    answer.descriptorIds.length > 0
  )
}
