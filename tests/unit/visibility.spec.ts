// @vitest-environment node
import { describe, expect, it } from "vitest"
import { fields } from "@/data/fields"
import { lexicon } from "@/data/lexicon"
import { createEmptySession } from "@/domain/session"
import type {
  ClusterDefinition,
  DescriptorId,
  TastingSession,
  WineColourId,
} from "@/domain/types"
import {
  getColourPalette,
  getSuggestedClusters,
  getVisibleClusters,
  getVisibleDescriptors,
  getVisibleFieldIds,
  getVisibleFields,
  getVisibleOptions,
  getVisibleSteps,
  isClusterSuggested,
  isClusterVisible,
  isDescriptorVisible,
  isFieldVisible,
  isSameAsNoseAvailable,
} from "@/domain/visibility"

const classification = (colour: WineColourId | null) => ({
  style: "still" as const,
  colour,
})

describe("field and option visibility", () => {
  it("hides Tannin for White and Rosé and shows it for Red", () => {
    expect(isFieldVisible("palate.tannin", "white")).toBe(false)
    expect(isFieldVisible("palate.tannin", "rose")).toBe(false)
    expect(isFieldVisible("palate.tannin", "red")).toBe(true)
    expect(isFieldVisible("palate.tannin", null)).toBe(false)
    expect(isFieldVisible("palate.tannin", null)).toBe(false)
    expect(isFieldVisible("appearance.clarity", null)).toBe(true)
    expect(isFieldVisible("palate.tannin", "red")).toBe(true)
    expect(isFieldVisible("appearance.clarity", "white")).toBe(true)

    expect(getVisibleFields("white")).toHaveLength(14)
    expect(getVisibleFields("rose")).toHaveLength(14)
    expect(getVisibleFields("red")).toHaveLength(15)
    expect(getVisibleFieldIds("white")).not.toContain("palate.tannin")
    expect(getVisibleFieldIds("rose")).not.toContain("palate.tannin")
    expect(getVisibleFieldIds("red")).toContain("palate.tannin")
    expect(getVisibleFields("red").map((field) => field.id)).toEqual(
      fields.map((field) => field.id),
    )
  })

  it("filters the colour field palette and returns scale options", () => {
    expect(getColourPalette("white").map((option) => option.id)).toEqual([
      "lemon-green",
      "lemon",
      "gold",
      "amber",
      "brown",
    ])
    expect(getColourPalette("rose").map((option) => option.id)).toEqual([
      "pink",
      "pink-orange",
      "orange",
    ])
    expect(getColourPalette("red").map((option) => option.id)).toEqual([
      "purple",
      "ruby",
      "garnet",
      "tawny",
      "brown",
    ])
    expect(getColourPalette(null)).toEqual([])
    expect(getVisibleOptions("appearance.colour", "red")).toEqual(
      getColourPalette("red"),
    )
    expect(
      getVisibleOptions("appearance.clarity", "white").map(
        (option) => option.id,
      ),
    ).toEqual(["clear", "hazy"])
    expect(getVisibleOptions("nose.aromaCharacteristics", "red")).toEqual([])
    expect(getVisibleOptions("palate.tannin", "red").map((o) => o.id)).toEqual([
      "low",
      "medium",
      "high",
    ])
    expect(getVisibleOptions("palate.tannin", "white")).toEqual([])
    expect(getVisibleOptions("palate.tannin", "rose")).toEqual([])
    expect(getVisibleOptions("palate.tannin", null)).toEqual([])
  })

  it("derives visible steps in fixed order with and without Tannin", () => {
    const whiteSteps = getVisibleSteps(classification("white"))
    const roseSteps = getVisibleSteps(classification("rose"))
    const redSteps = getVisibleSteps(classification("red"))
    const unknownSteps = getVisibleSteps(classification(null))

    expect(whiteSteps.slice(0, 2)).toEqual([
      "classification.style",
      "classification.colour",
    ])
    expect(whiteSteps).toHaveLength(16)
    expect(roseSteps).toHaveLength(16)
    expect(redSteps).toHaveLength(17)
    expect(unknownSteps).toHaveLength(16)
    expect(whiteSteps).not.toContain("palate.tannin")
    expect(roseSteps).not.toContain("palate.tannin")
    expect(redSteps).toContain("palate.tannin")
    expect(redSteps.indexOf("palate.tannin")).toBe(
      redSteps.indexOf("palate.acidity") + 1,
    )
    expect(whiteSteps.indexOf("palate.alcohol")).toBe(
      whiteSteps.indexOf("palate.acidity") + 1,
    )

    const session: TastingSession = {
      ...createEmptySession(),
      classification: classification("red"),
    }
    expect(getVisibleSteps(session)).toEqual(redSteps)
  })
})

