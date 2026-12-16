import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import { i18n } from "@/i18n"
import ResultsView from "@/views/ResultsView.vue"

describe("Results view", () => {
  it("renders its heading through i18n", () => {
    const wrapper = mount(ResultsView, {
      global: { plugins: [i18n] },
    })

    expect(wrapper.get("h1").text()).toBe("Tasting note")

    wrapper.unmount()
  })
})
