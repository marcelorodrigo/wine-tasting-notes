// @vitest-environment node
import { describe, expect, it } from "vitest"
import { lexicon } from "@/data/lexicon"
import {
  defaultProfile,
  formatDescriptorList,
  groupDescriptorsByCategory,
  joinNoteList,
  structuredProfile,
} from "@/domain/profile"
import type {
  FieldAnswer,
  FieldId,
  Lexicon,
  MessageTranslator,
  NoteProfile,
  TastingNoteDocument,
  TastingSession,
  WineColourId,
  WineStyleId,
} from "@/domain/types"
import { formatTastingNoteMarkdown } from "@/domain/export"
import { translate } from "./testTranslator"

function makeSession(
  style: WineStyleId,
  colour: WineColourId,
  answers: Partial<Record<FieldId, FieldAnswer>> = {},
  sameAsNoseUsed = false,
): TastingSession {
  return {
    classification: { style, colour },
    answers,
    sameAsNoseUsed,
  }
}

function generate(session: TastingSession): TastingNoteDocument {
  return defaultProfile.generate({
    session,
    lexicon,
    t: translate,
    locale: "en",
  })
}

function markdown(session: TastingSession): string {
  return formatTastingNoteMarkdown(generate(session))
}

function sectionBody(
  document: TastingNoteDocument,
  id: "appearance" | "nose" | "palate" | "conclusions",
): string | undefined {
  return document.sections.find((section) => section.id === id)?.body
}

const single = (fieldId: FieldId, optionId: string): [FieldId, FieldAnswer] => [
  fieldId,
  { fieldId, optionId } as FieldAnswer,
]

const descriptors = (
  fieldId: "nose.aromaCharacteristics" | "palate.flavourCharacteristics",
  descriptorIds: string[],
): [FieldId, FieldAnswer] => [
  fieldId,
  { fieldId, descriptorIds } as FieldAnswer,
]

