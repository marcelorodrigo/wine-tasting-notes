import type {
  DescriptorFieldId,
  Lexicon,
  MessageTranslator,
  NoteProfile,
  NoteProfileInput,
  SectionId,
  SingleSelectFieldId,
  TastingNoteDocument,
  TastingNoteSection,
  TastingSession,
  WineColourId,
} from "@/domain/types"
import {
  formatDescriptorList,
  joinNoteList,
} from "@/domain/profile/descriptors"

interface ProfileContext {
  session: TastingSession
  lexicon: Lexicon
  t: MessageTranslator
  locale: string
  colour: WineColourId
}

function createSection(
  id: SectionId,
  heading: string,
  body: string,
): TastingNoteSection {
  return { id, heading, body }
}

function getOptionId(
  session: TastingSession,
  fieldId: SingleSelectFieldId,
): string | null {
  const answer = session.answers[fieldId]
  if (answer === undefined || !("optionId" in answer)) return null
  return answer.optionId
}

function getOptionLabel(
  t: MessageTranslator,
  fieldId: SingleSelectFieldId,
  optionId: string | null,
): string | null {
  if (optionId === null) return null
  return t(`domain.fields.${fieldId}.options.${optionId}.label`)
}

function getSingleLabel(
  t: MessageTranslator,
  session: TastingSession,
  fieldId: SingleSelectFieldId,
): string | null {
  return getOptionLabel(t, fieldId, getOptionId(session, fieldId))
}

function getDescriptorIds(
  session: TastingSession,
  fieldId: DescriptorFieldId,
): readonly string[] {
  const answer = session.answers[fieldId]
  if (answer === undefined || !("descriptorIds" in answer)) return []
  return answer.descriptorIds
}

function getDescriptorList(
  context: ProfileContext,
  fieldId: DescriptorFieldId,
): string {
  return formatDescriptorList(
    getDescriptorIds(context.session, fieldId),
    context.lexicon,
    context.t,
    context.locale,
  )
}

function buildAppearanceBody(context: ProfileContext): string {
  const { session, t } = context
  const clarity = getSingleLabel(t, session, "appearance.clarity")
  const intensity = getSingleLabel(t, session, "appearance.intensity")
  const colour = getSingleLabel(t, session, "appearance.colour")

  if (clarity !== null && intensity !== null && colour !== null) {
    return t("note.appearance.clarityIntensityColour", {
      clarity,
      intensity,
      colour,
    })
  }
  if (clarity !== null && intensity !== null) {
    return t("note.appearance.clarityIntensity", { clarity, intensity })
  }
  if (clarity !== null && colour !== null) {
    return t("note.appearance.clarityColour", { clarity, colour })
  }
  if (intensity !== null && colour !== null) {
    return t("note.appearance.intensityColour", { intensity, colour })
  }
  if (clarity !== null) {
    return t("note.appearance.clarityOnly", { clarity })
  }
  if (intensity !== null) {
    return t("note.appearance.intensityOnly", { intensity })
  }
  if (colour !== null) {
    return t("note.appearance.colourOnly", { colour })
  }
  return ""
}

function buildNoseBody(context: ProfileContext): string {
  const { session, t } = context
  const condition = getSingleLabel(t, session, "nose.condition")
  const intensity = getSingleLabel(t, session, "nose.intensity")
  const aromas = getDescriptorList(context, "nose.aromaCharacteristics")
  const hasAromas = aromas !== ""

  if (condition !== null && intensity !== null && hasAromas) {
    return t("note.nose.conditionIntensityDescriptors", {
      condition,
      intensity,
      descriptors: aromas,
    })
  }
  if (condition !== null && intensity !== null) {
    return t("note.nose.conditionIntensity", { condition, intensity })
  }
  if (condition !== null && hasAromas) {
    return t("note.nose.conditionDescriptors", {
      condition,
      descriptors: aromas,
    })
  }
  if (condition !== null) {
    return t("note.nose.conditionOnly", { condition })
  }
  if (intensity !== null && hasAromas) {
    return t("note.nose.intensityDescriptors", {
      intensity,
      descriptors: aromas,
    })
  }
  if (intensity !== null) {
    return t("note.nose.intensityOnly", { intensity })
  }
  if (hasAromas) {
    return t("note.nose.descriptorsOnly", { descriptors: aromas })
  }
  return ""
}