describe("lexicon visibility and suggestions", () => {
  it("filters clusters by wine colour", () => {
    const ids = (colour: WineColourId | null) =>
      getVisibleClusters(lexicon, colour).map((cluster) => cluster.id)

    expect(ids("white")).toHaveLength(15)
    expect(ids("white")).not.toContain("redFruit")
    expect(ids("white")).not.toContain("blackFruit")
    expect(ids("white")).not.toContain("tertRed")
    expect(ids("white")).toContain("tertWhite")
    expect(ids("white")).toContain("tertOxidised")

    expect(ids("rose")).toHaveLength(16)
    expect(ids("rose")).toContain("redFruit")
    expect(ids("rose")).not.toContain("blackFruit")
    expect(ids("rose")).not.toContain("tertRed")
    expect(ids("rose")).toContain("tertWhite")

    expect(ids("red")).toHaveLength(17)
    expect(ids("red")).toContain("redFruit")
    expect(ids("red")).toContain("blackFruit")
    expect(ids("red")).toContain("tertRed")
    expect(ids("red")).not.toContain("tertWhite")
    expect(ids("red")).toContain("tertOxidised")

    expect(ids(null)).toHaveLength(13)

    const cluster = lexicon.categories[0].clusters.find(
      (candidate) => candidate.id === "redFruit",
    ) as ClusterDefinition
    expect(isClusterVisible(cluster, "white")).toBe(false)
    expect(isClusterVisible(cluster, "rose")).toBe(true)
    expect(isClusterVisible(cluster, null)).toBe(false)
  })

  it("filters descriptors through their cluster", () => {
    expect(
      getVisibleDescriptors(lexicon, "white").some(
        (descriptor) => descriptor.clusterId === "blackFruit",
      ),
    ).toBe(false)
    expect(
      getVisibleDescriptors(lexicon, "red").some(
        (descriptor) => descriptor.clusterId === "tertWhite",
      ),
    ).toBe(false)
    expect(
      isDescriptorVisible(lexicon, "blackFruit:blackcurrant", "white"),
    ).toBe(false)
    expect(
      isDescriptorVisible(lexicon, "blackFruit:blackcurrant", "rose"),
    ).toBe(false)
    expect(isDescriptorVisible(lexicon, "blackFruit:blackcurrant", "red")).toBe(
      true,
    )
    expect(isDescriptorVisible(lexicon, "tertRed:leather", "rose")).toBe(false)
    expect(isDescriptorVisible(lexicon, "tertWhite:almond", "red")).toBe(false)
    expect(isDescriptorVisible(lexicon, "tertOxidised:walnut", "red")).toBe(
      true,
    )
    expect(
      isDescriptorVisible(lexicon, "missing:descriptor" as DescriptorId, "red"),
    ).toBe(false)
  })

  it("adds style suggestion tags without hiding clusters", () => {
    const suggestedIds = (
      style: "still" | "sparkling" | "sweet" | "fortified" | null,
    ) => getSuggestedClusters(lexicon, style).map((cluster) => cluster.id)

    expect(suggestedIds("sparkling")).toEqual(["yeast"])
    expect(suggestedIds("fortified")).toEqual(["yeast", "tertOxidised"])
    expect(suggestedIds("still")).toEqual([])
    expect(suggestedIds("sweet")).toEqual([])
    expect(suggestedIds(null)).toEqual([])

    const yeast = lexicon.categories[1].clusters[0]
    expect(isClusterSuggested(yeast, "sparkling")).toBe(true)
    expect(isClusterSuggested(yeast, "fortified")).toBe(true)
    expect(isClusterSuggested(yeast, "still")).toBe(false)
    expect(isClusterSuggested(yeast, null)).toBe(false)
  })
})

describe("Same as nose availability", () => {
  it("requires nose picks and an unused action", () => {
    const empty = createEmptySession()
    expect(isSameAsNoseAvailable(empty)).toBe(false)

    const withNose: TastingSession = {
      ...empty,
      classification: classification("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["floral:blossom"],
        },
      },
    }
    expect(isSameAsNoseAvailable(withNose)).toBe(true)

    expect(isSameAsNoseAvailable({ ...withNose, sameAsNoseUsed: true })).toBe(
      false,
    )

    const emptyNose: TastingSession = {
      ...withNose,
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: [],
        },
      },
    }
    expect(isSameAsNoseAvailable(emptyNose)).toBe(false)
  })
})
