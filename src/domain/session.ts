import { lexicon } from "@/data/lexicon"
import type {
  DescriptorFieldId,
  DescriptorId,
  FieldAnswer,
  FieldId,
  PruneSummary,
  SingleSelectFieldId,
  TastingSession,
  WineColourId,
  WineStyleId,
} from "@/domain/types"
import {
  getColourPalette,
  isDescriptorVisible,
  isFieldVisible,
} from "@/domain/visibility"

export interface ColourChangeResult {
  session: TastingSession
  pruneSummary: PruneSummary
}

export interface SameAsNoseResult {
  session: TastingSession
  copiedCount: number
}

function withAnswers(
  session: TastingSession,
  answers: Partial<Record<FieldId, FieldAnswer>>,
): TastingSession {
  return { ...session, answers }
}

function descriptorPicks(answer: FieldAnswer | undefined): DescriptorId[] {
  return answer !== undefined && "descriptorIds" in answer
    ? [...answer.descriptorIds]
    : []
}

function isHiddenForColour(
  fieldId: FieldId,
  colour: WineColourId | null,
): boolean {
  return !isFieldVisible(fieldId, colour)
}

export function createEmptySession(): TastingSession {
  return {
    classification: { style: null, colour: null },
    answers: {},
    sameAsNoseUsed: false,
  }
}

export function applyStyleChange(
  session: TastingSession,
  style: WineStyleId,
): TastingSession {
  return {
    ...session,
    classification: { ...session.classification, style },
  }
}

export function answerSingle(
  session: TastingSession,
  fieldId: SingleSelectFieldId,
  optionId: string | null,
): TastingSession {
  const answers = { ...session.answers }
  if (
    optionId === null ||
    isHiddenForColour(fieldId, session.classification.colour)
  ) {
    delete answers[fieldId]
  } else {
    answers[fieldId] = { fieldId, optionId }
  }
  return withAnswers(session, answers)
}

export function clearAnswer(
  session: TastingSession,
  fieldId: FieldId,
): TastingSession {
  const answers = { ...session.answers }
  delete answers[fieldId]
  return withAnswers(session, answers)
}

export function setDescriptors(
  session: TastingSession,
  fieldId: DescriptorFieldId,
  descriptorIds: readonly DescriptorId[],
): TastingSession {
  const colour = session.classification.colour
  const uniqueIds = [...new Set(descriptorIds)].filter((descriptorId) =>
    isDescriptorVisible(lexicon, descriptorId, colour),
  )
  const answers = { ...session.answers }
  if (uniqueIds.length === 0) {
    delete answers[fieldId]
  } else {
    answers[fieldId] = { fieldId, descriptorIds: uniqueIds }
  }
  return withAnswers(session, answers)
}

export function toggleDescriptor(
  session: TastingSession,
  fieldId: DescriptorFieldId,
  descriptorId: DescriptorId,
): TastingSession {
  const current = descriptorPicks(session.answers[fieldId])
  if (current.includes(descriptorId)) {
    return setDescriptors(
      session,
      fieldId,
      current.filter((id) => id !== descriptorId),
    )
  }
  if (
    !isDescriptorVisible(lexicon, descriptorId, session.classification.colour)
  ) {
    return session
  }
  return setDescriptors(session, fieldId, [...current, descriptorId])
}

export function getDescriptorPicks(
  session: TastingSession,
  fieldId: DescriptorFieldId,
): DescriptorId[] {
  const answer = session.answers[fieldId]
  return answer !== undefined && "descriptorIds" in answer
    ? answer.descriptorIds
    : []
}

export function applyColourChange(
  session: TastingSession,
  colour: WineColourId,
): ColourChangeResult {
  const answers = { ...session.answers }
  const pruneSummary: PruneSummary = {
    clearedColour: false,
    clearedTannin: false,
    removedAromaPicks: 0,
    removedFlavourPicks: 0,
  }

  const colourAnswer = answers["appearance.colour"]
  if (colourAnswer !== undefined && "optionId" in colourAnswer) {
    if (colourAnswer.optionId === null) {
      delete answers["appearance.colour"]
    } else if (
      !getColourPalette(colour).some(
        (option) => option.id === colourAnswer.optionId,
      )
    ) {
      delete answers["appearance.colour"]
      pruneSummary.clearedColour = true
    }
  }

  if (colour !== "red" && answers["palate.tannin"] !== undefined) {
    delete answers["palate.tannin"]
    pruneSummary.clearedTannin = true
  }

  const pruneDescriptors = (fieldId: DescriptorFieldId): number => {
    const answer = answers[fieldId]
    if (answer === undefined || !("descriptorIds" in answer)) return 0
    if (answer.descriptorIds.length === 0) {
      delete answers[fieldId]
      return 0
    }
    const visible = answer.descriptorIds.filter((descriptorId) =>
      isDescriptorVisible(lexicon, descriptorId, colour),
    )
    const removed = answer.descriptorIds.length - visible.length
    if (visible.length === 0) {
      delete answers[fieldId]
    } else if (removed > 0) {
      answers[fieldId] = { fieldId, descriptorIds: visible }
    }
    return removed
  }

  pruneSummary.removedAromaPicks = pruneDescriptors("nose.aromaCharacteristics")
  pruneSummary.removedFlavourPicks = pruneDescriptors(
    "palate.flavourCharacteristics",
  )

  return {
    session: {
      ...session,
      classification: { ...session.classification, colour },
      answers,
    },
    pruneSummary,
  }
}

export function applySameAsNose(session: TastingSession): SameAsNoseResult {
  if (session.sameAsNoseUsed) {
    return {
      session: withAnswers(session, { ...session.answers }),
      copiedCount: 0,
    }
  }
  const nosePicks = descriptorPicks(
    session.answers["nose.aromaCharacteristics"],
  )
  if (nosePicks.length === 0) {
    return {
      session: withAnswers(session, { ...session.answers }),
      copiedCount: 0,
    }
  }

  const flavourPicks = descriptorPicks(
    session.answers["palate.flavourCharacteristics"],
  )
  const merged = [...flavourPicks]
  const seen = new Set(merged)
  for (const descriptorId of nosePicks) {
    if (!seen.has(descriptorId)) {
      merged.push(descriptorId)
      seen.add(descriptorId)
    }
  }

  const answers = {
    ...session.answers,
    "palate.flavourCharacteristics": {
      fieldId: "palate.flavourCharacteristics" as const,
      descriptorIds: merged,
    },
  }
  return {
    session: {
      ...session,
      answers,
      sameAsNoseUsed: true,
    },
    copiedCount: nosePicks.length,
  }
}
