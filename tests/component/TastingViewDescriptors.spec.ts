import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { i18n, translate } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"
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

beforeEach(async () => {
  store.reset()
  await router.replace("/tasting")
  await router.isReady()
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ""
})

describe("TastingView descriptor fields", () => {
  it("renders the shared layout, wheel, Next-only dock, and selected summary above the dock", async () => {
    store.setStyle("sparkling")
    store.setColour("red")
    store.state.step = "nose.aromaCharacteristics"
    const view = mountTasting()
    await flushPromises()

    expect(view.get("h1").text()).toBe(
      translate("domain.fields.nose.aromaCharacteristics.label"),
    )
    expect(view.text()).toContain(
      translate("wizard.meta.eyebrow", {
        section: translate("domain.sections.nose"),
        field: translate("domain.fields.nose.aromaCharacteristics.label"),
      }),
    )
    expect(view.text()).toContain(translate("wizard.meta.optional"))
    expect(view.find("[data-wheel]").exists()).toBe(true)
    expect(view.findAll("button").map((button) => button.text())).toContain(
      translate("common.actions.next"),
    )
    expect(view.findAll("button").map((button) => button.text())).not.toContain(
      translate("common.actions.skip"),
    )
    expect(view.findAll("button").map((button) => button.text())).not.toContain(
      translate("common.actions.clearAnswer"),
    )
    expect(view.text()).not.toContain(
      translate("wizard.picker.selectedSummary", { count: 1 }),
    )

    store.toggleDescriptor("nose.aromaCharacteristics", "floral:blossom")
    await flushPromises()

    expect(view.text()).toContain(
      translate("wizard.picker.selectedSummary", { count: 1 }),
    )
    expect(view.text()).toContain("1 picked")

    await view
      .findAll("button")
      .find(
        (button) =>
          button.text() ===
          translate("wizard.picker.selectedSummary", { count: 1 }),
      )!
      .trigger("click")
    await flushPromises()

    const dialog = view.find('[role="dialog"]')
    expect(dialog.exists()).toBe(true)
    expect(dialog.text()).toContain(translate("wizard.picker.reviewPicks"))
    expect(dialog.text()).toContain(
      translate("domain.lexicon.descriptors.floral.blossom.label"),
    )

    const summary = view
      .findAll("button")
      .find(
        (button) =>
          button.text() ===
          translate("wizard.picker.selectedSummary", { count: 1 }),
      )!
    await dialog
      .findAll("button")
      .find(
        (button) =>
          button.attributes("aria-label") === translate("common.actions.close"),
      )!
      .trigger("click")
    await flushPromises()
    expect(view.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(summary.element)
  })

  it("advances with Next and preserves picks on Back", async () => {
    store.setStyle("still")
    store.setColour("red")
    store.state.step = "nose.aromaCharacteristics"
    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    const view = mountTasting()
    await flushPromises()

    await view
      .findAll("button")
      .find((button) => button.text() === translate("common.actions.next"))!
      .trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("palate.sweetness")
    expect(view.get("h1").text()).toBe(
      translate("domain.fields.palate.sweetness.label"),
    )

    await view
      .find('button[aria-label="' + translate("common.actions.back") + '"]')
      .trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("nose.aromaCharacteristics")
    expect(store.state.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["floral:blossom"],
    })
    expect(view.text()).toContain("1 picked")
    expect(view.text()).toContain(
      translate("wizard.picker.selectedSummary", { count: 1 }),
    )
  })

  it("shows Same as nose only on Palate flavour characteristics", async () => {
    store.setStyle("still")
    store.setColour("red")
    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    store.state.step = "palate.flavourCharacteristics"
    const view = mountTasting()
    await flushPromises()

    expect(view.text()).toContain(translate("wizard.sameAsNose.label"))
    const sameAsNose = view
      .findAll("button")
      .find((button) => button.text() === translate("wizard.sameAsNose.label"))!
    await sameAsNose.trigger("click")
    await flushPromises()

    expect(view.text()).not.toContain(translate("wizard.sameAsNose.label"))
    expect(view.text()).toContain("1 picked")
    expect(view.find("[data-same-as-nose-announcement]").text()).toBe(
      "Copied 1 nose pick.",
    )
  })
})
