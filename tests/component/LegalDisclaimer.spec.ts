import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import LegalDisclaimer from "@/components/LegalDisclaimer.vue"
import { i18n, translate } from "@/i18n"

describe("LegalDisclaimer", () => {
  it("renders the single legal.disclaimer message", () => {
    const wrapper = mount(LegalDisclaimer, {
      global: { plugins: [i18n] },
    })

    expect(wrapper.get("p").text()).toBe(translate("legal.disclaimer"))

    wrapper.unmount()
  })
})
