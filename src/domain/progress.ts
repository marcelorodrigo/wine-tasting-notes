import type { StepId, TastingSession } from "@/domain/types"
import { getVisibleSteps } from "@/domain/visibility"

export type ProgressSectionId =
  "classification" | "appearance" | "nose" | "palate" | "conclusions"

export type ProgressSegmentStatus = "completed" | "current" | "upcoming"

export interface ProgressSegment {
  id: ProgressSectionId
  labelKey: string
  count: number
  widthPercent: number
  fillPercent: number
  status: ProgressSegmentStatus
}

export interface ProgressModel {
  step: StepId
  sectionId: ProgressSectionId
  sectionLabelKey: string
  sectionPosition: number
  sectionTotal: number
  overallPosition: number
  total: number
  segments: ProgressSegment[]
  sectionCaption: {
    labelKey: string
    position: number
    total: number
  }
  overallCaption: {
    position: number
    total: number
  }
}

const sectionOrder: readonly ProgressSectionId[] = [
  "classification",
  "appearance",
  "nose",
  "palate",
  "conclusions",
]

function sectionOf(step: StepId): ProgressSectionId {
  if (step.startsWith("classification.")) return "classification"
  return step.split(".")[0] as ProgressSectionId
}

export function getProgressModel(
  classification: TastingSession["classification"],
  step: StepId,
): ProgressModel {
  const visibleSteps = getVisibleSteps(classification)
  const total = visibleSteps.length
  const currentIndex = visibleSteps.indexOf(step)
  const safeIndex = currentIndex >= 0 ? currentIndex : 0
  const sectionId = sectionOf(step)
  const currentSectionIndex = sectionOrder.indexOf(sectionId)

  const sectionSteps = (id: ProgressSectionId): StepId[] =>
    visibleSteps.filter((candidate) => sectionOf(candidate) === id)

  const currentSectionSteps = sectionSteps(sectionId)
  const sectionPosition = currentSectionSteps.indexOf(step) + 1
  const safeSectionPosition = sectionPosition > 0 ? sectionPosition : 1
  const sectionTotal = currentSectionSteps.length

  const segments = sectionOrder.map((id): ProgressSegment => {
    const count = sectionSteps(id).length
    const index = sectionOrder.indexOf(id)
    const status: ProgressSegmentStatus =
      index < currentSectionIndex
        ? "completed"
        : index === currentSectionIndex
          ? "current"
          : "upcoming"
    const fillPercent =
      status === "completed"
        ? 100
        : status === "current"
          ? (safeSectionPosition / sectionTotal) * 100
          : 0
    return {
      id,
      labelKey: `domain.sections.${id}`,
      count,
      widthPercent: (count / total) * 100,
      fillPercent,
      status,
    }
  })

  const sectionLabelKey = `domain.sections.${sectionId}`

  return {
    step,
    sectionId,
    sectionLabelKey,
    sectionPosition: safeSectionPosition,
    sectionTotal,
    overallPosition: safeIndex + 1,
    total,
    segments,
    sectionCaption: {
      labelKey: sectionLabelKey,
      position: safeSectionPosition,
      total: sectionTotal,
    },
    overallCaption: {
      position: safeIndex + 1,
      total,
    },
  }
}
