import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import WizardHeader from "@/components/WizardHeader.vue"
import { getProgressModel } from "@/domain/progress"
import { i18n } from "@/i18n"
import { colorScheme } from "@/theme"

const progress = getProgressModel(
  { style: null, colour: null },
  "classification.style",
)

describe("WizardHeader", () => {
  beforeEach(() => {
    localStorage.clear()
    colorScheme.set("system")
  })

  afterEach(() => {
    localStorage.clear()
    colorScheme.set("system")
    document.documentElement.classList.remove("dark")
  })

  it("renders Back, Start over, theme toggle, and progress chrome", async () => {
    const wrapper = mount(WizardHeader, {
      props: { progress },
      global: { plugins: [i18n] },
      attachTo: document.body,
    })
    await flushPromises()

    const back = wrapper.get('button[aria-label="Back"]')
    expect(back.classes()).toContain("size-11")
    expect(back.get("svg").attributes("aria-hidden")).toBe("true")

    expect(
      wrapper
        .findAll("button")
        .some((button) => button.text() === "Start over"),
    ).toBe(true)
    expect(
      wrapper.find('button[aria-label="Switch to dark theme"]').exists(),
    ).toBe(true)
    expect(wrapper.find('[role="progressbar"]').exists()).toBe(true)
    expect(wrapper.text()).toContain("Classification · 1 of 2")
    expect(wrapper.text()).toContain("1 of 16")

    await back.trigger("click")
    expect(wrapper.emitted("back")).toHaveLength(1)

    wrapper.unmount()
  })

  it("forwards Start over confirmation", async () => {
    const wrapper = mount(WizardHeader, {
      props: { progress },
      global: { plugins: [i18n] },
      attachTo: document.body,
    })
    await flushPromises()

    const trigger = wrapper
      .findAll("button")
      .find((button) => button.text() === "Start over")!
    await trigger.trigger("click")
    await flushPromises()

    const dialog = wrapper.get('[role="alertdialog"]')
    const confirm = dialog
      .findAll("button")
      .find((button) => button.text() === "Start over")!
    await confirm.trigger("click")
    await flushPromises()

    expect(wrapper.emitted("startOver")).toHaveLength(1)

    wrapper.unmount()
  })
})
