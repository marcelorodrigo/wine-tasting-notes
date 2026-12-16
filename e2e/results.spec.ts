import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { readFile } from "node:fs/promises"

const APPEARANCE_MARKDOWN = [
  "# Still · Red",
  "",
  "## APPEARANCE",
  "The wine is clear with a deep ruby colour.",
  "",
].join("\n")

const CLASSIFICATION_ONLY_MARKDOWN = "# Still · Red\n"

async function waitForScreenAnimation(page: Page) {
  await page
    .locator(".screen-transition")
    .evaluate((element) =>
      Promise.all(
        element
          .getAnimations()
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
    )
}

async function startTasting(page: Page) {
  await page.goto("/")
  await page.getByRole("button", { name: "Start tasting" }).click()
  await expect(page).toHaveURL(/#\/tasting$/)
  await page.getByRole("radio", { name: "Still", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Wine colour",
  )
  await waitForScreenAnimation(page)
  await page.getByRole("radio", { name: "Red", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
  await waitForScreenAnimation(page)
}

async function skipToResults(page: Page) {
  for (let index = 0; index < 25; index += 1) {
    if (page.url().endsWith("/results")) return
    const heading = page.getByRole("heading", { level: 1 })
    const before = await heading.textContent()
    const skip = page.getByRole("button", { name: "Skip", exact: true })
    const target = (await skip.isVisible())
      ? skip
      : page.getByRole("button", { name: "Next", exact: true })
    await target.evaluate((element) => (element as HTMLElement).click())
    await expect
      .poll(async () =>
        page.url().endsWith("/results")
          ? "results"
          : await heading.textContent(),
      )
      .not.toBe(before)
  }
  await expect(page).toHaveURL(/#\/results$/)
}

async function reachResultsWithAppearance(page: Page) {
  await startTasting(page)
  await page.getByRole("radio", { name: "clear", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Intensity")
  await waitForScreenAnimation(page)
  await page.getByRole("radio", { name: "deep", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")
  await waitForScreenAnimation(page)
  await page.getByRole("radio", { name: "ruby", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Condition")
  await waitForScreenAnimation(page)
  await skipToResults(page)
}

async function reachClassificationOnlyResults(page: Page) {
  await startTasting(page)
  await skipToResults(page)
}

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).analyze()
  return results.violations.filter(
    (violation) =>
      violation.impact === "serious" || violation.impact === "critical",
  )
}

test.describe("Results screen", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({
      colorScheme: "light",
      reducedMotion: "reduce",
    })
  })

  test("renders the structured note and gives Copy, Download, and Share the identical payload", async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL!).origin
    const thirdPartyRequests: string[] = []
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== origin) {
        thirdPartyRequests.push(request.url())
      }
    })
    await page.addInitScript(() => {
      const w = window as unknown as {
        __copied?: string
        __shared?: Record<string, unknown>
      }
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            w.__copied = text
          },
        },
      })
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: Record<string, unknown>) => {
          w.__shared = data
        },
      })
    })

    await reachResultsWithAppearance(page)
    await expect(page).toHaveURL(/#\/results$/)

    const heading = page.getByRole("heading", { level: 1 })
    await expect(heading).toHaveText("Tasting note")
    await expect(heading).toBeFocused()
    await expect(page.getByRole("progressbar")).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeVisible()

    const card = page.locator("article")
    await expect(card).toContainText("Still · Red")
    await expect(
      card.getByRole("heading", { name: "APPEARANCE" }),
    ).toBeVisible()
    await expect(card).toContainText(
      "The wine is clear with a deep ruby colour.",
    )
    await expect(card.getByRole("heading", { name: "NOSE" })).toHaveCount(0)
    await expect(card).not.toContainText("#")
    await expect(page.locator("textarea")).toHaveCount(0)
    await expect(page.getByText(/independent study tool/)).toBeVisible()

    const boxes = await page.locator("button").evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect()
        return { width: rect.width, height: rect.height }
      }),
    )
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }

    expect(await scan(page)).toEqual([])
    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await page.waitForTimeout(500)
    expect(await scan(page)).toEqual([])
    await page.getByRole("button", { name: "Switch to light theme" }).click()
    await page.waitForTimeout(500)

    await page.getByRole("button", { name: "Copy", exact: true }).click()
    await expect(
      page.getByText("Tasting note copied to clipboard."),
    ).toBeVisible()

    const downloadPromise = page.waitForEvent("download")
    await page.getByRole("button", { name: "Download .md" }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe("tasting-note-still-red.md")
    const filePath = await download.path()
    const downloaded = await readFile(filePath!, "utf8")
    await expect(page.getByText("Tasting note download started.")).toBeVisible()

    await page.getByRole("button", { name: "Share", exact: true }).click()
    await expect(page.getByText("Tasting note shared.")).toBeVisible()

    const payloads = await page.evaluate(() => {
      const w = window as unknown as {
        __copied?: string
        __shared?: Record<string, unknown>
      }
      return { copied: w.__copied, shared: w.__shared }
    })
    expect(payloads.copied).toBe(APPEARANCE_MARKDOWN)
    expect(downloaded).toBe(APPEARANCE_MARKDOWN)
    expect(payloads.shared).toEqual({ text: APPEARANCE_MARKDOWN })
    expect(Object.keys(payloads.shared ?? {})).toEqual(["text"])
    expect(thirdPartyRequests).toEqual([])
  })

  test("renders classification-only results with enabled actions and guards incomplete visits", async ({
    page,
  }) => {
    await page.goto("/#/results")
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Taste the wine. Write the note.",
    )

    await page.addInitScript(() => {
      const w = window as unknown as { __copied?: string }
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            w.__copied = text
          },
        },
      })
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async () => {},
      })
    })
    await reachClassificationOnlyResults(page)

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Tasting note",
    )
    const card = page.locator("article")
    await expect(card).toContainText("Still · Red")
    await expect(card.getByRole("heading", { level: 3 })).toHaveCount(0)
    await expect(
      page.getByText(
        "Only the classification is set. Edit answers to add more detail.",
      ),
    ).toBeVisible()
    for (const name of ["Copy", "Download .md", "Share"]) {
      await expect(
        page.getByRole("button", { name, exact: true }),
      ).toBeEnabled()
    }

    await page.getByRole("button", { name: "Copy", exact: true }).click()
    await expect(
      page.getByText("Tasting note copied to clipboard."),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => (window as unknown as { __copied?: string }).__copied,
      ),
    ).toBe(CLASSIFICATION_ONLY_MARKDOWN)
  })

  test("omits Share when unsupported", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: undefined,
      })
    })
    await reachClassificationOnlyResults(page)

    await expect(page.getByRole("button", { name: "Share" })).toHaveCount(0)
    await expect(
      page.getByRole("button", { name: "Download .md" }),
    ).toBeVisible()
  })

  test("treats AbortError as silent and falls back to copy on share failure", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as {
        __copied?: string
        __shareMode?: string
      }
      w.__shareMode = "abort"
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            w.__copied = text
          },
        },
      })
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async () => {
          if (w.__shareMode === "abort") {
            const error = new Error("cancelled")
            error.name = "AbortError"
            throw error
          }
          throw new Error("share failed")
        },
      })
    })

    await reachClassificationOnlyResults(page)
    const share = page.getByRole("button", { name: "Share", exact: true })
    await expect(share).toBeVisible()

    await share.click()
    await page.waitForTimeout(200)
    await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)
    expect(
      await page.evaluate(
        () => (window as unknown as { __copied?: string }).__copied,
      ),
    ).toBeUndefined()

    await page.evaluate(() => {
      ;(window as unknown as { __shareMode?: string }).__shareMode = "fail"
    })
    await share.click()
    await expect(
      page.getByText(
        "Couldn't share the tasting note. Copied to clipboard instead.",
      ),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => (window as unknown as { __copied?: string }).__copied,
      ),
    ).toBe(CLASSIFICATION_ONLY_MARKDOWN)
  })

  test("announces the share fallback failure when the fallback copy fails", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async () => {
            throw new Error("copy failed")
          },
        },
      })
      Object.defineProperty(document, "execCommand", {
        configurable: true,
        value: () => false,
      })
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async () => {
          throw new Error("share failed")
        },
      })
    })

    await reachClassificationOnlyResults(page)
    await page.getByRole("button", { name: "Share", exact: true }).click()

    await expect(
      page.getByText(
        "Couldn't share or copy the tasting note. Try Download .md instead.",
      ),
    ).toBeVisible()
  })
})