describe("default structured profile golden outputs", () => {
  it("renders the full Still Red example", () => {
    const session = makeSession("still", "red", {
      ...Object.fromEntries([
        single("appearance.clarity", "clear"),
        single("appearance.intensity", "deep"),
        single("appearance.colour", "ruby"),
        single("nose.condition", "clean"),
        single("nose.intensity", "pronounced"),
        descriptors("nose.aromaCharacteristics", [
          "tertRed:tobacco",
          "oak:cedar",
          "blackFruit:blackcurrant",
          "herbaceous:green-bell-pepper-capsicum",
          "tertRed:leather",
          "oak:vanilla",
        ]),
        single("palate.sweetness", "dry"),
        single("palate.acidity", "high"),
        single("palate.tannin", "high"),
        single("palate.alcohol", "medium"),
        single("palate.body", "full"),
        single("palate.flavourIntensity", "pronounced"),
        descriptors("palate.flavourCharacteristics", [
          "tertRed:tobacco",
          "oak:cedar",
          "blackFruit:blackcurrant",
          "herbaceous:green-bell-pepper-capsicum",
          "tertRed:leather",
          "oak:vanilla",
        ]),
        single("palate.finish", "long"),
        single("conclusions.qualityLevel", "very-good"),
      ]),
    })

    expect(markdown(session)).toBe(
      [
        "# Still · Red",
        "",
        "## APPEARANCE",
        "The wine is clear with a deep ruby colour.",
        "",
        "## NOSE",
        "The nose is clean with pronounced intensity, showing blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary).",
        "",
        "## PALATE",
        "The palate is dry, with high acidity, high tannin, medium alcohol and full body. Flavour intensity is pronounced, with flavours of blackcurrant and green bell pepper (primary); vanilla and cedar (secondary); leather and tobacco (tertiary). The finish is long.",
        "",
        "## CONCLUSIONS",
        "The wine is of very good quality.",
        "",
      ].join("\n"),
    )
  })

  it("renders the partial White example with single-category descriptors", () => {
    const session = makeSession("still", "white", {
      ...Object.fromEntries([
        single("appearance.clarity", "hazy"),
        single("appearance.intensity", "medium"),
        single("appearance.colour", "lemon-green"),
        single("nose.condition", "clean"),
        single("nose.intensity", "light"),
        descriptors("nose.aromaCharacteristics", [
          "other:wet-stones",
          "floral:blossom",
          "citrusFruit:lemon",
        ]),
        single("conclusions.qualityLevel", "good"),
      ]),
    })

    expect(markdown(session)).toBe(
      [
        "# Still · White",
        "",
        "## APPEARANCE",
        "The wine is hazy with a medium lemon-green colour.",
        "",
        "## NOSE",
        "The nose is clean with light intensity, showing blossom, lemon and wet stones.",
        "",
        "## CONCLUSIONS",
        "The wine is of good quality.",
        "",
      ].join("\n"),
    )
  })

  it("renders classification-only output as just the title", () => {
    expect(markdown(makeSession("still", "red"))).toBe("# Still · Red\n")
    expect(generate(makeSession("still", "red")).sections).toEqual([])
  })

  it("orders descriptors by lexicon, collapses duplicates within a category, and keeps cross-category duplicates", () => {
    const session = makeSession("still", "red", {
      ...Object.fromEntries([
        single("palate.flavourIntensity", "pronounced"),
        descriptors("palate.flavourCharacteristics", [
          "tertOxidised:caramel",
          "tertOxidised:hazelnut",
          "tertRed:dried-fruit",
          "oak:vanilla",
          "yeast:cheese",
          "malolactic:cheese",
          "malolactic:butter",
          "ripeness:dried-fruit",
          "stoneFruit:peach",
          "citrusFruit:lemon",
        ]),
      ]),
    })

    expect(sectionBody(generate(session), "palate")).toBe(
      "Flavour intensity is pronounced, with flavours of lemon, peach and dried fruit (primary); cheese, butter and vanilla (secondary); dried fruit, hazelnut and caramel (tertiary).",
    )
  })

  it("omits hidden Tannin for White and Rosé even if an answer is present", () => {
    for (const colour of ["white", "rose"] as const) {
      const session = makeSession("still", colour, {
        ...Object.fromEntries([
          single("palate.sweetness", "dry"),
          single("palate.acidity", "high"),
          single("palate.tannin", "high"),
          single("palate.alcohol", "medium"),
          single("palate.body", "full"),
        ]),
      })
      const body = sectionBody(generate(session), "palate")
      expect(body).toBe(
        "The palate is dry, with high acidity, medium alcohol and full body.",
      )
      expect(body).not.toContain("tannin")
    }
  })

  it("prints contradictory answers as recorded with no commentary", () => {
    const session = makeSession("still", "white", {
      ...Object.fromEntries([
        single("appearance.clarity", "hazy"),
        single("nose.condition", "unclean"),
        single("conclusions.qualityLevel", "outstanding"),
      ]),
    })

    const output = markdown(session)
    expect(output).toBe(
      [
        "# Still · White",
        "",
        "## APPEARANCE",
        "The wine is hazy.",
        "",
        "## NOSE",
        "The nose is unclean.",
        "",
        "## CONCLUSIONS",
        "The wine is of outstanding quality.",
        "",
      ].join("\n"),
    )
    expect(output).not.toContain("faulty")
  })

  it("renders faulty quality as only The wine is faulty.", () => {
    const session = makeSession("still", "red", {
      ...Object.fromEntries([
        single("appearance.clarity", "clear"),
        single("conclusions.qualityLevel", "faulty"),
      ]),
    })
    const document = generate(session)
    expect(document.sections).toHaveLength(2)
    expect(sectionBody(document, "conclusions")).toBe("The wine is faulty.")
    expect(markdown(session)).not.toContain("quality")
  })

  it("is deterministic and does not mutate the session", () => {
    const session = makeSession("fortified", "red", {
      ...Object.fromEntries([
        single("appearance.clarity", "clear"),
        single("nose.condition", "clean"),
        descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
        single("palate.finish", "long"),
        single("conclusions.qualityLevel", "good"),
      ]),
    })
    const snapshot = structuredClone(session)
    const first = generate(session)
    const second = generate(session)
    expect(first).toEqual(second)
    expect(first.title).toBe("Fortified · Red")
    expect(formatTastingNoteMarkdown(first)).toBe(
      formatTastingNoteMarkdown(second),
    )
    expect(session).toEqual(snapshot)
  })

  it("rejects an incomplete classification", () => {
    const session: TastingSession = {
      classification: { style: "still", colour: null },
      answers: {},
      sameAsNoseUsed: false,
    }
    expect(() => generate(session)).toThrow(/classification/i)
  })
})

