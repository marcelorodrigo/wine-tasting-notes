import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"
import { copyText } from "@/platform/clipboard"
import { downloadTextFile } from "@/platform/download"
import { isShareSupported, shareText } from "@/platform/share"

const originalProperties: Array<{
  target: object
  property: string
  descriptor: PropertyDescriptor | undefined
}> = []

function stubProperty(
  target: object,
  property: string,
  descriptor: PropertyDescriptor,
) {
  originalProperties.push({
    target,
    property,
    descriptor: Object.getOwnPropertyDescriptor(target, property),
  })
  Object.defineProperty(target, property, { configurable: true, ...descriptor })
}

function restoreOriginalProperties() {
  while (originalProperties.length > 0) {
    const { target, property, descriptor } = originalProperties.pop()!
    if (descriptor) Object.defineProperty(target, property, descriptor)
    else Reflect.deleteProperty(target, property)
  }
}

function setClipboard(value: unknown) {
  stubProperty(navigator, "clipboard", { value })
}

function mockExecCommand(result: boolean) {
  const execCommand = vi.fn(() => result)
  stubProperty(document, "execCommand", { writable: true, value: execCommand })
  return execCommand
}

afterEach(() => {
  vi.restoreAllMocks()
  restoreOriginalProperties()
})

describe("copyText", () => {
  it("writes through the Clipboard API when available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard({ writeText })

    await copyText("# Still · Red\n")

    expect(writeText).toHaveBeenCalledWith("# Still · Red\n")
  })

  it("falls back to a temporary textarea when Clipboard API is unavailable", async () => {
    setClipboard(undefined)
    const execCommand = mockExecCommand(true)
    const appendSpy = vi.spyOn(document.body, "appendChild")

    await copyText("note text")

    expect(execCommand).toHaveBeenCalledWith("copy")
    const textarea = appendSpy.mock.calls[0]?.[0] as HTMLTextAreaElement
    expect(textarea.value).toBe("note text")
    expect(document.querySelector("textarea")).toBeNull()
  })

  it("falls back to the textarea when the Clipboard API rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"))
    setClipboard({ writeText })
    const execCommand = mockExecCommand(true)

    await expect(copyText("note text")).resolves.toBeUndefined()
    expect(execCommand).toHaveBeenCalledWith("copy")
  })

  it("restores focus to the previously focused element after the legacy fallback", async () => {
    setClipboard(undefined)
    const button = document.createElement("button")
    document.body.appendChild(button)
    button.focus()
    expect(document.activeElement).toBe(button)
    let focusedDuringCopy: string | null = null
    stubProperty(document, "execCommand", {
      writable: true,
      value: vi.fn(() => {
        focusedDuringCopy = document.activeElement?.tagName ?? null
        return true
      }),
    })

    await copyText("note text")

    expect(focusedDuringCopy).toBe("TEXTAREA")
    expect(document.querySelector("textarea")).toBeNull()
    expect(document.activeElement).toBe(button)
    button.remove()
  })

  it("does not restore focus to a disconnected element", async () => {
    setClipboard(undefined)
    const button = document.createElement("button")
    document.body.appendChild(button)
    button.focus()
    const focus = vi.spyOn(button, "focus")
    stubProperty(document, "execCommand", {
      writable: true,
      value: vi.fn(() => {
        button.remove()
        return true
      }),
    })

    await copyText("note text")

    expect(focus).not.toHaveBeenCalled()
    expect(document.querySelector("textarea")).toBeNull()
  })

  it("rejects when both Clipboard API and the legacy fallback fail", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) })
    mockExecCommand(false)

    await expect(copyText("note text")).rejects.toThrow()
    expect(document.querySelector("textarea")).toBeNull()
  })

  it("rejects when the legacy fallback throws", async () => {
    setClipboard(undefined)
    stubProperty(document, "execCommand", {
      writable: true,
      value: vi.fn(() => {
        throw new Error("not supported")
      }),
    })

    await expect(copyText("note text")).rejects.toThrow()
  })
})

describe("downloadTextFile", () => {
  it("creates a markdown blob, clicks a named anchor, and revokes the URL", async () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:note")
    const revokeObjectURL = vi.fn()
    stubProperty(URL, "createObjectURL", { value: createObjectURL })
    stubProperty(URL, "revokeObjectURL", { value: revokeObjectURL })
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {})

    await downloadTextFile("# Still · Red\n", "tasting-note-still-red.md")

    const blob = createObjectURL.mock.calls[0]?.[0] as Blob
    expect(blob.type).toBe("text/markdown;charset=utf-8")
    expect(await blob.text()).toBe("# Still · Red\n")
    expect(click).toHaveBeenCalledTimes(1)
    expect(document.querySelector("a[download]")).toBeNull()
    await vi.waitFor(() =>
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:note"),
    )
  })

  it("sets the download attribute to the filename", async () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:note")
    const revokeObjectURL = vi.fn()
    stubProperty(URL, "createObjectURL", { value: createObjectURL })
    stubProperty(URL, "revokeObjectURL", { value: revokeObjectURL })
    let downloadName: string | null = null
    let href: string | null = null
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function (this: HTMLAnchorElement) {
        downloadName = this.download
        href = this.href
      })

    await downloadTextFile("note", "tasting-note-still-red.md")

    expect(downloadName).toBe("tasting-note-still-red.md")
    expect(href).toContain("blob:note")
    await vi.waitFor(() =>
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:note"),
    )
    click.mockRestore()
  })
})

describe("shareText", () => {
  it("detects navigator.share support", () => {
    expect(isShareSupported()).toBe(false)
    stubProperty(navigator, "share", { value: vi.fn() })
    expect(isShareSupported()).toBe(true)
  })

  it("passes only text to navigator.share", async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    stubProperty(navigator, "share", { value: share })

    await shareText("# Still · Red\n")

    expect(share).toHaveBeenCalledWith({ text: "# Still · Red\n" })
    expect(Object.keys(share.mock.calls[0]![0] as object)).toEqual(["text"])
  })

  it("propagates share rejections", async () => {
    stubProperty(navigator, "share", {
      value: vi.fn().mockRejectedValue(new Error("share failed")),
    })

    await expect(shareText("note")).rejects.toThrow("share failed")
  })
})

describe("platform boundaries", () => {
  it("keeps platform modules free of Vue, router, store, and i18n imports", () => {
    const files = readdirSync("src/platform").filter((file) =>
      file.endsWith(".ts"),
    )
    expect(files.length).toBeGreaterThan(0)

    const forbiddenImports = [
      /^vue$/,
      /^vue\//,
      /^vue-router/,
      /^vue-i18n/,
      /^@ui-sdk\//,
      /^@\/i18n/,
      /^@\/router/,
      /^@\/stores/,
      /^@\/views/,
      /^@\/components/,
    ]
    for (const file of files) {
      const source = readFileSync(join("src/platform", file), "utf8")
      for (const match of source.matchAll(/from\s+["']([^"']+)["']/g)) {
        const specifier = match[1]
        expect(
          forbiddenImports.some((pattern) => pattern.test(specifier)),
          `${file} imports ${specifier}`,
        ).toBe(false)
      }
    }
  })
})