function buildStructuralClauses(context: ProfileContext): string[] {
  const { session, t, colour } = context
  const clauses: string[] = []
  const acidity = getSingleLabel(t, session, "palate.acidity")
  const tannin =
    colour === "red" ? getSingleLabel(t, session, "palate.tannin") : null
  const alcohol = getSingleLabel(t, session, "palate.alcohol")
  const body = getSingleLabel(t, session, "palate.body")
  if (acidity !== null) {
    clauses.push(t("note.palate.clauses.acidity", { acidity }))
  }
  if (tannin !== null) {
    clauses.push(t("note.palate.clauses.tannin", { tannin }))
  }
  if (alcohol !== null) {
    clauses.push(t("note.palate.clauses.alcohol", { alcohol }))
  }
  if (body !== null) {
    clauses.push(t("note.palate.clauses.body", { body }))
  }
  return clauses
}

function buildFlavourSentence(context: ProfileContext): string {
  const { session, t } = context
  const flavourIntensity = getSingleLabel(t, session, "palate.flavourIntensity")
  const flavours = getDescriptorList(context, "palate.flavourCharacteristics")
  const hasFlavours = flavours !== ""
  if (flavourIntensity !== null && hasFlavours) {
    return t("note.palate.flavourIntensityDescriptors", {
      flavourIntensity,
      descriptors: flavours,
    })
  }
  if (flavourIntensity !== null) {
    return t("note.palate.flavourIntensityOnly", { flavourIntensity })
  }
  if (hasFlavours) {
    return t("note.palate.flavourDescriptorsOnly", {
      descriptors: flavours,
    })
  }
  return ""
}

function buildPalateBody(context: ProfileContext): string {
  const { session, t } = context
  const sentences: string[] = []
  const sweetness = getSingleLabel(t, session, "palate.sweetness")
  const structural = joinNoteList(buildStructuralClauses(context), t)

  if (sweetness !== null && structural !== "") {
    sentences.push(
      t("note.palate.sweetnessWithStructural", { sweetness, structural }),
    )
  } else if (sweetness !== null) {
    sentences.push(t("note.palate.sweetnessOnly", { sweetness }))
  } else if (structural !== "") {
    sentences.push(t("note.palate.structuralOnly", { structural }))
  }

  const flavourSentence = buildFlavourSentence(context)
  if (flavourSentence !== "") sentences.push(flavourSentence)

  const finish = getSingleLabel(t, session, "palate.finish")
  if (finish !== null) {
    sentences.push(t("note.palate.finish", { finish }))
  }
  return sentences.join(" ")
}

function buildConclusionsBody(context: ProfileContext): string {
  const { session, t } = context
  const qualityId = getOptionId(session, "conclusions.qualityLevel")
  if (qualityId === null) return ""
  if (qualityId === "faulty") return t("note.conclusions.faulty")
  return t("note.conclusions.quality", {
    quality: t(
      `domain.fields.conclusions.qualityLevel.options.${qualityId}.label`,
    ),
  })
}

function buildDocument({
  session,
  lexicon,
  t,
  locale,
}: NoteProfileInput): TastingNoteDocument {
  const { style, colour } = session.classification
  if (style === null || colour === null) {
    throw new Error("Tasting session classification is incomplete")
  }

  const title = t("note.title", {
    style: t(`domain.styles.${style}`),
    colour: t(`domain.colours.${colour}`),
  })
  const context: ProfileContext = {
    session,
    lexicon,
    t,
    locale,
    colour,
  }
  const sectionBuilders: Array<{
    id: SectionId
    build: (input: ProfileContext) => string
  }> = [
    { id: "appearance", build: buildAppearanceBody },
    { id: "nose", build: buildNoseBody },
    { id: "palate", build: buildPalateBody },
    { id: "conclusions", build: buildConclusionsBody },
  ]
  const sections: TastingNoteSection[] = []
  for (const { id, build } of sectionBuilders) {
    const body = build(context).trim()
    if (body === "") continue
    sections.push(createSection(id, t(`note.sections.${id}`), body))
  }
  return { title, sections }
}

export const structuredProfile: NoteProfile = {
  id: "structured",
  generate: buildDocument,
}