describe("default structured profile templates", () => {
  it("covers every Appearance combination", () => {
    const cases: Array<
      [Partial<Record<FieldId, FieldAnswer>>, string | undefined]
    > = [
      [
        {
          ...Object.fromEntries([
            single("appearance.clarity", "clear"),
            single("appearance.intensity", "deep"),
            single("appearance.colour", "ruby"),
          ]),
        },
        "The wine is clear with a deep ruby colour.",
      ],
      [
        {
          ...Object.fromEntries([
            single("appearance.clarity", "clear"),
            single("appearance.intensity", "deep"),
          ]),
        },
        "The wine is clear with deep intensity.",
      ],
      [
        {
          ...Object.fromEntries([
            single("appearance.clarity", "clear"),
            single("appearance.colour", "ruby"),
          ]),
        },
        "The wine is clear with a ruby colour.",
      ],
      [
        {
          ...Object.fromEntries([
            single("appearance.intensity", "deep"),
            single("appearance.colour", "ruby"),
          ]),
        },
        "The wine shows a deep ruby colour.",
      ],
      [
        { ...Object.fromEntries([single("appearance.clarity", "clear")]) },
        "The wine is clear.",
      ],
      [
        { ...Object.fromEntries([single("appearance.intensity", "deep")]) },
        "The wine has deep intensity.",
      ],
      [
        { ...Object.fromEntries([single("appearance.colour", "ruby")]) },
        "The wine has a ruby colour.",
      ],
      [{}, undefined],
    ]
    for (const [answers, expected] of cases) {
      expect(
        sectionBody(
          generate(makeSession("still", "red", answers)),
          "appearance",
        ),
      ).toBe(expected)
    }
  })

  it("covers every Nose combination", () => {
    const cases: Array<
      [Partial<Record<FieldId, FieldAnswer>>, string | undefined]
    > = [
      [
        {
          ...Object.fromEntries([
            single("nose.condition", "clean"),
            single("nose.intensity", "pronounced"),
            descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
          ]),
        },
        "The nose is clean with pronounced intensity, showing blossom.",
      ],
      [
        {
          ...Object.fromEntries([
            single("nose.condition", "clean"),
            single("nose.intensity", "pronounced"),
          ]),
        },
        "The nose is clean with pronounced intensity.",
      ],
      [
        {
          ...Object.fromEntries([
            single("nose.condition", "clean"),
            descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
          ]),
        },
        "The nose is clean, showing blossom.",
      ],
      [
        { ...Object.fromEntries([single("nose.condition", "clean")]) },
        "The nose is clean.",
      ],
      [
        {
          ...Object.fromEntries([
            single("nose.intensity", "pronounced"),
            descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
          ]),
        },
        "The nose has pronounced intensity, showing blossom.",
      ],
      [
        { ...Object.fromEntries([single("nose.intensity", "pronounced")]) },
        "The nose has pronounced intensity.",
      ],
      [
        {
          ...Object.fromEntries([
            descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
          ]),
        },
        "The nose shows blossom.",
      ],
      [{}, undefined],
    ]
    for (const [answers, expected] of cases) {
      expect(
        sectionBody(generate(makeSession("still", "red", answers)), "nose"),
      ).toBe(expected)
    }
  })

  it("covers every Palate clause and sentence combination", () => {
    const structural = {
      ...Object.fromEntries([
        single("palate.sweetness", "dry"),
        single("palate.acidity", "high"),
        single("palate.tannin", "high"),
        single("palate.alcohol", "medium"),
        single("palate.body", "full"),
      ]),
    }
    expect(
      sectionBody(generate(makeSession("still", "red", structural)), "palate"),
    ).toBe(
      "The palate is dry, with high acidity, high tannin, medium alcohol and full body.",
    )

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([single("palate.acidity", "medium")]),
          }),
        ),
        "palate",
      ),
    ).toBe("The palate has medium acidity.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([single("palate.sweetness", "dry")]),
          }),
        ),
        "palate",
      ),
    ).toBe("The palate is dry.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([
              single("palate.flavourIntensity", "pronounced"),
              descriptors("palate.flavourCharacteristics", [
                "citrusFruit:lemon",
              ]),
            ]),
          }),
        ),
        "palate",
      ),
    ).toBe("Flavour intensity is pronounced, with flavours of lemon.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([single("palate.flavourIntensity", "light")]),
          }),
        ),
        "palate",
      ),
    ).toBe("Flavour intensity is light.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([
              descriptors("palate.flavourCharacteristics", [
                "citrusFruit:lemon",
              ]),
            ]),
          }),
        ),
        "palate",
      ),
    ).toBe("The palate shows flavours of lemon.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "red", {
            ...Object.fromEntries([single("palate.finish", "long")]),
          }),
        ),
        "palate",
      ),
    ).toBe("The finish is long.")

    expect(
      sectionBody(
        generate(
          makeSession("still", "white", {
            ...Object.fromEntries([
              single("palate.sweetness", "dry"),
              single("palate.acidity", "high"),
              single("palate.alcohol", "medium"),
              single("palate.body", "full"),
              single("palate.flavourIntensity", "pronounced"),
              descriptors("palate.flavourCharacteristics", [
                "citrusFruit:lemon",
              ]),
              single("palate.finish", "long"),
            ]),
          }),
        ),
        "palate",
      ),
    ).toBe(
      "The palate is dry, with high acidity, medium alcohol and full body. Flavour intensity is pronounced, with flavours of lemon. The finish is long.",
    )

    expect(
      sectionBody(generate(makeSession("still", "red")), "palate"),
    ).toBeUndefined()
  })

  it("renders all quality levels and faulty wording", () => {
    const cases: Array<[string, string]> = [
      ["poor", "The wine is of poor quality."],
      ["acceptable", "The wine is of acceptable quality."],
      ["good", "The wine is of good quality."],
      ["very-good", "The wine is of very good quality."],
      ["outstanding", "The wine is of outstanding quality."],
      ["faulty", "The wine is faulty."],
    ]
    for (const [qualityId, expected] of cases) {
      const session = makeSession("still", "red", {
        ...Object.fromEntries([single("conclusions.qualityLevel", qualityId)]),
      })
      expect(sectionBody(generate(session), "conclusions")).toBe(expected)
    }
    expect(
      sectionBody(generate(makeSession("still", "red")), "conclusions"),
    ).toBeUndefined()
  })

  it("uses localized headings and title template through the translator", () => {
    const session = makeSession("sparkling", "rose", {
      ...Object.fromEntries([
        single("appearance.clarity", "clear"),
        single("conclusions.qualityLevel", "good"),
      ]),
    })
    const document = generate(session)
    expect(document.title).toBe("Sparkling · Rosé")
    expect(document.sections.map((section) => section.heading)).toEqual([
      "APPEARANCE",
      "CONCLUSIONS",
    ])
  })
})

