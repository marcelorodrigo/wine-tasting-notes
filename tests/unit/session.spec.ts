// @vitest-environment node
import { describe, expect, it } from "vitest"
import {
  answerSingle,
  applyColourChange,
  applySameAsNose,
  applyStyleChange,
  clearAnswer,
  createEmptySession,
  setDescriptors,
  toggleDescriptor,
} from "@/domain/session"
import type {
  DescriptorId,
  TastingSession,
  WineColourId,
  WineStyleId,
} from "@/domain/types"

function sessionFor(
  colour: WineColourId,
  style: WineStyleId = "still",
): TastingSession {
  return {
    classification: { style, colour },
    answers: {},
    sameAsNoseUsed: false,
  }
}

describe("empty session and style changes", () => {
  it("creates independent empty sessions", () => {
    const first = createEmptySession()
    const second = createEmptySession()
    expect(first).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
    first.classification.style = "still"
    expect(second.classification.style).toBeNull()
    expect(first).not.toBe(second)
  })

  it("changes style without clearing answers or used flag", () => {
    const initial: TastingSession = {
      ...sessionFor("red", "still"),
      answers: {
        "nose.condition": { fieldId: "nose.condition", optionId: "clean" },
      },
      sameAsNoseUsed: true,
    }
    const next = applyStyleChange(initial, "fortified")
    expect(next.classification).toEqual({ style: "fortified", colour: "red" })
    expect(next.answers).toEqual(initial.answers)
    expect(next.sameAsNoseUsed).toBe(true)
    expect(initial.classification.style).toBe("still")
  })
})

describe("single-select and clear operations", () => {
  it("answers, replaces, clears, and deletes entries without mutating", () => {
    const initial = sessionFor("red")
    const answered = answerSingle(initial, "nose.condition", "clean")
    expect(answered.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "clean",
    })
    expect(initial.answers["nose.condition"]).toBeUndefined()

    const replaced = answerSingle(answered, "nose.condition", "unclean")
    expect(replaced.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "unclean",
    })
    expect(answered.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "clean",
    })

    const emptied = answerSingle(replaced, "nose.condition", null)
    expect(emptied.answers).toEqual({})
    expect(replaced.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "unclean",
    })

    const cleared = clearAnswer(replaced, "nose.condition")
    expect(cleared.answers).toEqual({})
    expect(cleared.answers).not.toHaveProperty("nose.condition")

    const clearedDescriptor = clearAnswer(
      setDescriptors(sessionFor("red"), "nose.aromaCharacteristics", [
        "floral:blossom",
      ]),
      "nose.aromaCharacteristics",
    )
    expect(clearedDescriptor.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )
  })

  it("does not store hidden fields for the current or unknown colour", () => {
    const white = answerSingle(sessionFor("white"), "palate.tannin", "high")
    expect(white.answers).not.toHaveProperty("palate.tannin")

    const red = answerSingle(sessionFor("red"), "palate.tannin", "high")
    expect(red.answers["palate.tannin"]).toEqual({
      fieldId: "palate.tannin",
      optionId: "high",
    })

    const unknownColour = answerSingle(
      createEmptySession(),
      "palate.tannin",
      "high",
    )
    expect(unknownColour.answers).not.toHaveProperty("palate.tannin")
  })
})

describe("descriptor operations", () => {
  it("sets deduplicated picks, deletes when emptied, and filters hidden picks", () => {
    const initial = sessionFor("white")
    const set = setDescriptors(initial, "nose.aromaCharacteristics", [
      "floral:blossom",
      "citrusFruit:lemon",
      "floral:blossom",
    ])
    expect(set.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom", "citrusFruit:lemon"],
    })
    expect(initial.answers).toEqual({})

    const filtered = setDescriptors(set, "nose.aromaCharacteristics", [
      "blackFruit:blackcurrant",
      "floral:blossom",
      "tertRed:leather",
      "tertWhite:almond",
    ])
    expect(filtered.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom", "tertWhite:almond"],
    })

    const emptied = setDescriptors(filtered, "nose.aromaCharacteristics", [])
    expect(emptied.answers).not.toHaveProperty("nose.aromaCharacteristics")

    const allHidden = setDescriptors(
      sessionFor("white"),
      "palate.flavourCharacteristics",
      ["blackFruit:blackcurrant", "tertRed:leather"],
    )
    expect(allHidden.answers).not.toHaveProperty(
      "palate.flavourCharacteristics",
    )

    const unknownColourHidden = setDescriptors(
      createEmptySession(),
      "nose.aromaCharacteristics",
      ["blackFruit:blackcurrant"],
    )
    expect(unknownColourHidden.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )

    const unknownColourVisible = setDescriptors(
      createEmptySession(),
      "nose.aromaCharacteristics",
      ["floral:blossom"],
    )
    expect(unknownColourVisible.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom"],
    })
  })

  it("toggles picks and removes the entry on last removal", () => {
    const initial = sessionFor("red")
    const added = toggleDescriptor(
      initial,
      "nose.aromaCharacteristics",
      "floral:blossom",
    )
    expect(added.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom"],
    })

    const addedSecond = toggleDescriptor(
      added,
      "nose.aromaCharacteristics",
      "oak:vanilla",
    )
    expect(addedSecond.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom", "oak:vanilla"],
    })

    const removed = toggleDescriptor(
      addedSecond,
      "nose.aromaCharacteristics",
      "floral:blossom",
    )
    expect(removed.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["oak:vanilla"],
    })

    const removedLast = toggleDescriptor(
      removed,
      "nose.aromaCharacteristics",
      "oak:vanilla",
    )
    expect(removedLast.answers).not.toHaveProperty("nose.aromaCharacteristics")

    const hiddenToggle = toggleDescriptor(
      sessionFor("white"),
      "nose.aromaCharacteristics",
      "blackFruit:blackcurrant",
    )
    expect(hiddenToggle.answers).not.toHaveProperty("nose.aromaCharacteristics")
  })
})

