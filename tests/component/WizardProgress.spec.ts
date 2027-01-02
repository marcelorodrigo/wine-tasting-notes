import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import WizardProgress from "@/components/WizardProgress.vue"
import { getProgressModel } from "@/domain/progress"
import type { WineColourId } from "@/domain/types"
import { i18n } from "@/i18n"

function mountProgress(
  colour: WineColourId | null,
  step: Parameters<typeof getProgressModel>[1],
) {
  const model = getProgressModel({ style: "still", colour }, step)
  return mount(WizardProgress, {
    props: { model },
    global: { plugins: [i18n] },
  })
}

describe("WizardProgress", () => {
  it("renders an accessible progressbar with localized label and value label", () => {
    const wrapper = mountProgress("white", "classification.style")

    const progress = wrapper.get('[role="progressbar"]')
    expect(progress.attributes("aria-valuenow")).toBe("1")
    expect(progress.attributes("aria-valuemax")).toBe("16")
    expect(progress.attributes("aria-valuetext")).toBe(
      "Classification, question 1 of 2; 1 of 16 complete",
    )
    expect(wrapper.text()).toContain("Tasting progress")
    expect(wrapper.find("button").exists()).toBe(false)
    expect(
      wrapper.findAll(
        '[role="progressbar"] [role="button"], [role="progressbar"] a',
      ),
    ).toHaveLength(0)

    wrapper.unmount()
  })

  it("renders five proportional segments with a partial current fill", () => {
    const wrapper = mountProgress("white", "classification.style")

    const rail = wrapper.get(".progress-rail")
    expect(rail.attributes("aria-hidden")).toBe("true")
    const segments = rail.findAll("[data-section]")
    expect(segments).toHaveLength(5)
    expect(
      segments.map((segment) => segment.attributes("data-section")),
    ).toEqual(["classification", "appearance", "nose", "palate", "conclusions"])
    expect(
      segments.map(
        (segment) => (segment.element as HTMLElement).style.flexGrow,
      ),
    ).toEqual(["2", "3", "3", "7", "1"])
    expect(
      segments.map((segment) => segment.attributes("data-status")),
    ).toEqual(["current", "upcoming", "upcoming", "upcoming", "upcoming"])
    const fills = rail.findAll(".progress-fill")
    expect(fills).toHaveLength(5)
    expect((fills[0].element as HTMLElement).style.width).toBe("50%")
    expect(
      fills.slice(1).map((fill) => (fill.element as HTMLElement).style.width),
    ).toEqual(["0%", "0%", "0%", "0%"])

    wrapper.unmount()
  })

  it("updates captions and total live for Red", () => {
    const wrapper = mountProgress("red", "palate.acidity")

    expect(wrapper.text()).toContain("Palate · 2 of 8")
    expect(wrapper.text()).toContain("10 of 17")
    const progress = wrapper.get('[role="progressbar"]')
    expect(progress.attributes("aria-valuetext")).toBe(
      "Palate, question 2 of 8; 10 of 17 complete",
    )
    const rail = wrapper.get(".progress-rail")
    const segments = rail.findAll("[data-section]")
    expect(
      segments.map((segment) => segment.attributes("data-status")),
    ).toEqual(["completed", "completed", "completed", "current", "upcoming"])
    expect(
      (rail.findAll(".progress-fill")[3].element as HTMLElement).style.width,
    ).toBe("25%")

    wrapper.unmount()
  })

  it("renders the five named section labels with completed, current, and upcoming states", () => {
    const wrapper = mountProgress("white", "appearance.clarity")

    const labels = wrapper.get(".progress-section-labels")
    expect(labels.attributes("aria-hidden")).toBe("true")
    const items = labels.findAll("[data-section]")
    expect(items.map((item) => item.text())).toEqual([
      "Classification",
      "Appearance",
      "Nose",
      "Palate",
      "Conclusions",
    ])
    expect(items.map((item) => item.attributes("data-status"))).toEqual([
      "completed",
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ])

    wrapper.unmount()
  })

  it("renders five equal-width section tabs above their own progress underline", () => {
    const wrapper = mountProgress("red", "palate.acidity")

    const tabs = wrapper
      .get(".progress-section-labels")
      .findAll("[data-section]")
    expect(tabs).toHaveLength(5)
    for (const tab of tabs) expect(tab.classes()).toContain("flex-1")

    const fills = tabs.map((tab) => {
      return (tab.get(".progress-fill").element as HTMLElement).style.width
    })
    expect(fills).toEqual(["100%", "100%", "100%", "25%", "0%"])
    expect(tabs[0].get(".progress-fill").classes()).not.toContain("opacity-50")
    expect(tabs[3].get(".progress-fill").classes()).not.toContain("opacity-50")

    const labels = tabs.map((tab) => tab.get("span"))
    expect(labels[3].text()).toBe("Palate")
    expect(labels[3].classes()).toContain("font-bold")
    expect(labels[3].classes()).toContain("text-foreground")
    expect(labels[3].classes()).not.toContain("text-muted-foreground")
    expect(labels[0].classes()).not.toContain("font-bold")
    expect(labels[0].classes()).toContain("text-muted-foreground")
    expect(labels[2].classes()).toContain("text-muted-foreground")
    expect(labels[4].classes()).toContain("text-muted-foreground")

    const railCompletedFill = wrapper
      .get(".progress-rail")
      .get(".progress-fill")
    expect(railCompletedFill.classes()).not.toContain("opacity-50")

    wrapper.unmount()
  })
})
