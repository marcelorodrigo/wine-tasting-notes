import { expect, test } from "@playwright/test"

test("boots, renders Tasting, guards Results, and makes no third-party requests", async ({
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

  await page.goto("/")
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Taste the wine. Write the note.",
  )

  const historyLength = await page.evaluate(() => window.history.length)
  await page.getByRole("button", { name: "Start tasting" }).click()
  await expect(page).toHaveURL(/#\/tasting$/)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wine style")
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength)

  await page.goto("/#/tasting")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wine style")

  await page.goto("/#/results")
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Taste the wine. Write the note.",
  )

  expect(thirdPartyRequests).toEqual([])
})
