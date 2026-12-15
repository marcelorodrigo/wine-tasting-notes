import { flushPromises, mount } from "@vue/test-utils"
import { ToastRegion } from "@ui-sdk/vue/toast"
import { beforeEach, describe, expect, it, vi } from "vitest"
import App from "@/App.vue"
import { i18n } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"

describe("app shell", () => {
  beforeEach(async () => {
    useTastingStore().reset()
    await router.replace("/")
    await router.isReady()
  })

  it("renders the Home route inside the shell", async () => {
    const wrapper = mount(App, {
      global: { plugins: [i18n, router] },
      attachTo: document.body,
    })
    await flushPromises()

    expect(wrapper.findComponent(ToastRegion).exists()).toBe(true)
    expect(wrapper.get("h1").text()).toBe("Wine Tasting Notes")

    wrapper.unmount()
  })

  it("resets the session and replaces to Tasting from Home", async () => {
    const store = useTastingStore()
    store.setStyle("still")
    store.setColour("red")
    const historyLength = window.history.length

    const wrapper = mount(App, {
      global: { plugins: [i18n, router] },
      attachTo: document.body,
    })
    await flushPromises()

    await wrapper.get("button").trigger("click")
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("tasting"),
    )
    await flushPromises()

    expect(store.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
    expect(window.history.length).toBe(historyLength)
    expect(wrapper.get("h1").text()).toBe("Wine style")

    wrapper.unmount()
  })
})
