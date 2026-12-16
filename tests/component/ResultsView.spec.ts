import { ToastRegion, toast } from "@ui-sdk/vue/toast"
import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { defineComponent, h, nextTick } from "vue"
import ResultsView from "@/views/ResultsView.vue"
import { i18n } from "@/i18n"
import { router } from "@/router"
import { useTastingStore } from "@/stores/tastingSession"

const mocks = vi.hoisted(() => ({
  copyText: vi.fn(),
  downloadTextFile: vi.fn(),
  isShareSupported: vi.fn(),
  shareText: vi.fn(),
}))

vi.mock("@/platform/clipboard", () => ({ copyText: mocks.copyText }))
vi.mock("@/platform/download", () => ({
  downloadTextFile: mocks.downloadTextFile,
}))
vi.mock("@/platform/share", () => ({
  isShareSupported: mocks.isShareSupported,
  shareText: mocks.shareText,
}))

const FULL_MARKDOWN = [
  "# Still · Red",
  "",
  "## APPEARANCE",
  "The wine is clear with a deep ruby colour.",
  "",
  "## CONCLUSIONS",
  "The wine is of very good quality.",
  "",
].join("\n")

const Harness = defineComponent({
  render() {
    return h("div", [
      h(ToastRegion, {
        "aria-label": "Notifications",
        pendingAnnouncement: "Loading…",
      }),
      h(ResultsView),
    ])
  },
})

let wrapper: ReturnType<typeof mount> | undefined
const store = useTastingStore()

function seedFullSession() {
  store.setStyle("still")
  store.setColour("red")
  store.answerSingle("appearance.clarity", "clear")
  store.answerSingle("appearance.intensity", "deep")
  store.answerSingle("appearance.colour", "ruby")
  store.answerSingle("conclusions.qualityLevel", "very-good")
}

function seedClassificationOnly() {
  store.setStyle("still")
  store.setColour("red")
}

async function mountResults() {
  await router.replace("/results")
  await router.isReady()
  wrapper = mount(Harness, {
    global: { plugins: [i18n, router] },
    attachTo: document.body,
  })
  await flushPromises()
  return wrapper
}

function buttonByText(view: ReturnType<typeof mount>, text: string) {
  const button = view
    .findAll("button")
    .find((candidate) => candidate.text() === text)
  if (!button) throw new Error(`Button not found: ${text}`)
  return button
}

beforeEach(async () => {
  vi.clearAllMocks()
  mocks.copyText.mockResolvedValue(undefined)
  mocks.downloadTextFile.mockResolvedValue(undefined)
  mocks.shareText.mockResolvedValue(undefined)
  mocks.isShareSupported.mockReturnValue(true)
  await router.replace("/")
  store.reset()
})

afterEach(() => {
  toast.dismiss()
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ""
})

