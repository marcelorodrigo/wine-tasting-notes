import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import ThemeToggle from "@/components/ThemeToggle.vue"
import { i18n } from "@/i18n"
import { colorScheme } from "@/theme"

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear()
    colorScheme.set("system")
  })

  afterEach(() => {
    localStorage.clear()
    colorScheme.set("system")
    document.documentElement.classList.remove("dark")
  })

  it("labels the action from the resolved theme and toggles to an explicit value", async () => {
    const wrapper = mount(ThemeToggle, {
      global: { plugins: [i18n] },
    })
    await flushPromises()

    const button = wrapper.get("button")
    expect(button.attributes("aria-label")).toBe("Switch to dark theme")
    expect(button.get("svg").attributes("aria-hidden")).toBe("true")

    await button.trigger("click")
    await flushPromises()

    expect(button.attributes("aria-label")).toBe("Switch to light theme")
    expect(localStorage.getItem("wtn-theme")).toBe("dark")
    expect(button.get("svg").attributes("aria-hidden")).toBe("true")

    await button.trigger("click")
    await flushPromises()

    expect(button.attributes("aria-label")).toBe("Switch to dark theme")
    expect(localStorage.getItem("wtn-theme")).toBe("light")

    wrapper.unmount()
  })
})
