import { flushPromises, mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { defineComponent, ref } from "vue"
import { useWizardNavigation } from "@/composables/useWizardNavigation"
import { i18n } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"

const Harness = defineComponent({
  setup() {
    const scroller = ref<HTMLElement | null>(null)
    const navigation = useWizardNavigation(scroller)
    return { scroller, ...navigation }
  },
  template: `
    <div>
      <div ref="scroller" data-scroller>content</div>
      <button data-next @click="next()">next</button>
      <button data-back @click="back()">back</button>
      <button data-restart @click="restart()">restart</button>
    </div>
  `,
})

function mountHarness() {
  return mount(Harness, {
    global: { plugins: [i18n, router] },
    attachTo: document.body,
  })
}

describe("useWizardNavigation", () => {
  const store = useTastingStore()

  beforeEach(async () => {
    store.reset()
    await router.replace("/tasting")
    await router.isReady()
  })

  it("advances steps, resets forward scroll to the top, and restores scroll on Back", async () => {
    const wrapper = mountHarness()
    const scroller = wrapper.get("[data-scroller]").element as HTMLElement

    scroller.scrollTop = 120
    await wrapper.get("[data-next]").trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
    expect(store.state.direction).toBe("forward")
    expect(scroller.scrollTop).toBe(0)

    scroller.scrollTop = 80
    await wrapper.get("[data-next]").trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("appearance.clarity")
    expect(scroller.scrollTop).toBe(0)

    await wrapper.get("[data-back]").trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.colour")
    expect(store.state.direction).toBe("back")
    expect(scroller.scrollTop).toBe(80)

    await wrapper.get("[data-back]").trigger("click")
    await flushPromises()
    expect(store.state.step).toBe("classification.style")
    expect(scroller.scrollTop).toBe(120)

    wrapper.unmount()
  })

  it("returns Home with an empty session from Wine style Back", async () => {
    store.setStyle("still")
    const wrapper = mountHarness()

    await wrapper.get("[data-back]").trigger("click")
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe("home"))
    expect(store.state.session).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
    expect(store.state.step).toBe("classification.style")

    wrapper.unmount()
  })

  it("replaces to Results after Conclusions", async () => {
    store.setStyle("still")
    store.setColour("red")
    store.state.step = "conclusions.qualityLevel"
    const wrapper = mountHarness()

    await wrapper.get("[data-next]").trigger("click")
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("results"),
    )
    expect(store.state.direction).toBe("forward")

    wrapper.unmount()
  })

  it("restarts at Wine style with cleared session and top scroll", async () => {
    store.setStyle("still")
    store.setColour("red")
    store.answerSingle("appearance.clarity", "clear")
    store.state.step = "appearance.colour"
    const wrapper = mountHarness()
    const scroller = wrapper.get("[data-scroller]").element as HTMLElement
    scroller.scrollTop = 200

    await wrapper.get("[data-restart]").trigger("click")
    await flushPromises()

    expect(router.currentRoute.value.name).toBe("tasting")
    expect(store.state.step).toBe("classification.style")
    expect(store.state.session).toEqual({
      classification: { style: null, colour: null },
      answers: {},
      sameAsNoseUsed: false,
    })
    expect(scroller.scrollTop).toBe(0)

    wrapper.unmount()
  })
})
