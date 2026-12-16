import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import DescriptorPicker from "@/components/DescriptorPicker.vue"
import { lexicon } from "@/data/lexicon"
import type { DescriptorFieldId } from "@/domain/types"
import { getVisibleClusters } from "@/domain/visibility"
import { i18n, translate } from "@/i18n"
import { useTastingStore } from "@/stores/tastingSession"

const store = useTastingStore()
let wrapper: ReturnType<typeof mount> | undefined

function mountPicker(
  fieldId: DescriptorFieldId = "nose.aromaCharacteristics",
  reviewOpen = false,
) {
  wrapper = mount(DescriptorPicker, {
    props: { fieldId, reviewOpen },
    global: { plugins: [i18n] },
    attachTo: document.body,
  })
  return wrapper
}

function wedge(view: ReturnType<typeof mount>, clusterId: string) {
  const found = view.find(`[data-cluster-id="${clusterId}"]`)
  if (!found.exists()) throw new Error(`Wedge not found: ${clusterId}`)
  return found
}

function dialog(view: ReturnType<typeof mount>) {
  return view.find('[role="dialog"]')
}

async function openCluster(view: ReturnType<typeof mount>, clusterId: string) {
  await wedge(view, clusterId).trigger("click")
  await flushPromises()
  return dialog(view)
}

beforeEach(() => {
  store.reset()
  store.setStyle("still")
  store.setColour("white")
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ""
})

describe("DescriptorPicker wheel", () => {
  it("renders the colour-visible clusters in lexicon order grouped by category with hub count", () => {
    const view = mountPicker()
    const ids = getVisibleClusters(lexicon, "white").map(
      (cluster) => cluster.id,
    )
    const rendered = view
      .findAll("[data-cluster-id]")
      .map((node) => node.attributes("data-cluster-id"))

    expect(rendered).toEqual(ids)
    expect(rendered).toContain("tertOxidised")
    expect(rendered).not.toContain("blackFruit")
    expect(rendered).not.toContain("redFruit")
    expect(view.text()).toContain("Primary")
    expect(view.text()).toContain("Secondary")
    expect(view.text()).toContain("Tertiary")
    expect(view.text()).toContain("Nose")
    expect(view.text()).toContain("0 picked")
  })

  it("updates the hub count and picked wedge styling", async () => {
    store.setDescriptors("nose.aromaCharacteristics", [
      "floral:blossom",
      "floral:rose",
    ])
    const view = mountPicker()

    expect(view.text()).toContain("2 picked")
    expect(wedge(view, "floral").classes()).toContain("has-picks")
    expect(wedge(view, "citrusFruit").classes()).not.toContain("has-picks")
  })

  it("shows style suggestion tags only for Sparkling and Fortified", async () => {
    store.setStyle("sparkling")
    const sparkling = mountPicker()
    expect(sparkling.find("[data-suggestion-tags]").text()).toBe(
      `${translate("domain.lexicon.clusters.yeast.label")} · ${translate("wizard.picker.clusterSuggestion", { style: translate("domain.styles.sparkling") })}`,
    )
    expect(sparkling.text()).not.toContain(
      translate("wizard.picker.clusterSuggestion", {
        style: translate("domain.styles.fortified"),
      }),
    )
    wrapper?.unmount()
    wrapper = undefined

    store.setStyle("fortified")
    const fortified = mountPicker()
    expect(
      fortified.findAll("[data-suggestion-tags] li").map((item) => item.text()),
    ).toEqual([
      `${translate("domain.lexicon.clusters.yeast.label")} · ${translate("wizard.picker.clusterSuggestion", { style: translate("domain.styles.fortified") })}`,
      `${translate("domain.lexicon.clusters.tertOxidised.label")} · ${translate("wizard.picker.clusterSuggestion", { style: translate("domain.styles.fortified") })}`,
    ])
  })
})

describe("DescriptorPicker cluster sheet", () => {
  it("opens descriptor toggle cards, applies picks immediately, and returns focus to the wedge", async () => {
    store.setStyle("sparkling")
    const view = mountPicker()
    const trigger = wedge(view, "yeast")
    const sheet = await openCluster(view, "yeast")

    expect(sheet.exists()).toBe(true)
    expect(sheet.text()).toContain(
      `${translate("domain.lexicon.categories.secondary.label")} · ${translate("wizard.picker.clusterSuggestion", { style: translate("domain.styles.sparkling") })}`,
    )
    expect(sheet.get("h2").text()).toBe(
      translate("domain.lexicon.clusters.yeast.label"),
    )
    expect(sheet.text()).not.toContain("Segmented")

    const blossom = sheet
      .findAll("button")
      .find(
        (button) =>
          button.text() ===
          translate("domain.lexicon.descriptors.yeast.bread.label"),
      )!
    expect(blossom.attributes("aria-pressed")).toBe("false")
    await blossom.trigger("click")
    await flushPromises()

    expect(store.state.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["yeast:bread"],
    })
    expect(
      sheet
        .findAll("button")
        .find(
          (button) =>
            button.text() ===
            translate("domain.lexicon.descriptors.yeast.bread.label"),
        )!
        .attributes("aria-pressed"),
    ).toBe("true")

    await sheet
      .findAll("button")
      .find(
        (button) =>
          button.attributes("aria-label") === translate("common.actions.close"),
      )!
      .trigger("click")
    await flushPromises()

    expect(view.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  })
})

