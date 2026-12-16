import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { i18n } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"
import { colorScheme } from "@/theme"
import TastingView from "@/views/TastingView.vue"

const store = useTastingStore()
let wrapper: ReturnType<typeof mount> | undefined

function mountTasting() {
  wrapper = mount(TastingView, {
    global: { plugins: [i18n, router] },
    attachTo: document.body,
  })
  return wrapper
}

function option(wrapper: ReturnType<typeof mount>, label: string) {
  const found = wrapper
    .findAll('[role="radio"]')
    .find((radio) => radio.text() === label)
  if (!found) throw new Error(`Option not found: ${label}`)
  return found
}

function setReducedMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation(
      (query: string) =>
        ({
          matches: matches && query.includes("reduce"),
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as MediaQueryList,
    ),
  )
}

function seedRedAnswers() {
  store.setStyle("sparkling")
  store.setColour("red")
  store.answerSingle("appearance.colour", "ruby")
  store.setDescriptors("nose.aromaCharacteristics", [
    "blackFruit:blackcurrant",
    "floral:blossom",
  ])
  store.answerSingle("palate.tannin", "high")
  store.setDescriptors("palate.flavourCharacteristics", [
    "blackFruit:blackberry",
  ])
}

describe("Tasting view", () => {
  beforeEach(async () => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    store.reset()
    await router.replace("/tasting")
    await router.isReady()
    localStorage.clear()
    colorScheme.set("system")
    document.documentElement.classList.remove("dark")
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = undefined
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    document.body.innerHTML = ""
  })

  it("renders the Wine style question layout, required meta, hint, options, and progress", async () => {
    const view = mountTasting()
    await flushPromises()

    const heading = view.get("h1")
    expect(heading.text()).toBe("Wine style")
    expect(heading.attributes("tabindex")).toBe("-1")
    expect(document.activeElement).toBe(heading.element)
    expect(view.text()).toContain("Classification · Wine style")
    expect(view.text()).toContain("Required")
    expect(view.text()).toContain(
      "Choose the wine style. This and the next question are required; after that, skip any question you like.",
    )
    expect(view.findAll('[role="radio"]').map((radio) => radio.text())).toEqual(
      ["Still", "Sparkling", "Sweet", "Fortified"],
    )
    expect(view.findAll('[role="radio"][aria-checked="true"]')).toHaveLength(0)
    expect(view.find('[role="radio"][data-checked]').exists()).toBe(false)
    expect(view.find('[role="radiogroup"]').attributes("aria-labelledby")).toBe(
      heading.attributes("id"),
    )
    expect(
      view.find('[role="radiogroup"]').attributes("aria-describedby"),
    ).toBe(view.get('[data-slot="field-description"]').attributes("id"))
    expect(view.findAll('[data-slot="radio-indicator"]')).toHaveLength(0)
    expect(view.get("[data-step-announcement]").text()).toBe(
      "Classification, question 1 of 2",
    )
    expect(view.find('[role="alert"]').exists()).toBe(false)
    expect(view.find('[aria-live="assertive"]').exists()).toBe(false)
    expect(view.find('[role="progressbar"]').attributes("aria-valuetext")).toBe(
      "Classification, question 1 of 2; 1 of 16 complete",
    )
    expect(view.text()).toContain("Classification · 1 of 2")
    expect(view.text()).toContain("1 of 16")
    expect(view.text()).toContain("Tap an option to continue")
    expect(view.find(".wizard-shell").exists()).toBe(true)
    expect(view.find("fieldset").exists()).toBe(true)
    expect(view.get("legend").text()).toBe("Classification")
  })

  it("auto-advances on explicit activation after the choice pop, moves focus, and announces the new step", async () => {
    vi.useFakeTimers()
    const view = mountTasting()
    await flushPromises()

    await option(view, "Still").trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("classification.style")
    expect(option(view, "Still").attributes("aria-checked")).toBe("true")
    expect(option(view, "Still").classes()).toContain("choice-pop")
    expect(store.state.session.classification.style).toBe("still")

    vi.advanceTimersByTime(449)
    await flushPromises()
    expect(store.state.step).toBe("classification.style")

    vi.advanceTimersByTime(1)
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    const heading = view.get("h1")
    expect(heading.text()).toBe("Wine colour")
    expect(document.activeElement).toBe(heading.element)
    expect(view.get("[data-step-announcement]").text()).toBe(
      "Classification, question 2 of 2",
    )
    expect(view.text()).toContain("Classification · Wine colour")
    expect(view.text()).toContain("Required")
    expect(view.findAll('[role="radio"]').map((radio) => radio.text())).toEqual(
      ["White", "Rosé", "Red"],
    )
    expect(view.text()).toContain("Classification · 2 of 2")
    expect(view.text()).toContain("2 of 16")
  })

  it("advances to Appearance → Clarity after Wine colour and restores previous screen scroll on Back", async () => {
    vi.useFakeTimers()
    const view = mountTasting()
    await flushPromises()
    const main = view.get("main").element as HTMLElement

    main.scrollTop = 90
    await option(view, "Still").trigger("click")
    vi.advanceTimersByTime(450)
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(main.scrollTop).toBe(0)
    await option(view, "Red").trigger("click")
    vi.advanceTimersByTime(450)
    await flushPromises()

    expect(store.state.step).toBe("appearance.clarity")
    expect(view.get("h1").text()).toBe("Clarity")
    expect(view.text()).toContain("Appearance · Clarity")
    expect(view.text()).toContain("Optional")
    expect(view.text()).toContain("3 of 17")
    expect(document.activeElement).toBe(view.get("h1").element)

    await view.get('button[aria-label="Back"]').trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
    expect(main.scrollTop).toBe(0)
    expect(option(view, "Red").attributes("aria-checked")).toBe("true")

    await view.get('button[aria-label="Back"]').trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.style")
    expect(main.scrollTop).toBe(90)
    expect(option(view, "Still").attributes("aria-checked")).toBe("true")
  })

  it("swaps instantly under reduced motion without the choice pop", async () => {
    setReducedMotion(true)
    const view = mountTasting()
    await flushPromises()

    await option(view, "Sparkling").trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(view.get("h1").text()).toBe("Wine colour")
    expect(
      view.findAll('[role="radio"]').map((radio) => radio.text()),
    ).not.toContain("Sparkling")
    expect(view.find(".choice-pop").exists()).toBe(false)
    expect(document.activeElement).toBe(view.get("h1").element)
    expect(view.get("[data-step-announcement]").text()).toBe(
      "Classification, question 2 of 2",
    )
  })

  it("changes selection with arrow keys without advancing and advances on Enter and Space", async () => {
    vi.useFakeTimers()
    const view = mountTasting()
    await flushPromises()

    const still = option(view, "Still")
    ;(still.element as HTMLElement).focus()
    await still.trigger("keydown", { key: "ArrowDown" })
    await flushPromises()
    vi.advanceTimersByTime(600)
    await flushPromises()

    expect(store.state.step).toBe("classification.style")
    expect(store.state.session.classification.style).toBe("sparkling")
    expect(option(view, "Sparkling").attributes("aria-checked")).toBe("true")
    expect(view.find(".choice-pop").exists()).toBe(false)

    await option(view, "Sparkling").trigger("keydown", { key: "Enter" })
    await flushPromises()
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")

    await view.get('button[aria-label="Back"]').trigger("click")
    await flushPromises()
    await option(view, "Sparkling").trigger("keydown", { key: " " })
    await flushPromises()
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
  })

  it("re-activates the selected option to advance again", async () => {
    vi.useFakeTimers()
    const view = mountTasting()
    await flushPromises()

    await option(view, "Sweet").trigger("click")
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")

    await view.get('button[aria-label="Back"]').trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.style")
    expect(option(view, "Sweet").attributes("aria-checked")).toBe("true")

    await option(view, "Sweet").trigger("click")
    await flushPromises()
    expect(option(view, "Sweet").classes()).toContain("choice-pop")
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
  })

  it("pauses on the Wine colour prune notice, offers Next, and resumes normal auto-advance afterwards", async () => {
    vi.useFakeTimers()
    seedRedAnswers()
    store.state.step = "classification.colour"
    const view = mountTasting()
    await flushPromises()

    await option(view, "White").trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(option(view, "White").classes()).toContain("choice-pop")
    expect(view.get("main output").text()).toBe(
      "Cleared answers not available for White: Appearance colour, 1 aroma pick, Palate tannin and 1 flavour pick.",
    )
    expect(view.text()).toContain("Next")
    expect(view.text()).not.toContain("Tap an option to continue")

    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
    expect(view.find(".choice-pop").exists()).toBe(false)
    expect(view.get("main output").text()).toContain("Cleared answers")
    expect(view.text()).toContain("Next")

    await option(view, "Red").trigger("click")
    await flushPromises()
    expect(store.state.pruneNotice).toBeNull()
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("appearance.clarity")
  })

  it("cancels the pending pop advance when selection changes during the pop", async () => {
    vi.useFakeTimers()
    seedRedAnswers()
    store.state.step = "classification.colour"
    const view = mountTasting()
    await flushPromises()

    await option(view, "Red").trigger("click")
    await flushPromises()
    expect(view.find(".choice-pop").exists()).toBe(true)

    const red = option(view, "Red")
    ;(red.element as HTMLElement).focus()
    await red.trigger("keydown", { key: "ArrowUp" })
    await flushPromises()

    expect(store.state.session.classification.colour).toBe("rose")
    expect(store.state.pruneNotice).not.toBeNull()

    vi.advanceTimersByTime(450)
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(view.get("main output").text()).toContain("Cleared answers")
    expect(view.text()).toContain("Next")
  })

  it("keeps the prune notice after the pop and continues with Next", async () => {
    vi.useFakeTimers()
    seedRedAnswers()
    store.state.step = "classification.colour"
    const view = mountTasting()
    await flushPromises()

    await option(view, "White").trigger("click")
    vi.advanceTimersByTime(450)
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")

    const next = view
      .findAll("button")
      .find((button) => button.text() === "Next")!
    await next.trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("appearance.clarity")
    expect(store.state.pruneNotice).toBeNull()
    expect(view.text()).not.toContain("Cleared answers")
    expect(document.activeElement).toBe(view.get("h1").element)
  })

  it("does not clear answers or show a notice when Wine style changes", async () => {
    vi.useFakeTimers()
    seedRedAnswers()
    store.answerSingle("nose.condition", "clean")
    store.state.step = "classification.style"
    const view = mountTasting()
    await flushPromises()

    await option(view, "Fortified").trigger("click")
    vi.advanceTimersByTime(450)
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(store.state.session.classification.style).toBe("fortified")
    expect(store.state.session.answers["nose.condition"]).toEqual({
      fieldId: "nose.condition",
      optionId: "clean",
    })
    expect(view.text()).not.toContain("Cleared answers")
    expect(view.get("[data-step-announcement]").text()).toBe(
      "Classification, question 2 of 2",
    )
  })

  it("keeps the session on cancel and Escape and restarts from the Start over confirmation", async () => {
    seedRedAnswers()
    store.state.step = "classification.colour"
    const view = mountTasting()
    await flushPromises()

    const trigger = view
      .findAll("button")
      .find((button) => button.text() === "Start over")!
    await trigger.trigger("click")
    await flushPromises()

    let dialog = view.get('[role="alertdialog"]')
    expect(dialog.text()).toContain("Start over?")
    expect(dialog.text()).toContain(
      "This clears all your answers and returns to the first question.",
    )
    const cancel = dialog
      .findAll("button")
      .find((button) => button.text() === "Cancel")!
    await cancel.trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(store.state.session.classification.colour).toBe("red")
    expect(view.find('[role="alertdialog"]').exists()).toBe(false)

    await trigger.trigger("click")
    await flushPromises()
    dialog = view.get('[role="alertdialog"]')
    await dialog.trigger("keydown", { key: "Escape" })
    await flushPromises()

    expect(store.state.step).toBe("classification.colour")
    expect(store.state.session.classification.colour).toBe("red")

    await trigger.trigger("click")
    await flushPromises()
    dialog = view.get('[role="alertdialog"]')
    const confirm = dialog
      .findAll("button")
      .find((button) => button.text() === "Start over")!
    await confirm.trigger("click")
    await flushPromises()

    expect(store.state.session).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
    expect(store.state.step).toBe("classification.style")
    expect(view.get("h1").text()).toBe("Wine style")
    expect(view.findAll('[role="radio"][aria-checked="true"]')).toHaveLength(0)
    expect(view.find('[role="alertdialog"]').exists()).toBe(false)
    expect(router.currentRoute.value.name).toBe("tasting")
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(view.get("h1").element),
    )
  })

  it("returns Home with an empty session from Wine style Back", async () => {
    store.setStyle("still")
    const view = mountTasting()

    await view.get('button[aria-label="Back"]').trigger("click")
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe("home"))

    expect(store.state.session).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
  })
})
