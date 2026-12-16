import { beforeEach, describe, expect, it } from "vitest"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"

describe("Results route guard", () => {
  beforeEach(async () => {
    useTastingStore().reset()
    await router.replace("/")
  })

  it("redirects to Home when classification is incomplete", async () => {
    useTastingStore().setStyle("still")

    await router.replace("/results")

    expect(router.currentRoute.value.name).toBe("home")
  })

  it("allows Results when classification is complete", async () => {
    useTastingStore().setStyle("still")
    useTastingStore().setColour("red")

    await router.replace("/results")

    expect(router.currentRoute.value.name).toBe("results")
  })

  it("resets the session when entering Home", async () => {
    const store = useTastingStore()
    store.setStyle("still")
    store.setColour("red")

    await router.replace("/tasting")
    await router.replace("/")

    expect(store.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
  })
})