describe("DescriptorPicker Review picks sheet", () => {
  it("groups picks in lexicon order, distinguishes repeated labels by cluster, and removes picks live", async () => {
    store.setDescriptors("nose.aromaCharacteristics", [
      "malolactic:cheese",
      "yeast:bread",
      "yeast:cheese",
    ])
    const view = mountPicker("nose.aromaCharacteristics", true)
    await flushPromises()
    const sheet = dialog(view)

    expect(sheet.text()).toContain(
      translate("wizard.picker.selectionEyebrow", { count: 3 }),
    )
    expect(sheet.get("h2").text()).toBe(translate("wizard.picker.reviewPicks"))
    const groupTitles = sheet.findAll("h3").map((heading) => heading.text())
    expect(groupTitles).toEqual([
      translate("domain.lexicon.clusters.yeast.label"),
      translate("domain.lexicon.clusters.malolactic.label"),
    ])

    const yeastCheese = sheet.findAll("button").find(
      (button) =>
        button.attributes("aria-label") ===
        translate("wizard.picker.removeWithCluster", {
          descriptor: translate(
            "domain.lexicon.descriptors.yeast.cheese.label",
          ),
          cluster: translate("domain.lexicon.clusters.yeast.label"),
        }),
    )!
    expect(yeastCheese.exists()).toBe(true)
    expect(
      sheet
        .findAll("button")
        .find(
          (button) =>
            button.attributes("aria-label") ===
            translate("wizard.picker.removeWithCluster", {
              descriptor: translate(
                "domain.lexicon.descriptors.malolactic.cheese.label",
              ),
              cluster: translate("domain.lexicon.clusters.malolactic.label"),
            }),
        )!
        .exists(),
    ).toBe(true)
    const bread = sheet.findAll("button").find(
      (button) =>
        button.attributes("aria-label") ===
        translate("wizard.picker.remove", {
          descriptor: translate("domain.lexicon.descriptors.yeast.bread.label"),
        }),
    )!
    await bread.trigger("click")
    await flushPromises()
    expect(store.state.session.answers["nose.aromaCharacteristics"]).toEqual({
      fieldId: "nose.aromaCharacteristics",
      descriptorIds: ["malolactic:cheese", "yeast:cheese"],
    })
    expect(dialog(view).exists()).toBe(true)

    await dialog(view)
      .findAll("button")
      .find((button) => button.text() === translate("wizard.picker.clearAll"))!
      .trigger("click")
    await flushPromises()

    expect(
      store.state.session.answers["nose.aromaCharacteristics"],
    ).toBeUndefined()
    expect(view.find('[role="dialog"]').exists()).toBe(true)
    expect(view.find('[role="dialog"]').text()).toContain(
      translate("wizard.picker.reviewEmpty"),
    )
    expect(view.find('[role="status"]').text()).toBe(
      translate("wizard.picker.reviewEmpty"),
    )
    expect(
      view
        .findAll('[role="dialog"] button')
        .some(
          (button) => button.text() === translate("wizard.picker.clearAll"),
        ),
    ).toBe(false)
  })
})

describe("DescriptorPicker Same as nose", () => {
  it("is hidden on Nose and on Palate without nose picks or after use", async () => {
    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    const nose = mountPicker("nose.aromaCharacteristics")
    expect(
      nose
        .findAll("button")
        .some(
          (button) => button.text() === translate("wizard.sameAsNose.label"),
        ),
    ).toBe(false)
    nose.unmount()
    wrapper = undefined

    store.setDescriptors("nose.aromaCharacteristics", [])
    const palateEmptyNose = mountPicker("palate.flavourCharacteristics")
    expect(palateEmptyNose.text()).not.toContain(
      translate("wizard.sameAsNose.label"),
    )
    palateEmptyNose.unmount()
    wrapper = undefined

    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    store.applySameAsNose()
    const palateUsed = mountPicker("palate.flavourCharacteristics")
    expect(palateUsed.text()).not.toContain(
      translate("wizard.sameAsNose.label"),
    )
  })

  it("merges nose picks into flavour picks as a duplicate-free union and announces the count", async () => {
    store.setDescriptors("nose.aromaCharacteristics", [
      "floral:blossom",
      "floral:rose",
    ])
    store.setDescriptors("palate.flavourCharacteristics", ["floral:blossom"])
    const view = mountPicker("palate.flavourCharacteristics")

    const button = view
      .findAll("button")
      .find(
        (candidate) =>
          candidate.text() === translate("wizard.sameAsNose.label"),
      )!
    expect(button.exists()).toBe(true)
    await button.trigger("click")
    await flushPromises()

    expect(
      store.state.session.answers["palate.flavourCharacteristics"],
    ).toEqual({
      fieldId: "palate.flavourCharacteristics",
      descriptorIds: ["floral:blossom", "floral:rose"],
    })
    expect(store.state.session.sameAsNoseUsed).toBe(true)
    expect(view.find("[data-same-as-nose-announcement]").text()).toBe(
      "Copied 2 nose picks.",
    )
    expect(view.text()).not.toContain(translate("wizard.sameAsNose.label"))
    expect(document.activeElement).toBe(view.find("[data-cluster-id]").element)
  })

  it("uses the singular announcement for one copied pick", async () => {
    store.setDescriptors("nose.aromaCharacteristics", ["floral:blossom"])
    const view = mountPicker("palate.flavourCharacteristics")

    await view
      .findAll("button")
      .find(
        (candidate) =>
          candidate.text() === translate("wizard.sameAsNose.label"),
      )!
      .trigger("click")
    await flushPromises()

    expect(view.find("[data-same-as-nose-announcement]").text()).toBe(
      "Copied 1 nose pick.",
    )
  })
})
