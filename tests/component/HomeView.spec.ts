import { flushPromises, mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { i18n } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"
import HomeView from "@/views/HomeView.vue"

describe("Home view", () => {
  beforeEach(async () => {
    useTastingStore().reset()
    await router.replace("/")
  })

  it("renders the wordmark and Start tasting action", async () => {
    const wrapper = mount(HomeView, {
      global: { plugins: [i18n, router] },
    })
    await flushPromises()

    expect(wrapper.get("h1").text()).toBe("Wine Tasting Notes")
    expect(wrapper.get("button").text()).toBe("Start tasting")

    wrapper.unmount()
  })

  it("resets the session and replaces to Tasting", async () => {
    const store = useTastingStore()
    store.setStyle("still")
    store.setColour("red")
    const historyLength = window.history.length

    const wrapper = mount(HomeView, {
      global: { plugins: [i18n, router] },
    })

    await wrapper.get("button").trigger("click")
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("tasting"),
    )

    expect(store.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
    expect(window.history).toHaveLength(historyLength)

    wrapper.unmount()
  })
})
