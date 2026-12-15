import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import { i18n } from "@/i18n"
import TastingView from "@/views/TastingView.vue"

describe("Tasting view", () => {
  it("renders its heading through i18n", () => {
    const wrapper = mount(TastingView, {
      global: { plugins: [i18n] },
    })

    expect(wrapper.get("h1").text()).toBe("Wine style")

    wrapper.unmount()
  })
})
