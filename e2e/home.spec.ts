import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.describe("Home theme and accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({
      colorScheme: "light",
      reducedMotion: "no-preference",
    })
  })

  test("follows the system scheme until the first toggle, then persists", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await page.goto("/")

    const html = page.locator("html")
    await expect(html).toHaveClass(/dark/)
    await expect(html).toHaveAttribute("data-color-scheme", "system")
    expect(
      await page.evaluate(() => localStorage.getItem("wtn-theme")),
    ).toBeNull()

    await page.emulateMedia({ colorScheme: "light" })
    await expect(html).not.toHaveClass(/dark/)

    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    await expect(html).toHaveClass(/dark/)
    await expect(html).toHaveAttribute("data-color-scheme", "dark")
    expect(await page.evaluate(() => localStorage.getItem("wtn-theme"))).toBe(
      "dark",
    )

    await page.reload()
    await expect(html).toHaveClass(/dark/)
    await expect(html).toHaveAttribute("data-color-scheme", "dark")
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(27, 21, 18)")

    await page.getByRole("button", { name: "Switch to light theme" }).click()
    await expect(html).not.toHaveClass(/dark/)
    await expect(html).toHaveAttribute("data-color-scheme", "light")
    expect(await page.evaluate(() => localStorage.getItem("wtn-theme"))).toBe(
      "light",
    )
  })

  test("applies a saved dark preference before client scripts run", async ({
    page,
  }) => {
    await page.goto("/")
    await page.evaluate(() => localStorage.setItem("wtn-theme", "dark"))
    await page.route("**/assets/*.js", (route) => route.abort())
    await page.reload()

    await expect(page.locator("html")).toHaveAttribute(
      "data-color-scheme",
      "dark",
    )
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(27, 21, 18)")
  })

  test("meets touch targets and stops decoration under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    const boxes = await page.locator("a, button").evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect()
        return { width: rect.width, height: rect.height }
      }),
    )
    expect(boxes.length).toBeGreaterThan(0)
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }

    const motion = await page.evaluate(() => {
      const blob = document.querySelector(".animate-blob-float")
      const card = document.querySelector(".card-shimmer")
      return {
        blob: blob ? getComputedStyle(blob).animationName : null,
        shimmer: card ? getComputedStyle(card, "::before").animationName : null,
        shimmerOpacity: card
          ? getComputedStyle(card, "::before").opacity
          : null,
      }
    })
    expect(motion).toEqual({
      blob: "none",
      shimmer: "none",
      shimmerOpacity: "0",
    })
  })

  test("has no serious or critical axe violations in either theme", async ({
    page,
  }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    const light = await new AxeBuilder({ page }).analyze()
    expect(
      light.violations.filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      ),
    ).toEqual([])

    await page.getByRole("button", { name: "Switch to dark theme" }).click()
    const dark = await new AxeBuilder({ page }).analyze()
    expect(
      dark.violations.filter(
        (violation) =>
          violation.impact === "serious" || violation.impact === "critical",
      ),
    ).toEqual([])
  })
})