describe("descriptor grouping helpers", () => {
  it("joins lists with zero, one, two, and three items", () => {
    expect(joinNoteList([], translate)).toBe("")
    expect(joinNoteList(["a"], translate)).toBe("a")
    expect(joinNoteList(["a", "b"], translate)).toBe("a and b")
    expect(joinNoteList(["a", "b", "c"], translate)).toBe("a, b and c")
  })

  it("groups selected descriptors by lexicon order and category", () => {
    const groups = groupDescriptorsByCategory(
      [
        "tertOxidised:caramel",
        "yeast:cheese",
        "malolactic:cheese",
        "ripeness:dried-fruit",
        "floral:blossom",
        "unknown:missing",
      ],
      lexicon,
      translate,
      "en",
    )
    expect(groups).toEqual([
      {
        categoryId: "primary",
        categoryLabel: "primary",
        descriptors: ["blossom", "dried fruit"],
      },
      {
        categoryId: "secondary",
        categoryLabel: "secondary",
        descriptors: ["cheese"],
      },
      {
        categoryId: "tertiary",
        categoryLabel: "tertiary",
        descriptors: ["caramel"],
      },
    ])
    expect(formatDescriptorList([], lexicon, translate, "en")).toBe("")
    expect(
      formatDescriptorList(["floral:blossom"], lexicon, translate, "en"),
    ).toBe("blossom")
  })
})

