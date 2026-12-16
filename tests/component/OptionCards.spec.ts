import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, describe, expect, it } from "vitest"
import OptionCards from "@/components/OptionCards.vue"
import type { OptionCardItem } from "@/components/OptionCards.vue"

const options: OptionCardItem[] = [
  { id: "still", label: "Still" },
  { id: "sparkling", label: "Sparkling", cue: "bubbles" },
  { id: "sweet", label: "Sweet" },
  { id: "fortified", label: "Fortified" },
]

let wrapper: ReturnType<typeof mount> | undefined

function mountCards(
  props: {
    modelValue?: string | null
    poppingOptionId?: string | null
  } = {},
) {
  wrapper = mount(OptionCards, {
    props: {
      options,
      modelValue: props.modelValue ?? null,
      poppingOptionId: props.poppingOptionId ?? null,
    },
    global: { plugins: [i18n] },
    attachTo: document.body,
  })
  return wrapper
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
})

import { i18n } from "@/i18n"

describe("OptionCards", () => {
  it("renders radio group semantics without a visible radio indicator", () => {
    const cards = mountCards({ modelValue: "sparkling" })

    expect(cards.find('[role="radiogroup"]').exists()).toBe(true)
    const radios = cards.findAll('[role="radio"]')
    expect(radios.map((radio) => radio.text())).toEqual([
      "Still",
      "Sparklingbubbles",
      "Sweet",
      "Fortified",
    ])
    expect(radios[1].attributes("aria-checked")).toBe("true")
    expect(radios[1].attributes("data-checked")).toBe("")
    expect(radios[0].attributes("aria-checked")).toBe("false")
    expect(cards.findAll('[data-slot="radio-indicator"]')).toHaveLength(0)
  })

  it("emits selection and activation once on click, including the selected option", async () => {
    const cards = mountCards({ modelValue: "still" })
    const sparkling = cards
      .findAll('[role="radio"]')
      .find((radio) => radio.text().startsWith("Sparkling"))!

    await sparkling.trigger("click")
    await flushPromises()

    expect(cards.emitted("update:modelValue")).toEqual([["sparkling"]])
    expect(cards.emitted("activate")).toEqual([["sparkling"]])

    await cards.setProps({ modelValue: "sparkling" })
    await sparkling.trigger("click")
    await flushPromises()

    expect(cards.emitted("activate")).toEqual([["sparkling"], ["sparkling"]])
    expect(cards.emitted("update:modelValue")).toEqual([
      ["sparkling"],
      ["sparkling"],
    ])
  })

  it("activates on Enter and Space keydown", async () => {
    const cards = mountCards({ modelValue: "still" })
    const still = cards.get('[role="radio"]')

    await still.trigger("keydown", { key: "Enter" })
    await flushPromises()
    expect(cards.emitted("activate")).toEqual([["still"]])

    const spaceEvent = new KeyboardEvent("keydown", {
      key: " ",
      bubbles: true,
      cancelable: true,
    })
    still.element.dispatchEvent(spaceEvent)
    await flushPromises()
    expect(cards.emitted("activate")).toEqual([["still"], ["still"]])
    expect(spaceEvent.defaultPrevented).toBe(true)
  })

  it("moves selection with arrow keys without activating", async () => {
    const cards = mountCards({ modelValue: "still" })
    const still = cards.get('[role="radio"]')
    ;(still.element as HTMLElement).focus()

    await still.trigger("keydown", { key: "ArrowDown" })
    await flushPromises()

    expect(cards.emitted("update:modelValue")).toEqual([["sparkling"]])
    expect(cards.emitted("activate")).toBeUndefined()

    await cards.setProps({ modelValue: "sparkling" })
    expect(cards.get("[data-checked]").text()).toBe("Sparklingbubbles")
  })

  it("plays the choice pop on the activated selected card", async () => {
    const cards = mountCards({
      modelValue: "sweet",
      poppingOptionId: "sweet",
    })

    const checked = cards.get("[data-checked]")
    expect(checked.classes()).toContain("choice-pop")
    expect(
      cards
        .findAll(".choice-pop")
        .map((card) => card.attributes("data-option")),
    ).toEqual(["sweet"])

    await cards.setProps({ poppingOptionId: null })
    expect(cards.find(".choice-pop").exists()).toBe(false)
  })

  it("renders a leading wine swatch when an option supplies one", () => {
    const cards = mountCards({ modelValue: "ruby" })
    expect(cards.findAll("[data-swatch]")).toHaveLength(0)

    wrapper?.unmount()
    wrapper = mount(OptionCards, {
      props: {
        options: [
          {
            id: "ruby",
            label: "ruby",
            swatch: "var(--color-wine-red-ruby)",
          },
        ],
        modelValue: null,
      },
      global: { plugins: [i18n] },
      attachTo: document.body,
    })

    const swatch = wrapper.get("[data-swatch]")
    expect(swatch.attributes("style")).toContain("var(--color-wine-red-ruby)")
    expect(swatch.attributes("aria-hidden")).toBe("true")
    expect(swatch.classes()).toContain("size-[18px]")
  })
})
