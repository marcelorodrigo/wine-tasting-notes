import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wine style")
}

function optionCard(page: Page, name: string) {
  return page.getByRole("radio", { name, exact: true })
}

test.describe("Wizard classification", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({
      colorScheme: "light",
      reducedMotion: "no-preference",
    })
  })

  test("auto-advances classification, keeps progress accurate, and walks Back to Home", async ({
    page,
  }) => {
    await startTasting(page)

    const firstHeading = page.getByRole("heading", { level: 1 })
    await expect(firstHeading).toBeFocused()
    await expect(page.locator("[data-step-announcement]")).toHaveText(
      "Classification, question 1 of 2",
    )
    const progress = page.getByRole("progressbar", { name: "Tasting progress" })
    await expect(progress).toHaveAttribute("aria-valuenow", "1")
    await expect(progress).toHaveAttribute("aria-valuemax", "16")
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Classification, question 1 of 2; 1 of 16 complete",
    )
    await expect(page.locator("body")).toContainText("Classification · 1 of 2")
    await expect(page.locator("body")).toContainText("1 of 16")

    const containerWidth = await page
      .locator(".wizard-shell")
      .evaluate((element) => element.clientWidth)
    const namedLabels = page.locator(".progress-section-labels")
    if (containerWidth >= 600) {
      await expect(namedLabels).toBeVisible()
      await expect(namedLabels).toContainText("Classification")
      await expect(namedLabels).toContainText("Conclusions")
    } else {
      await expect(namedLabels).toBeHidden()
    }

    await expect(page.getByRole("radio")).toHaveCount(4)
    await optionCard(page, "Still").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )
    await expect(page.locator(".screen-transition")).toHaveClass(
      /screen-slide-in/,
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await expect(page.locator("[data-step-announcement]")).toHaveText(
      "Classification, question 2 of 2",
    )
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Classification, question 2 of 2; 2 of 16 complete",
    )
    await expect(page.locator("body")).toContainText("Classification · 2 of 2")

    await optionCard(page, "Red").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
    await expect(progress).toHaveAttribute("aria-valuemax", "17")
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Appearance, question 1 of 3; 3 of 17 complete",
    )
    await expect(page.locator("body")).toContainText("Appearance · Clarity")
    await expect(page.locator("body")).toContainText("Optional")
    await expect(page.locator("[data-step-announcement]")).toHaveText(
      "Appearance, question 1 of 3",
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )
    await expect(page.locator(".screen-transition")).toHaveClass(
      /screen-slide-back/,
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await expect(optionCard(page, "Red")).toBeChecked()
    await expect(progress).toHaveAttribute("aria-valuemax", "17")
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Classification, question 2 of 2; 2 of 17 complete",
    )

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
    await expect(optionCard(page, "Still")).toBeChecked()

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page).toHaveURL(/#\/$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Taste the wine. Write the note.",
    )

    await page.getByRole("button", { name: "Start tasting" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0)
  })

  test("moves radio selection with arrow keys without advancing and activates with Enter, Space, and re-click", async ({
    page,
  }) => {
    await page.clock.install()
    await startTasting(page)

    const still = optionCard(page, "Still")
    const sparkling = optionCard(page, "Sparkling")
    await still.focus()
    await page.keyboard.press("ArrowDown")
    await expect(sparkling).toBeChecked()
    await page.clock.runFor(600)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )

    await page.keyboard.press("Enter")
    await page.clock.runFor(450)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
    await expect(sparkling).toBeChecked()
    await sparkling.focus()
    await page.keyboard.press("Space")
    await page.clock.runFor(450)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    await page.getByRole("button", { name: "Back" }).click()
    await expect(sparkling).toBeChecked()
    await sparkling.click()
    await page.clock.runFor(450)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )
  })

  test("Start over confirms, cancels, closes on Escape or backdrop, and restores focus", async ({
    page,
  }) => {
    await startTasting(page)
    await optionCard(page, "Still").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    const trigger = page.getByRole("button", { name: "Start over" })
    await trigger.click()
    const dialog = page.getByRole("alertdialog")
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText("Start over?")
    await expect(dialog).toContainText(
      "This clears all your answers and returns to the first question.",
    )
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(
      dialog.getByRole("button", { name: "Start over" }),
    ).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused()

    await dialog.getByRole("button", { name: "Cancel" }).click()
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    await trigger.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()

    await trigger.click()
    await expect(dialog).toBeVisible()
    await page.mouse.click(5, 400)
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
    await expect(optionCard(page, "Still")).toBeChecked()

    await trigger.click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", { name: "Start over" }).click()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0)
    await expect(page).toHaveURL(/#\/tasting$/)
  })

  test("swaps instantly under reduced motion and disables progress transitions", async ({
    page,
  }) => {
    await page.clock.install()
    await page.emulateMedia({ reducedMotion: "reduce" })
    await startTasting(page)

    await optionCard(page, "Still").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )

    const motion = await page.evaluate(() => {
      const screen = document.querySelector(".screen-transition")
      const fill = document.querySelector(".progress-fill")
      return {
        screen: screen ? getComputedStyle(screen).animationName : null,
        fillTransition: fill ? getComputedStyle(fill).transitionProperty : null,
      }
    })
    expect(motion.screen).toBe("none")
    expect(motion.fillTransition).toBe("none")

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
  })

  test("theme toggle works on wizard screens", async ({ page }) => {
    await startTasting(page)
    const html = page.locator("html")
    await expect(html).not.toHaveClass(/dark/)

    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await expect(html).toHaveClass(/dark/)
    await expect(html).toHaveAttribute("data-color-scheme", "dark")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine style",
    )
  })

  test("has no serious or critical axe violations on classification screens in both themes", async ({
    page,
  }) => {
    const scan = async () => {
      const results = await new AxeBuilder({ page }).analyze()
      return results.violations.filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      )
    }

    await startTasting(page)
    await waitForScreenAnimation(page)
    expect(await scan()).toEqual([])

    const boxes = await page
      .locator('button, [role="radio"]')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        }),
      )
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }

    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    expect(await scan()).toEqual([])

    await optionCard(page, "Still").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Wine colour",
    )
    await waitForScreenAnimation(page)
    expect(await scan()).toEqual([])

    await page.getByRole("button", { name: "Switch to light theme" }).click()
    expect(await scan()).toEqual([])
  })
})

