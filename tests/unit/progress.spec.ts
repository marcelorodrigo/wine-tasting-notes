// @vitest-environment node
import { describe, expect, it } from "vitest"
import { getProgressModel } from "@/domain/progress"
import type { TastingSession, WineColourId } from "@/domain/types"

const classification = (colour: WineColourId | null) => ({
  style: "still" as const,
  colour,
})

describe("progress model", () => {
  it("has five proportional segments with totals 16 or 17", () => {
    const white = getProgressModel(
      classification("white"),
      "classification.style",
    )
    expect(white.segments.map((segment) => segment.id)).toEqual([
      "classification",
      "appearance",
      "nose",
      "palate",
      "conclusions",
    ])
    expect(white.segments.map((segment) => segment.count)).toEqual([
      2, 3, 3, 7, 1,
    ])
    expect(white.total).toBe(16)
    expect(white.segments.map((segment) => segment.widthPercent)).toEqual([
      12.5, 18.75, 18.75, 43.75, 6.25,
    ])
    expect(
      white.segments.reduce((sum, segment) => sum + segment.widthPercent, 0),
    ).toBeCloseTo(100)

    const rose = getProgressModel(
      classification("rose"),
      "classification.style",
    )
    expect(rose.segments.map((segment) => segment.count)).toEqual([
      2, 3, 3, 7, 1,
    ])
    expect(rose.total).toBe(16)

    const red = getProgressModel(classification("red"), "classification.style")
    expect(red.segments.map((segment) => segment.count)).toEqual([
      2, 3, 3, 8, 1,
    ])
    expect(red.total).toBe(17)
    expect(red.segments[3].widthPercent).toBeCloseTo((8 / 17) * 100)

    const unknown = getProgressModel(
      classification(null),
      "classification.style",
    )
    expect(unknown.segments.map((segment) => segment.count)).toEqual([
      2, 3, 3, 7, 1,
    ])
    expect(unknown.total).toBe(16)

    expect(white.segments.map((segment) => segment.labelKey)).toEqual([
      "domain.sections.classification",
      "domain.sections.appearance",
      "domain.sections.nose",
      "domain.sections.palate",
      "domain.sections.conclusions",
    ])
  })

  it("tracks positions, captions, segment states, and fill", () => {
    const first = getProgressModel(
      classification("white"),
      "classification.style",
    )
    expect(first.sectionId).toBe("classification")
    expect(first.sectionLabelKey).toBe("domain.sections.classification")
    expect(first.sectionPosition).toBe(1)
    expect(first.sectionTotal).toBe(2)
    expect(first.overallPosition).toBe(1)
    expect(first.sectionCaption).toEqual({
      labelKey: "domain.sections.classification",
      position: 1,
      total: 2,
    })
    expect(first.overallCaption).toEqual({ position: 1, total: 16 })
    expect(first.segments.map((segment) => segment.status)).toEqual([
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
      "upcoming",
    ])
    expect(first.segments[0].fillPercent).toBe(50)
    expect(first.segments.slice(1).every((s) => s.fillPercent === 0)).toBe(true)

    const colourStep = getProgressModel(
      classification("white"),
      "classification.colour",
    )
    expect(colourStep.sectionPosition).toBe(2)
    expect(colourStep.overallPosition).toBe(2)
    expect(colourStep.segments[0].fillPercent).toBe(100)

    const clarity = getProgressModel(
      classification("white"),
      "appearance.clarity",
    )
    expect(clarity.sectionId).toBe("appearance")
    expect(clarity.sectionPosition).toBe(1)
    expect(clarity.sectionTotal).toBe(3)
    expect(clarity.overallPosition).toBe(3)
    expect(clarity.segments.map((segment) => segment.status)).toEqual([
      "completed",
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ])
    expect(clarity.segments[0].fillPercent).toBe(100)
    expect(clarity.segments[1].fillPercent).toBeCloseTo(100 / 3)
  })

  it("matches the locked Palate captions for Red and White", () => {
    const redAcidity = getProgressModel(classification("red"), "palate.acidity")
    expect(redAcidity.sectionId).toBe("palate")
    expect(redAcidity.sectionPosition).toBe(2)
    expect(redAcidity.sectionTotal).toBe(8)
    expect(redAcidity.overallPosition).toBe(10)
    expect(redAcidity.total).toBe(17)
    expect(redAcidity.segments[3].fillPercent).toBe(25)
    expect(redAcidity.segments.map((segment) => segment.status)).toEqual([
      "completed",
      "completed",
      "completed",
      "current",
      "upcoming",
    ])

    const redTannin = getProgressModel(classification("red"), "palate.tannin")
    expect(redTannin.sectionPosition).toBe(3)
    expect(redTannin.overallPosition).toBe(11)

    const redAlcohol = getProgressModel(classification("red"), "palate.alcohol")
    expect(redAlcohol.sectionPosition).toBe(4)

    const whiteAcidity = getProgressModel(
      classification("white"),
      "palate.acidity",
    )
    expect(whiteAcidity.sectionPosition).toBe(2)
    expect(whiteAcidity.sectionTotal).toBe(7)
    expect(whiteAcidity.overallPosition).toBe(10)
    expect(whiteAcidity.total).toBe(16)

    const whiteAlcohol = getProgressModel(
      classification("white"),
      "palate.alcohol",
    )
    expect(whiteAlcohol.sectionPosition).toBe(3)
  })

  it("reaches full position on Conclusions", () => {
    const red = getProgressModel(
      classification("red"),
      "conclusions.qualityLevel",
    )
    expect(red.sectionId).toBe("conclusions")
    expect(red.sectionPosition).toBe(1)
    expect(red.sectionTotal).toBe(1)
    expect(red.overallPosition).toBe(17)
    expect(red.segments.map((segment) => segment.status)).toEqual([
      "completed",
      "completed",
      "completed",
      "completed",
      "current",
    ])
    expect(red.segments[4].fillPercent).toBe(100)

    const white = getProgressModel(
      classification("white"),
      "conclusions.qualityLevel",
    )
    expect(white.overallPosition).toBe(16)
    expect(white.total).toBe(16)
  })

  it("accepts a TastingSession classification shape", () => {
    const session: TastingSession = {
      classification: { style: "sparkling", colour: "red" },
      answers: {},
      sameAsNoseUsed: false,
    }
    expect(
      getProgressModel(session.classification, "palate.tannin").total,
    ).toBe(17)
  })
})