describe("Results view", () => {
  it("focuses the heading and renders the note card, disclaimer, theme toggle, and no wizard progress", async () => {
    seedFullSession()
    const view = await mountResults()

    const heading = view.get("h1")
    expect(heading.text()).toBe("Tasting note")
    expect(document.activeElement).toBe(heading.element)
    expect(view.find('[role="progressbar"]').exists()).toBe(false)
    expect(
      view.find('button[aria-label="Switch to dark theme"]').exists(),
    ).toBe(true)

    expect(view.get("article h2").text()).toBe("Still · Red")
    expect(view.findAll("article h3").map((item) => item.text())).toEqual([
      "APPEARANCE",
      "CONCLUSIONS",
    ])
    expect(view.get("article").text()).toContain(
      "The wine is clear with a deep ruby colour.",
    )
    expect(view.get("article").text()).not.toContain("#")
    expect(view.find("textarea").exists()).toBe(false)

    expect(view.text()).not.toContain("Only the classification")
    expect(view.text()).toContain(
      "This app is an independent study tool and is not, in any way, affiliated",
    )
    expect(buttonByText(view, "Copy").exists()).toBe(true)
    expect(buttonByText(view, "Download .md").exists()).toBe(true)
    expect(buttonByText(view, "Share").exists()).toBe(true)
    expect(buttonByText(view, "Edit answers").exists()).toBe(true)
    expect(buttonByText(view, "Start over").exists()).toBe(true)
  })

  it("renders classification-only with the muted prompt and enabled actions", async () => {
    seedClassificationOnly()
    const view = await mountResults()

    expect(view.get("article h2").text()).toBe("Still · Red")
    expect(view.findAll("article h3")).toHaveLength(0)
    expect(view.text()).toContain(
      "Only the classification is set. Edit answers to add more detail.",
    )
    expect(view.get("article").text()).not.toContain("#")
    for (const label of ["Copy", "Download .md", "Share"]) {
      const button = buttonByText(view, label)
      expect(button.attributes("disabled")).toBeUndefined()
    }
  })

  it("omits Share when unsupported and gives Download the full width", async () => {
    mocks.isShareSupported.mockReturnValue(false)
    seedClassificationOnly()
    const view = await mountResults()

    expect(
      view.findAll("button").some((button) => button.text() === "Share"),
    ).toBe(false)
    const download = buttonByText(view, "Download .md")
    expect(download.element.parentElement?.className).toContain("grid-cols-1")
  })

  it("passes the identical serialized string to Copy, Download, and Share with the ID-based filename", async () => {
    seedFullSession()
    const view = await mountResults()

    await buttonByText(view, "Copy").trigger("click")
    await buttonByText(view, "Download .md").trigger("click")
    await buttonByText(view, "Share").trigger("click")
    await flushPromises()

    expect(mocks.copyText).toHaveBeenCalledWith(FULL_MARKDOWN)
    expect(mocks.downloadTextFile).toHaveBeenCalledWith(
      FULL_MARKDOWN,
      "tasting-note-still-red.md",
    )
    expect(mocks.shareText).toHaveBeenCalledWith(FULL_MARKDOWN)
    expect(document.body.textContent).toContain(
      "Tasting note copied to clipboard.",
    )
    expect(document.body.textContent).toContain(
      "Tasting note download started.",
    )
    expect(document.body.textContent).toContain("Tasting note shared.")
  })

  it("shows failure toasts when Copy and Download fail", async () => {
    mocks.copyText.mockRejectedValue(new Error("denied"))
    mocks.downloadTextFile.mockRejectedValue(new Error("failed"))
    seedClassificationOnly()
    const view = await mountResults()

    await buttonByText(view, "Copy").trigger("click")
    await buttonByText(view, "Download .md").trigger("click")
    await flushPromises()

    expect(document.body.textContent).toContain(
      "Couldn't copy the tasting note. Try Download .md instead.",
    )
    expect(document.body.textContent).toContain(
      "Couldn't download the tasting note. Try Copy instead.",
    )
  })

  it("keeps the Copy button pending until the copy settles", async () => {
    let resolveCopy: (() => void) | undefined
    mocks.copyText.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveCopy = resolve
        }),
    )
    seedClassificationOnly()
    const view = await mountResults()

    const copyButton = buttonByText(view, "Copy")
    await copyButton.trigger("click")
    await nextTick()

    expect(copyButton.attributes("aria-busy")).toBe("true")

    resolveCopy?.()
    await flushPromises()
    expect(copyButton.attributes("aria-busy")).toBeUndefined()
    expect(document.body.textContent).toContain(
      "Tasting note copied to clipboard.",
    )
  })

  it("returns to Conclusions with answers intact from Edit answers", async () => {
    seedFullSession()
    const view = await mountResults()

    await buttonByText(view, "Edit answers").trigger("click")
    await flushPromises()

    expect(store.state.step).toBe("conclusions.qualityLevel")
    expect(store.state.session.answers["conclusions.qualityLevel"]).toEqual({
      fieldId: "conclusions.qualityLevel",
      optionId: "very-good",
    })
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("tasting"),
    )
  })

  it("clears the session and restarts at Wine style after confirming Start over", async () => {
    seedFullSession()
    const view = await mountResults()

    await buttonByText(view, "Start over").trigger("click")
    await flushPromises()
    const dialog = view.get('[role="alertdialog"]')
    expect(dialog.text()).toContain("Start over?")
    expect(dialog.text()).toContain(
      "This clears all your answers and returns to the first question.",
    )

    const confirm = dialog
      .findAll("button")
      .find((button) => button.text() === "Start over")!
    await confirm.trigger("click")
    await flushPromises()

    expect(store.state.session.classification).toEqual({
      style: null,
      colour: null,
    })
    expect(store.state.step).toBe("classification.style")
    await vi.waitFor(() =>
      expect(router.currentRoute.value.name).toBe("tasting"),
    )
  })
})
