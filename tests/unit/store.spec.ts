import { describe, expect, it } from "vitest"
import { createTastingStore } from "@/stores/tastingSession"

describe("tasting session store", () => {
  it("keeps stores isolated and resets classification", () => {
    const first = createTastingStore()
    const second = createTastingStore()

    first.setStyle("still")
    first.setColour("red")

    expect(first.isClassificationComplete.value).toBe(true)
    expect(second.isClassificationComplete.value).toBe(false)

    first.reset()

    expect(first.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
    expect(first.isClassificationComplete.value).toBe(false)
  })

  it("resets session, step, direction, notice, and Same as nose", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("red")
    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    store.applySameAsNose()
    store.nextStep()
    store.state.direction = "back"
    store.state.pruneNotice = {
      clearedColour: true,
      clearedTannin: false,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    }

    store.reset()

    expect(store.state.session).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
    expect(store.state.step).toBe("classification.style")
    expect(store.state.direction).toBe("forward")
    expect(store.state.pruneNotice).toBeNull()
  })

  it("setStyle clears no answers and clears any prune notice", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("red")
    store.answerSingle("nose.condition", "clean")
    store.state.pruneNotice = {
      clearedColour: true,
      clearedTannin: false,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    }

    store.setStyle("fortified")

    expect(store.state.session.classification).toEqual({
      style: "fortified",
      colour: "red",
    })
    expect(store.state.session.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "clean",
    })
    expect(store.state.pruneNotice).toBeNull()
  })

  it("setColour returns the prune summary, stores a notice only when answers cleared, and keeps the step", () => {
    const store = createTastingStore()
    store.setStyle("sparkling")
    store.setColour("red")
    store.state.step = "classification.colour"
    store.answerSingle("appearance.colour", "ruby")
    store.setDescriptors("nose.aromaCharacteristics", [
      "blackFruit:blackcurrant",
      "floral:blossom",
    ])
    store.answerSingle("palate.tannin", "high")
    store.setDescriptors("palate.flavourCharacteristics", [
      "blackFruit:blackberry",
    ])

    const summary = store.setColour("white")

    expect(summary).toEqual({
      clearedColour: true,
      clearedTannin: true,
      removedAromaPicks: 1,
      removedFlavourPicks: 1,
    })
    expect(store.state.pruneNotice).toEqual(summary)
    expect(store.state.step).toBe("classification.colour")
    expect(store.state.session.classification).toEqual({
      style: "sparkling",
      colour: "white",
    })
    expect(store.state.session.answers).not.toHaveProperty("appearance.colour")
    expect(store.state.session.answers).not.toHaveProperty("palate.tannin")
    expect(store.state.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom"],
    })
    expect(
      store.state.session.answers["palate.flavourCharacteristics"],
    ).toBeUndefined()

    const second = store.setColour("rose")
    expect(second).toEqual({
      clearedColour: false,
      clearedTannin: false,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    })
    expect(store.state.pruneNotice).toBeNull()
  })

  it("uses the step unchanged for colour changes even away from the colour screen", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("red")
    store.state.step = "appearance.clarity"

    store.setColour("white")

    expect(store.state.step).toBe("appearance.clarity")
    expect(store.state.pruneNotice).toBeNull()
  })

  it("updates answers by ID and deletes emptied answers", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("red")

    store.answerSingle("palate.acidity", "high")
    expect(store.state.session.answers["palate.acidity"]).toEqual({
      fieldId: "palate.acidity",
      optionId: "high",
    })

    store.answerSingle("palate.acidity", null)
    expect(store.state.session.answers).not.toHaveProperty("palate.acidity")

    store.answerSingle("palate.acidity", "low")
    store.clearAnswer("palate.acidity")
    expect(store.state.session.answers).not.toHaveProperty("palate.acidity")

    store.setDescriptors("nose.aromaCharacteristics", [
      "floral:blossom",
      "citrusFruit:lemon",
    ])
    store.toggleDescriptor("nose.aromaCharacteristics", "floral:blossom")
    expect(store.state.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["citrusFruit:lemon"],
    })

    store.toggleDescriptor("nose.aromaCharacteristics", "citrusFruit:lemon")
    expect(store.state.session.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )

    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    store.setDescriptors("nose.aromaCharacteristics", [])
    expect(store.state.session.answers).not.toHaveProperty(
      "nose.aromaCharacteristics",
    )
  })

  it("applies Same as nose as a one-time union and clears the notice on request", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("red")
    store.setDescriptors("nose.aromaCharacteristics", [
      "floral:blossom",
      "oak:vanilla",
    ])
    store.setDescriptors("palate.flavourCharacteristics", [
      "citrusFruit:lemon",
      "oak:vanilla",
    ])

    expect(store.isSameAsNoseAvailable.value).toBe(true)
    expect(store.applySameAsNose()).toBe(2)
    expect(store.isSameAsNoseAvailable.value).toBe(false)
    expect(store.state.session.sameAsNoseUsed).toBe(true)
    expect(
      store.state.session.answers["palate.flavourCharacteristics"],
    ).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["citrusFruit:lemon", "oak:vanilla", "floral:blossom"],
    })
    expect(store.applySameAsNose()).toBe(0)

    store.state.pruneNotice = {
      clearedColour: false,
      clearedTannin: true,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    }
    store.clearPruneNotice()
    expect(store.state.pruneNotice).toBeNull()
  })

  it("derives visible steps, current field, progress model, and Same as nose availability", () => {
    const store = createTastingStore()
    expect(store.visibleSteps.value).toHaveLength(16)
    expect(store.currentField.value).toBeNull()
    expect(store.progressModel.value.sectionId).toBe("classification")
    expect(store.progressModel.value.overallCaption).toEqual({
      position: 1,
      total: 16,
    })
    expect(store.isSameAsNoseAvailable.value).toBe(false)

    store.setStyle("still")
    store.setColour("red")
    store.state.step = "appearance.clarity"

    expect(store.visibleSteps.value).toHaveLength(17)
    expect(store.currentField.value?.id).toBe("appearance.clarity")
    expect(store.progressModel.value.sectionId).toBe("appearance")
    expect(store.progressModel.value.overallPosition).toBe(3)
    expect(store.progressModel.value.total).toBe(17)

    store.state.step = "classification.style"
    expect(store.currentField.value).toBeNull()
  })

  it("moves through visible steps linearly with direction and notice clearing", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("white")
    store.state.pruneNotice = {
      clearedColour: false,
      clearedTannin: true,
      removedAromaPicks: 0,
      removedFlavourPicks: 0,
    }

    expect(store.nextStep()).toBe("step")
    expect(store.state.step).toBe("classification.colour")
    expect(store.state.direction).toBe("forward")
    expect(store.state.pruneNotice).toBeNull()

    expect(store.nextStep()).toBe("step")
    expect(store.state.step).toBe("appearance.clarity")

    expect(store.previousStep()).toBe("step")
    expect(store.state.step).toBe("classification.colour")
    expect(store.state.direction).toBe("back")

    store.state.step = "palate.acidity"
    expect(store.nextStep()).toBe("step")
    expect(store.state.step).toBe("palate.alcohol")

    store.setColour("red")
    store.state.step = "palate.acidity"
    expect(store.nextStep()).toBe("step")
    expect(store.state.step).toBe("palate.tannin")

    store.state.step = "conclusions.qualityLevel"
    expect(store.nextStep()).toBe("results")
    expect(store.state.direction).toBe("forward")
    expect(store.state.step).toBe("conclusions.qualityLevel")

    store.state.step = "classification.style"
    expect(store.previousStep()).toBe("home")
    expect(store.state.direction).toBe("back")
    expect(store.state.step).toBe("classification.style")
  })

  it("recovers to the first visible step when the current step is not visible", () => {
    const store = createTastingStore()
    store.setStyle("still")
    store.setColour("white")
    store.state.step = "palate.tannin"

    expect(store.nextStep()).toBe("step")
    expect(store.state.step).toBe("classification.style")
    expect(store.state.direction).toBe("forward")
  })
})
