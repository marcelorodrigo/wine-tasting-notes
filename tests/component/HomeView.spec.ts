import { flushPromises, mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { i18n, translate } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"
import HomeView from "@/views/HomeView.vue"

function mountHome() {
  return mount(HomeView, {
    global: { plugins: [i18n, router] },
  })
}

describe("Home view", () => {
  beforeEach(async () => {
    useTastingStore().reset()
    await router.replace("/")
  })

  it("renders the locked copy through i18n", async () => {
    const wrapper = mountHome()
    await flushPromises()

    expect(wrapper.get("h1").text()).toBe("Taste the wine. Write the note.")
    expect(wrapper.text()).toContain(translate("home.hero.lead"))
    expect(wrapper.text()).toContain(translate("home.steps.eyebrow"))
    expect(wrapper.text()).toContain(translate("home.steps.title"))
    expect(wrapper.text()).toContain(translate("home.features.title"))
    expect(wrapper.text()).toContain(translate("home.example.label"))
    expect(wrapper.text()).toContain(
      `${translate("domain.styles.still")} · ${translate("domain.colours.red")}`,
    )
    for (const section of ["appearance", "nose", "palate", "conclusions"]) {
      expect(wrapper.text()).toContain(translate(`domain.sections.${section}`))
      expect(wrapper.text()).toContain(
        translate(`home.steps.${section}.description`),
      )
      expect(wrapper.text()).toContain(translate(`home.example.${section}`))
      expect(wrapper.text()).toContain(translate(`note.sections.${section}`))
    }
    expect(wrapper.text()).toContain(translate("legal.disclaimer"))
    expect(
      wrapper
        .findAll("button")
        .some(
          (button) => button.text() === translate("home.hero.secondaryCta"),
        ),
    ).toBe(true)
    expect(wrapper.find("#how-it-works").exists()).toBe(true)

    wrapper.unmount()
  })

  it("renders the theme toggle in the top bar", async () => {
    const wrapper = mountHome()
    await flushPromises()

    expect(
      wrapper.find('button[aria-label="Switch to dark theme"]').exists(),
    ).toBe(true)

    wrapper.unmount()
  })

  it("resets the session and replaces to Tasting", async () => {
    const store = useTastingStore()
    store.setStyle("still")
    store.setColour("red")
    const historyLength = window.history.length

    const wrapper = mountHome()

    const start = wrapper
      .findAll("button")
      .find((button) => button.text() === translate("home.hero.primaryCta"))
    expect(start).toBeDefined()
    await start!.trigger("click")
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("tasting"),
    )

    expect(store.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
    expect(window.history).toHaveLength(historyLength)

    wrapper.unmount()
  })
})
