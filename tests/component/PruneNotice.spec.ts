import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import PruneNotice from "@/components/PruneNotice.vue"
import { i18n } from "@/i18n"
import type { PruneSummary } from "@/domain/types"

function summary(overrides: Partial<PruneSummary>): PruneSummary {
  return {
    clearedColour: false,
    clearedTannin: false,
    removedAromaPicks: 0,
    removedFlavourPicks: 0,
    ...overrides,
  }
}

function mountNotice(
  overrides: Partial<PruneSummary>,
  colour: "white" | "rose" | "red" = "white",
) {
  return mount(PruneNotice, {
    props: { summary: summary(overrides), colour },
    global: { plugins: [i18n] },
  })
}

describe("PruneNotice", () => {
  it("renders an inline polite status region", () => {
    const wrapper = mountNotice({ clearedColour: true })

    expect(wrapper.get('[role="status"]').text()).toBe(
      "Cleared answers not available for White: Appearance colour.",
    )

    wrapper.unmount()
  })

  it("renders each cleared item alone with singular and plural counts", () => {
    const cases: Array<
      [Partial<PruneSummary>, string, "white" | "rose" | "red"]
    > = [
      [
        { clearedColour: true },
        "Cleared answers not available for White: Appearance colour.",
        "white",
      ],
      [
        { removedAromaPicks: 1 },
        "Cleared answers not available for White: 1 aroma pick.",
        "white",
      ],
      [
        { removedAromaPicks: 2 },
        "Cleared answers not available for White: 2 aroma picks.",
        "white",
      ],
      [
        { clearedTannin: true },
        "Cleared answers not available for Rosé: Palate tannin.",
        "rose",
      ],
      [
        { removedFlavourPicks: 1 },
        "Cleared answers not available for Red: 1 flavour pick.",
        "red",
      ],
      [
        { removedFlavourPicks: 3 },
        "Cleared answers not available for White: 3 flavour picks.",
        "white",
      ],
    ]

    for (const [overrides, expected, colour] of cases) {
      const wrapper = mountNotice(overrides, colour)
      expect(wrapper.get('[role="status"]').text()).toBe(expected)
      wrapper.unmount()
    }
  })

  it("joins mixed cleared items in wizard order using locked list copy", () => {
    const first = mountNotice({
      clearedColour: true,
      removedAromaPicks: 2,
      removedFlavourPicks: 1,
    })
    expect(first.get('[role="status"]').text()).toBe(
      "Cleared answers not available for White: Appearance colour, 2 aroma picks and 1 flavour pick.",
    )
    first.unmount()

    const second = mountNotice({
      removedAromaPicks: 1,
      clearedTannin: true,
      removedFlavourPicks: 1,
    })
    expect(second.get('[role="status"]').text()).toBe(
      "Cleared answers not available for White: 1 aroma pick, Palate tannin and 1 flavour pick.",
    )
    second.unmount()

    const all = mountNotice({
      clearedColour: true,
      removedAromaPicks: 2,
      clearedTannin: true,
      removedFlavourPicks: 4,
    })
    expect(all.get('[role="status"]').text()).toBe(
      "Cleared answers not available for White: Appearance colour, 2 aroma picks, Palate tannin and 4 flavour picks.",
    )
    all.unmount()
  })
})
