// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { fields } from "@/data/fields"
import { lexicon } from "@/data/lexicon"
import { translate } from "./testTranslator"

const noteKeys = [
  "note.title",
  "note.sections.appearance",
  "note.sections.nose",
  "note.sections.palate",
  "note.sections.conclusions",
  "note.list.two",
  "note.list.separator",
  "note.descriptors.groupWithCategory",
  "note.descriptors.groupSeparator",
  "note.appearance.clarityIntensityColour",
  "note.appearance.clarityIntensity",
  "note.appearance.clarityColour",
  "note.appearance.intensityColour",
  "note.appearance.clarityOnly",
  "note.appearance.intensityOnly",
  "note.appearance.colourOnly",
  "note.nose.conditionIntensityDescriptors",
  "note.nose.conditionIntensity",
  "note.nose.conditionDescriptors",
  "note.nose.conditionOnly",
  "note.nose.intensityDescriptors",
  "note.nose.intensityOnly",
  "note.nose.descriptorsOnly",
  "note.palate.clauses.acidity",
  "note.palate.clauses.tannin",
  "note.palate.clauses.alcohol",
  "note.palate.clauses.body",
  "note.palate.sweetnessWithStructural",
  "note.palate.structuralOnly",
  "note.palate.sweetnessOnly",
  "note.palate.flavourIntensityDescriptors",
  "note.palate.flavourIntensityOnly",
  "note.palate.flavourDescriptorsOnly",
  "note.palate.finish",
  "note.conclusions.quality",
  "note.conclusions.faulty",
]

function collectFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? collectFiles(path) : [path]
  })
}

describe("domain and note messages", () => {
  it("resolves every style, colour, and section key", () => {
    for (const key of [
      "domain.styles.still",
      "domain.styles.sparkling",
      "domain.styles.sweet",
      "domain.styles.fortified",
      "domain.colours.white",
      "domain.colours.rose",
      "domain.colours.red",
      "domain.sections.classification",
      "domain.sections.appearance",
      "domain.sections.nose",
      "domain.sections.palate",
      "domain.sections.conclusions",
    ]) {
      expect(translate(key)).not.toBe(key)
    }
  })

  it("resolves every field, option, category, cluster, and descriptor label", () => {
    for (const field of fields) {
      expect(translate(field.labelKey)).not.toBe(field.labelKey)
      if (field.kind === "single") {
        for (const option of field.options ?? []) {
          expect(translate(option.labelKey)).not.toBe(option.labelKey)
        }
        for (const options of Object.values(field.paletteByColour ?? {})) {
          for (const option of options) {
            expect(translate(option.labelKey)).not.toBe(option.labelKey)
          }
        }
      }
    }
    for (const category of lexicon.categories) {
      expect(translate(category.labelKey)).not.toBe(category.labelKey)
      for (const cluster of category.clusters) {
        expect(translate(cluster.labelKey)).not.toBe(cluster.labelKey)
        for (const descriptor of cluster.descriptors) {
          expect(translate(descriptor.labelKey)).not.toBe(descriptor.labelKey)
        }
      }
    }
  })

  it("resolves every locked note profile message key", () => {
    for (const key of noteKeys) {
      expect(translate(key), key).not.toBe(key)
    }
    expect(translate("note.sections.appearance")).toBe("APPEARANCE")
    expect(translate("note.sections.nose")).toBe("NOSE")
    expect(translate("note.sections.palate")).toBe("PALATE")
    expect(translate("note.sections.conclusions")).toBe("CONCLUSIONS")
    expect(translate("note.list.two", { a: "a", b: "b" })).toBe("a and b")
    expect(translate("note.list.separator")).toBe(", ")
    expect(
      translate("note.descriptors.groupWithCategory", {
        descriptors: "x",
        category: "y",
      }),
    ).toBe("x (y)")
    expect(translate("note.descriptors.groupSeparator")).toBe("; ")
  })
})

describe("framework-free boundaries", () => {
  it("keeps data and domain free of Vue, router, i18n runtime, and browser globals", () => {
    const files = [
      ...collectFiles("src/data"),
      ...collectFiles("src/domain"),
    ].filter((file) => file.endsWith(".ts"))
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
      /^@\/platform/,
    ]
    const forbiddenTokens = [
      /\bdocument\s*\./,
      /\bwindow\s*\./,
      /\blocalStorage\b/,
      /\bsessionStorage\b/,
      /\bfetch\s*\(/,
      /\bXMLHttpRequest\b/,
      /\bnew\s+Date\b/,
      /\bDate\.now\b/,
      /\bMath\.random\b/,
    ]

    for (const file of files) {
      const source = readFileSync(file, "utf8")
      for (const match of source.matchAll(/from\s+["']([^"']+)["']/g)) {
        const specifier = match[1]
        expect(
          forbiddenImports.some((pattern) => pattern.test(specifier)),
          `${file} imports ${specifier}`,
        ).toBe(false)
      }
      for (const pattern of forbiddenTokens) {
        expect(source, `${file} matched ${pattern}`).not.toMatch(pattern)
      }
    }
  })

  it("keeps English output strings out of profile code", () => {
    const profileFiles = collectFiles("src/domain/profile")
    for (const file of profileFiles) {
      const source = readFileSync(file, "utf8")
      expect(source).not.toMatch(
        /The wine is|The nose|The palate|Flavour intensity is|The finish is|faulty\?/,
      )
    }
  })
})
