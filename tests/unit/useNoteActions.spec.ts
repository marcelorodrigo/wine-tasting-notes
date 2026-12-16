import { mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { defineComponent } from "vue"

const mocks = vi.hoisted(() => {
  const toast = Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  })
  return {
    toast,
    copyText: vi.fn(),
    downloadTextFile: vi.fn(),
    isShareSupported: vi.fn(),
    shareText: vi.fn(),
  }
})

vi.mock("@ui-sdk/vue/toast", () => ({ toast: mocks.toast }))
vi.mock("@/platform/clipboard", () => ({ copyText: mocks.copyText }))
vi.mock("@/platform/download", () => ({
  downloadTextFile: mocks.downloadTextFile,
}))
vi.mock("@/platform/share", () => ({
  isShareSupported: mocks.isShareSupported,
  shareText: mocks.shareText,
}))

import { useNoteActions } from "@/composables/useNoteActions"
import { i18n } from "@/i18n"

const MARKDOWN = "# Still · Red\n"
const FILENAME = "tasting-note-still-red.md"

function useActions() {
  let actions: ReturnType<typeof useNoteActions> | undefined
  const wrapper = mount(
    defineComponent({
      setup() {
        actions = useNoteActions(MARKDOWN, FILENAME)
        return () => null
      },
    }),
    { global: { plugins: [i18n] } },
  )
  wrapper.unmount()
  return actions!
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.copyText.mockResolvedValue(undefined)
  mocks.downloadTextFile.mockResolvedValue(undefined)
  mocks.shareText.mockResolvedValue(undefined)
  mocks.isShareSupported.mockReturnValue(true)
})

describe("useNoteActions", () => {
  it("copies the exact markdown and announces success", async () => {
    const actions = useActions()

    await actions.copy()

    expect(mocks.copyText).toHaveBeenCalledWith(MARKDOWN)
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Tasting note copied to clipboard.",
    )
  })

  it("announces copy failure", async () => {
    mocks.copyText.mockRejectedValue(new Error("denied"))
    const actions = useActions()

    await actions.copy()

    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Couldn't copy the tasting note. Try Download .md instead.",
    )
  })

  it("downloads the exact markdown and filename and announces start", async () => {
    const actions = useActions()

    await actions.download()

    expect(mocks.downloadTextFile).toHaveBeenCalledWith(MARKDOWN, FILENAME)
    expect(mocks.toast.success).toHaveBeenCalledWith(
      "Tasting note download started.",
    )
  })

  it("announces download failure", async () => {
    mocks.downloadTextFile.mockRejectedValue(new Error("failed"))
    const actions = useActions()

    await actions.download()

    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Couldn't download the tasting note. Try Copy instead.",
    )
  })

  it("shares through navigator.share and announces success", async () => {
    const actions = useActions()

    await actions.share()

    expect(mocks.shareText).toHaveBeenCalledWith(MARKDOWN)
    expect(mocks.toast.success).toHaveBeenCalledWith("Tasting note shared.")
  })

  it("treats AbortError as silent cancellation", async () => {
    mocks.shareText.mockRejectedValue(
      Object.assign(new Error("cancelled"), { name: "AbortError" }),
    )
    const actions = useActions()

    await actions.share()

    expect(mocks.copyText).not.toHaveBeenCalled()
    expect(mocks.toast).not.toHaveBeenCalled()
    expect(mocks.toast.success).not.toHaveBeenCalled()
    expect(mocks.toast.error).not.toHaveBeenCalled()
  })

  it("copies and announces the fallback on non-cancel share failure", async () => {
    mocks.shareText.mockRejectedValue(new Error("share failed"))
    const actions = useActions()

    await actions.share()

    expect(mocks.copyText).toHaveBeenCalledWith(MARKDOWN)
    expect(mocks.toast).toHaveBeenCalledWith(
      "Couldn't share the tasting note. Copied to clipboard instead.",
    )
    expect(mocks.toast.success).not.toHaveBeenCalled()
    expect(mocks.toast.error).not.toHaveBeenCalled()
  })

  it("announces the fallback failure when the fallback copy also fails", async () => {
    mocks.shareText.mockRejectedValue(new Error("share failed"))
    mocks.copyText.mockRejectedValue(new Error("copy failed"))
    const actions = useActions()

    await actions.share()

    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Couldn't share or copy the tasting note. Try Download .md instead.",
    )
    expect(mocks.toast).not.toHaveBeenCalledWith(
      "Couldn't share the tasting note. Copied to clipboard instead.",
    )
  })

  it("feature-detects share support", () => {
    mocks.isShareSupported.mockReturnValue(false)
    expect(useActions().canShare).toBe(false)

    mocks.isShareSupported.mockReturnValue(true)
    expect(useActions().canShare).toBe(true)
  })
})