test.describe("Wizard single-select fields", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({
      colorScheme: "light",
      reducedMotion: "no-preference",
    })
  })

  test("walks reachable single-select fields with Skip, Clear answer, cues, swatches, keyboard, and Back", async ({
    page,
  }) => {
    await startTasting(page)
    await optionCard(page, "Still").click()
    await optionCard(page, "Red").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")

    const progress = page.getByRole("progressbar", { name: "Tasting progress" })
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Appearance, question 1 of 3; 3 of 17 complete",
    )
    await expect(page.locator("body")).toContainText("Appearance · Clarity")
    await expect(page.locator("body")).toContainText("Optional")
    await expect(page.locator("body")).toContainText("Skip")
    await expect(
      page.getByRole("button", { name: "Clear answer" }),
    ).toHaveCount(0)
    await expect(page.getByRole("radio", { name: /^hazy/ })).toContainText(
      "faulty?",
    )
    await expect(page.getByRole("radio", { name: "clear" })).not.toContainText(
      "faulty?",
    )

    await page.getByRole("button", { name: "Skip" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Intensity",
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await expect(page.locator("[data-step-announcement]")).toHaveText(
      "Appearance, question 2 of 3",
    )
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Appearance, question 2 of 3; 4 of 17 complete",
    )

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Skip" })).toBeVisible()

    await page.getByRole("radio", { name: /^hazy/ }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Intensity",
    )
    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
    await expect(page.getByRole("radio", { name: /^hazy/ })).toBeChecked()
    await expect(page.getByRole("radio", { name: /^hazy/ })).toContainText(
      "faulty?",
    )
    await expect(
      page.getByRole("button", { name: "Clear answer" }),
    ).toBeVisible()
    await expect(page.locator("body")).toContainText(
      "Tap an option to continue",
    )
    await expect(page.getByRole("button", { name: "Skip" })).toHaveCount(0)

    await page.getByRole("button", { name: "Clear answer" }).click()
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Skip" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Skip" })).toBeFocused()
    await expect(
      page.getByRole("button", { name: "Clear answer" }),
    ).toHaveCount(0)

    await page.getByRole("radio", { name: /^hazy/ }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Intensity",
    )
    await optionCard(page, "deep").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")

    const colourRadios = page.getByRole("radio")
    await expect(colourRadios).toHaveCount(5)
    await expect(page.getByRole("radio", { name: "purple" })).toContainText(
      "purple",
    )
    const swatches = page.locator("[data-swatch]")
    await expect(swatches).toHaveCount(5)
    await expect(swatches.first()).toHaveCSS(
      "background-color",
      "rgb(122, 46, 95)",
    )

    const purple = optionCard(page, "purple")
    const ruby = optionCard(page, "ruby")
    await purple.focus()
    await page.keyboard.press("ArrowDown")
    await expect(ruby).toBeChecked()
    await page.waitForTimeout(600)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")
    await page.keyboard.press("Enter")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Condition",
    )
    await expect(page.getByRole("radio", { name: /^unclean/ })).toContainText(
      "faulty?",
    )
    await expect(progress).toHaveAttribute(
      "aria-valuetext",
      "Nose, question 1 of 3; 6 of 17 complete",
    )

    await optionCard(page, "clean").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Intensity",
    )
    await page.getByRole("button", { name: "Skip" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Aroma characteristics",
    )
  })

  test("restores a scrolled Appearance colour screen on Back", async ({
    page,
  }) => {
    await startTasting(page)
    await optionCard(page, "Still").click()
    await optionCard(page, "Red").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
    await page.getByRole("button", { name: "Skip" }).click()
    await page.getByRole("button", { name: "Skip" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")
    await page.addStyleTag({
      content: ".screen-transition { padding-bottom: 1200px; }",
    })

    const main = page.locator("main")
    const ruby = optionCard(page, "ruby")
    await ruby.focus()
    await page.evaluate(() => {
      document.querySelector("main")!.scrollTop = 60
    })
    const saved = await main.evaluate((element) => element.scrollTop)
    expect(saved).toBeGreaterThan(0)

    await page.keyboard.press("Enter")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Condition",
    )
    await expect(main).toHaveJSProperty("scrollTop", 0)

    await page.getByRole("button", { name: "Back" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")
    expect(await main.evaluate((element) => element.scrollTop)).toBe(saved)
    await expect(optionCard(page, "ruby")).toBeChecked()
  })

  test("swaps instantly on single-select fields under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await startTasting(page)
    await optionCard(page, "Still").click()
    await optionCard(page, "Red").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")

    await optionCard(page, "clear").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Intensity",
    )
    await expect(page.locator(".screen-transition")).toHaveCSS(
      "animation-name",
      "none",
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await expect(page.locator("[data-step-announcement]")).toHaveText(
      "Appearance, question 2 of 3",
    )
  })

  test("has no serious or critical axe violations on single-select fields in both themes", async ({
    page,
  }) => {
    const scan = async () => {
      const results = await new AxeBuilder({ page }).analyze()
      return results.violations.filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      )
    }

    await startTasting(page)
    await optionCard(page, "Still").click()
    await optionCard(page, "Red").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clarity")
    await waitForScreenAnimation(page)
    expect(await scan()).toEqual([])

    const boxes = await page
      .locator('button, [role="radio"]')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        }),
      )
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }

    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await page.waitForTimeout(500)
    expect(await scan()).toEqual([])
    await page.getByRole("button", { name: "Switch to light theme" }).click()
    await page.waitForTimeout(500)

    await page.getByRole("button", { name: "Skip" }).click()
    await page.getByRole("button", { name: "Skip" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Colour")
    await waitForScreenAnimation(page)
    expect(await scan()).toEqual([])
    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await page.waitForTimeout(500)
    expect(await scan()).toEqual([])
    await page.getByRole("button", { name: "Switch to light theme" }).click()
    await page.waitForTimeout(500)

    await optionCard(page, "garnet").click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Condition",
    )
    await waitForScreenAnimation(page)
    expect(await scan()).toEqual([])
    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await page.waitForTimeout(500)
    expect(await scan()).toEqual([])
  })
})