describe("profile seam", () => {
  it("uses the injected translator and lexicon rather than hard-coded English", () => {
    const fakeTranslator: MessageTranslator = (key, params) => {
      if (!params) return `[${key}]`
      const values = Object.entries(params)
        .map(
          ([name, value]) =>
            `${name}=${Array.isArray(value) ? value.join("|") : value}`,
        )
        .join(",")
      return `[${key}:${values}]`
    }
    const fakeLexicon: Lexicon = {
      categories: [
        {
          id: "primary",
          labelKey: "custom.category.primary",
          clusters: [
            {
              id: "floral",
              categoryId: "primary",
              labelKey: "custom.cluster.floral",
              descriptors: [
                {
                  id: "floral:blossom",
                  clusterId: "floral",
                  slug: "blossom",
                  labelKey: "custom.descriptor.blossom",
                },
              ],
            },
          ],
        },
      ],
    }
    const customTranslator: MessageTranslator = (key, params) => {
      const messages: Record<string, string> = {
        "custom.descriptor.blossom": "custom blossom",
        "custom.category.primary": "PRIMARY",
      }
      if (key in messages) return messages[key]
      if (key === "note.list.two") return `${params?.a} and ${params?.b}`
      if (key === "note.title") return `${params?.style} · ${params?.colour}`
      return fakeTranslator(key, params)
    }
    const session = makeSession("still", "red", {
      ...Object.fromEntries([
        descriptors("nose.aromaCharacteristics", ["floral:blossom"]),
      ]),
    })
    const document = defaultProfile.generate({
      session,
      lexicon: fakeLexicon,
      t: customTranslator,
      locale: "en",
    })
    expect(document.title).toContain("[domain.styles.still]")
    expect(sectionBody(document, "nose")).toContain("custom blossom")
    expect(JSON.stringify(document)).not.toContain("The wine")
  })

  it("allows a second stub profile implementing the same contract", () => {
    const stubProfile: NoteProfile = {
      id: "stub",
      generate: ({ session, t }) => {
        const style = session.classification.style
        const colour = session.classification.colour
        return {
          title:
            style !== null && colour !== null
              ? t("note.title", {
                  style: t(`domain.styles.${style}`),
                  colour: t(`domain.colours.${colour}`),
                })
              : "",

          sections: [
            {
              id: "appearance",
              heading: "STUB",
              body: "stub body",
            },
          ],
        }
      },
    }
    const input = {
      session: makeSession("still", "white"),
      lexicon,
      t: translate,
      locale: "en",
    }
    expect(defaultProfile.id).toBe("structured")
    expect(structuredProfile.id).toBe("structured")
    expect(stubProfile.id).toBe("stub")
    expect(defaultProfile.generate(input).title).toBe("Still · White")
    expect(stubProfile.generate(input)).toEqual({
      title: "Still · White",
      sections: [{ id: "appearance", heading: "STUB", body: "stub body" }],
    })
  })
})
