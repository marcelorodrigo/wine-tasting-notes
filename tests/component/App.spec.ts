import { ToastRegion } from "@ui-sdk/vue/toast"
import { flushPromises, mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it } from "vitest"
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
    expect(wrapper.get("h1").text()).toBe("Taste the wine. Write the note.")

    wrapper.unmount()
  })
})
