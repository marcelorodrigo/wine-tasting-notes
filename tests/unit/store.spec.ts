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
})