describe("colour change pruning", () => {
  it("clears incompatible colour and Tannin, removes hidden picks, and preserves compatible answers", () => {
    const initial: TastingSession = {
      classification: { style: "sparkling", colour: "red" },
      answers: {
        "appearance.clarity": {
          fieldId: "appearance.clarity",
          optionId: "clear",
        },
        "appearance.colour": {
          fieldId: "appearance.colour",
          optionId: "ruby",
        },
        "nose.condition": {
          fieldId: "nose.condition",
          optionId: "clean",
        },
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: [
            "blackFruit:blackcurrant",
            "floral:blossom",
            "tertRed:leather",
            "tertWhite:almond",
            "tertOxidised:walnut",
            "redFruit:strawberry",
          ],
        },
        "palate.tannin": { fieldId: "palate.tannin", optionId: "high" },
        "palate.acidity": { fieldId: "palate.acidity", optionId: "medium" },
        "palate.flavourCharacteristics": {
          fieldId: "palate.flavourCharacteristics",
          descriptorIds: ["blackFruit:blackberry", "malolactic:butter"],
        },
      },
      sameAsNoseUsed: true,
    }
    const snapshot = structuredClone(initial)

    const result = applyColourChange(initial, "white")

    expect(result.pruneSummary).toEqual({
      clearedColour: true,
      clearedTannin: true,
      removedAromaPicks: 3,
      removedFlavourPicks: 1,
    })
    expect(result.session.classification).toEqual({
      style: "sparkling",
      colour: "white",
    })
    expect(result.session.answers["appearance.colour"]).toBeUndefined()
    expect(result.session.answers["palate.tannin"]).toBeUndefined()
    expect(result.session.answers["appearance.clarity"]).toEqual({
      fieldId: "appearance.clarity",
      optionId: "clear",
    })
    expect(result.session.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "clean",
    })
    expect(result.session.answers["palate.acidity"]).toEqual({
      fieldId: "palate.acidity",
      optionId: "medium",
    })
    expect(result.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: [
        "floral:blossom",
        "tertWhite:almond",
        "tertOxidised:walnut",
      ],
    })
    expect(result.session.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["malolactic:butter"],
    })
    expect(result.session.sameAsNoseUsed).toBe(true)
    expect(initial).toEqual(snapshot)
  })

  it("preserves brown across white and red palettes and clears incompatible colours", () => {
    const redBrown = answerSingle(
      answerSingle(sessionFor("red"), "appearance.colour", "brown"),
      "appearance.intensity",
      "deep",
    )
    const preserved = applyColourChange(redBrown, "white")
    expect(preserved.pruneSummary.clearedColour).toBe(false)
    expect(preserved.session.answers["appearance.colour"]).toEqual({
      fieldId: "appearance.colour",
      optionId: "brown",
    })
    expect(preserved.session.answers["appearance.intensity"]).toEqual({
      fieldId: "appearance.intensity",
      optionId: "deep",
    })

    const whiteGold = answerSingle(
      sessionFor("white"),
      "appearance.colour",
      "gold",
    )
    const cleared = applyColourChange(whiteGold, "red")
    expect(cleared.pruneSummary.clearedColour).toBe(true)
    expect(cleared.session.answers).not.toHaveProperty("appearance.colour")

    const redRuby = answerSingle(sessionFor("red"), "appearance.colour", "ruby")
    const clearedRose = applyColourChange(redRuby, "rose")
    expect(clearedRose.pruneSummary.clearedColour).toBe(true)
    expect(clearedRose.session.answers).not.toHaveProperty("appearance.colour")

    const nullColourAnswer: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "appearance.colour": {
          fieldId: "appearance.colour",
          optionId: null,
        },
      },
    }
    const nullResult = applyColourChange(nullColourAnswer, "white")
    expect(nullResult.pruneSummary.clearedColour).toBe(false)
    expect(nullResult.session.answers).not.toHaveProperty("appearance.colour")
  })

  it("keeps Tannin for Red, clears it for Rosé, and ignores missing answers", () => {
    const red = answerSingle(sessionFor("red"), "palate.tannin", "high")
    const sameRed = applyColourChange(red, "red")
    expect(sameRed.pruneSummary).toEqual({
      clearedColour: false,
      clearedTannin: false,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    })
    expect(sameRed.session.answers["palate.tannin"]).toEqual({
      fieldId: "palate.tannin",
      optionId: "high",
    })

    const rose = applyColourChange(red, "rose")
    expect(rose.pruneSummary.clearedTannin).toBe(true)
    expect(rose.session.answers).not.toHaveProperty("palate.tannin")

    const noTannin = applyColourChange(sessionFor("red"), "white")
    expect(noTannin.pruneSummary.clearedTannin).toBe(false)
  })

  it("deletes descriptor entries when all picks are pruned and keeps skipped fields absent", () => {
    const initial: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["blackFruit:blackcurrant", "tertRed:leather"],
        },
        "palate.flavourCharacteristics": {
          fieldId: "palate.flavourCharacteristics",
          descriptorIds: [],
        },
      },
    }
    const result = applyColourChange(initial, "white")
    expect(result.pruneSummary.removedAromaPicks).toBe(2)
    expect(result.pruneSummary.removedFlavourPicks).toBe(0)
    expect(result.session.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )
    expect(result.session.answers).not.toHaveProperty(
      "palate.flavourCharacteristics",
    )
    expect(result.session.answers).not.toHaveProperty("palate.acidity")
  })

  it("prunes Same as nose copies as ordinary picks and does not restore the used flag", () => {
    const base: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["blackFruit:blackcurrant"],
        },
      },
    }
    const copied = applySameAsNose(base)
    expect(copied.session.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["blackFruit:blackcurrant"],
    })
    const pruned = applyColourChange(copied.session, "white")
    expect(pruned.pruneSummary.removedAromaPicks).toBe(1)
    expect(pruned.pruneSummary.removedFlavourPicks).toBe(1)
    expect(pruned.session.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )
    expect(pruned.session.answers).not.toHaveProperty(
      "palate.flavourCharacteristics",
    )
    expect(pruned.session.sameAsNoseUsed).toBe(true)
  })
})

