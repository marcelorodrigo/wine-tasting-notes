import type {
  DescriptorFieldId,
  NoteProfile,
  NoteProfileInput,
  SectionId,
  SingleSelectFieldId,
  TastingNoteDocument,
  TastingNoteSection,
} from "@/domain/types"
import {
  formatDescriptorList,
  joinNoteList,
} from "@/domain/profile/descriptors"

function createSection(
  id: SectionId,
  heading: string,
  body: string,
): TastingNoteSection {
  return { id, heading, body }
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

  const optionId = (fieldId: SingleSelectFieldId): string | null => {
    const answer = session.answers[fieldId]
    if (answer === undefined || !("optionId" in answer)) return null
    return answer.optionId
  }

  const optionLabel = (
    fieldId: SingleSelectFieldId,
    id: string | null,
  ): string | null =>
    id === null ? null : t(`domain.fields.${fieldId}.options.${id}.label`)

  const singleLabel = (fieldId: SingleSelectFieldId): string | null =>
    optionLabel(fieldId, optionId(fieldId))

  const descriptorIds = (fieldId: DescriptorFieldId): readonly string[] => {
    const answer = session.answers[fieldId]
    if (answer === undefined || !("descriptorIds" in answer)) return []
    return answer.descriptorIds
  }

  const descriptorList = (fieldId: DescriptorFieldId): string =>
    formatDescriptorList(descriptorIds(fieldId), lexicon, t, locale)

  const sections: TastingNoteSection[] = []
  const addSection = (id: SectionId, body: string): void => {
    const trimmed = body.trim()
    if (trimmed === "") return
    sections.push(createSection(id, t(`note.sections.${id}`), trimmed))
  }

  // Appearance
  const clarity = singleLabel("appearance.clarity")
  const appearanceIntensity = singleLabel("appearance.intensity")
  const appearanceColour = singleLabel("appearance.colour")
  let appearanceBody = ""
  if (
    clarity !== null &&
    appearanceIntensity !== null &&
    appearanceColour !== null
  ) {
    appearanceBody = t("note.appearance.clarityIntensityColour", {
      clarity,
      intensity: appearanceIntensity,
      colour: appearanceColour,
    })
  } else if (clarity !== null && appearanceIntensity !== null) {
    appearanceBody = t("note.appearance.clarityIntensity", {
      clarity,
      intensity: appearanceIntensity,
    })
  } else if (clarity !== null && appearanceColour !== null) {
    appearanceBody = t("note.appearance.clarityColour", {
      clarity,
      colour: appearanceColour,
    })
  } else if (appearanceIntensity !== null && appearanceColour !== null) {
    appearanceBody = t("note.appearance.intensityColour", {
      intensity: appearanceIntensity,
      colour: appearanceColour,
    })
  } else if (clarity !== null) {
    appearanceBody = t("note.appearance.clarityOnly", { clarity })
  } else if (appearanceIntensity !== null) {
    appearanceBody = t("note.appearance.intensityOnly", {
      intensity: appearanceIntensity,
    })
  } else if (appearanceColour !== null) {
    appearanceBody = t("note.appearance.colourOnly", {
      colour: appearanceColour,
    })
  }
  addSection("appearance", appearanceBody)

  // Nose
  const condition = singleLabel("nose.condition")
  const noseIntensity = singleLabel("nose.intensity")
  const aromas = descriptorList("nose.aromaCharacteristics")
  const hasAromas = aromas !== ""
  let noseBody = ""
  if (condition !== null && noseIntensity !== null && hasAromas) {
    noseBody = t("note.nose.conditionIntensityDescriptors", {
      condition,
      intensity: noseIntensity,
      descriptors: aromas,
    })
  } else if (condition !== null && noseIntensity !== null) {
    noseBody = t("note.nose.conditionIntensity", {
      condition,
      intensity: noseIntensity,
    })
  } else if (condition !== null && hasAromas) {
    noseBody = t("note.nose.conditionDescriptors", {
      condition,
      descriptors: aromas,
    })
  } else if (condition !== null) {
    noseBody = t("note.nose.conditionOnly", { condition })
  } else if (noseIntensity !== null && hasAromas) {
    noseBody = t("note.nose.intensityDescriptors", {
      intensity: noseIntensity,
      descriptors: aromas,
    })
  } else if (noseIntensity !== null) {
    noseBody = t("note.nose.intensityOnly", { intensity: noseIntensity })
  } else if (hasAromas) {
    noseBody = t("note.nose.descriptorsOnly", { descriptors: aromas })
  }
  addSection("nose", noseBody)

  // Palate
  const palateSentences: string[] = []
  const sweetness = singleLabel("palate.sweetness")
  const acidity = singleLabel("palate.acidity")
  const tannin = colour === "red" ? singleLabel("palate.tannin") : null
  const alcohol = singleLabel("palate.alcohol")
  const body = singleLabel("palate.body")

  const structuralClauses: string[] = []
  if (acidity !== null) {
    structuralClauses.push(t("note.palate.clauses.acidity", { acidity }))
  }
  if (tannin !== null) {
    structuralClauses.push(t("note.palate.clauses.tannin", { tannin }))
  }
  if (alcohol !== null) {
    structuralClauses.push(t("note.palate.clauses.alcohol", { alcohol }))
  }
  if (body !== null) {
    structuralClauses.push(t("note.palate.clauses.body", { body }))
  }
  const structural = joinNoteList(structuralClauses, t)

  if (sweetness !== null && structural !== "") {
    palateSentences.push(
      t("note.palate.sweetnessWithStructural", {
        sweetness,
        structural,
      }),
    )
  } else if (sweetness !== null) {
    palateSentences.push(t("note.palate.sweetnessOnly", { sweetness }))
  } else if (structural !== "") {
    palateSentences.push(t("note.palate.structuralOnly", { structural }))
  }

  const flavourIntensity = singleLabel("palate.flavourIntensity")
  const flavours = descriptorList("palate.flavourCharacteristics")
  const hasFlavours = flavours !== ""
  if (flavourIntensity !== null && hasFlavours) {
    palateSentences.push(
      t("note.palate.flavourIntensityDescriptors", {
        flavourIntensity,
        descriptors: flavours,
      }),
    )
  } else if (flavourIntensity !== null) {
    palateSentences.push(
      t("note.palate.flavourIntensityOnly", { flavourIntensity }),
    )
  } else if (hasFlavours) {
    palateSentences.push(
      t("note.palate.flavourDescriptorsOnly", { descriptors: flavours }),
    )
  }

  const finish = singleLabel("palate.finish")
  if (finish !== null) {
    palateSentences.push(t("note.palate.finish", { finish }))
  }
  addSection("palate", palateSentences.join(" "))

  // Conclusions
  const qualityId = optionId("conclusions.qualityLevel")
  let conclusionsBody = ""
  if (qualityId !== null) {
    conclusionsBody =
      qualityId === "faulty"
        ? t("note.conclusions.faulty")
        : t("note.conclusions.quality", {
            quality: t(
              `domain.fields.conclusions.qualityLevel.options.${qualityId}.label`,
            ),
          })
  }
  addSection("conclusions", conclusionsBody)

  return { title, sections }
}

export const structuredProfile: NoteProfile = {
  id: "structured",
  generate: buildDocument,
}
