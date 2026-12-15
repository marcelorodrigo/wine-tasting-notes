import { describe, expect, it } from "vitest"
import { i18n, translate } from "@/i18n"
import en from "@/i18n/messages/en"

describe("i18n", () => {
  it("uses English as locale and fallback", () => {
    expect(i18n.global.locale.value).toBe("en")
    expect(i18n.global.fallbackLocale.value).toBe("en")
  })

  it("merges the six root namespaces", () => {
    expect(Object.keys(en)).toEqual([
      "common",
      "legal",
      "home",
      "wizard",
      "domain",
      "note",
    ])
  })

  it("translates keys and interpolates parameters", () => {
    expect(translate("common.toast.regionLabel")).toBe("Notifications")
    expect(translate("common.list.two", { a: "acidity", b: "tannin" })).toBe(
      "acidity and tannin",
    )
  })
})