describe("Same as nose merge", () => {
  it("merges nose picks as a no-duplicate union and sets the used flag", () => {
    const initial: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["oak:vanilla", "floral:blossom"],
        },
        "palate.flavourCharacteristics": {
          fieldId: "palate.flavourCharacteristics",
          descriptorIds: ["citrusFruit:lemon", "oak:vanilla"],
        },
      },
    }
    const snapshot = structuredClone(initial)
    const result = applySameAsNose(initial)

    expect(result.copiedCount).toBe(2)
    expect(result.session.sameAsNoseUsed).toBe(true)
    expect(result.session.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["citrusFruit:lemon", "oak:vanilla", "floral:blossom"],
    })
    expect(result.session.answers["nose.aromaCharacteristics"]).toEqual(
      initial.answers["nose.aromaCharacteristics"],
    )
    expect(initial).toEqual(snapshot)
  })

  it("copies independent ordinary picks and does not react to later nose edits", () => {
    const base: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["floral:blossom", "citrusFruit:lemon"],
        },
      },
    }
    const copied = applySameAsNose(base).session
    const noseEdited = setDescriptors(copied, "nose.aromaCharacteristics", [
      "oak:vanilla",
    ])
    expect(noseEdited.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["floral:blossom", "citrusFruit:lemon"],
    })

    const flavourEdited = toggleDescriptor(
      noseEdited,
      "palate.flavourCharacteristics",
      "floral:blossom" as DescriptorId,
    )
    expect(flavourEdited.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["citrusFruit:lemon"],
    })
  })

  it("does not merge again after the action has been used", () => {
    const initial: TastingSession = {
      ...sessionFor("red"),
      answers: {
        "nose.aromaCharacteristics": {
          fieldId: "nose.aromaCharacteristics",
          descriptorIds: ["oak:vanilla"],
        },
        "palate.flavourCharacteristics": {
          fieldId: "palate.flavourCharacteristics",
          descriptorIds: ["floral:blossom"],
        },
      },
      sameAsNoseUsed: true,
    }
    const result = applySameAsNose(initial)
    expect(result.copiedCount).toBe(0)
    expect(result.session.sameAsNoseUsed).toBe(true)
    expect(result.session.answers["palate.flavourCharacteristics"]).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["floral:blossom"],
    })
    expect(result.session.answers["nose.aromaCharacteristics"]).toEqual(
      initial.answers["nose.aromaCharacteristics"],
    )
  })

  it("does nothing when the nose has no picks", () => {
    const initial = sessionFor("red")
    const result = applySameAsNose(initial)
    expect(result.copiedCount).toBe(0)
    expect(result.session.sameAsNoseUsed).toBe(false)
    expect(result.session.answers).toEqual({})
    expect(result.session).not.toBe(initial)
  })
})
