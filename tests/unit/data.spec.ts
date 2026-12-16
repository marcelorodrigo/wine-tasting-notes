// @vitest-environment node
import { describe, expect, it } from "vitest"
import { fields, fieldsById, sections } from "@/data/fields"
import { clusters, descriptors, findDescriptor, lexicon } from "@/data/lexicon"
import type { DescriptorId } from "@/domain/types"
import { translate } from "./testTranslator"

const expectedFieldIds = [
  "appearance.clarity",
  "appearance.intensity",
  "appearance.colour",
  "nose.condition",
  "nose.intensity",
  "nose.aromaCharacteristics",
  "palate.sweetness",
  "palate.acidity",
  "palate.tannin",
  "palate.alcohol",
  "palate.body",
  "palate.flavourIntensity",
  "palate.flavourCharacteristics",
  "palate.finish",
  "conclusions.qualityLevel",
]

const expectedOptions: Record<string, string[]> = {
  "appearance.clarity": ["clear", "hazy"],
  "appearance.intensity": ["pale", "medium", "deep"],
  "nose.condition": ["clean", "unclean"],
  "nose.intensity": ["light", "medium", "pronounced"],
  "palate.sweetness": ["dry", "off-dry", "medium", "sweet"],
  "palate.acidity": ["low", "medium", "high"],
  "palate.tannin": ["low", "medium", "high"],
  "palate.alcohol": ["low", "medium", "high"],
  "palate.body": ["light", "medium", "full"],
  "palate.flavourIntensity": ["light", "medium", "pronounced"],
  "palate.finish": ["short", "medium", "long"],
  "conclusions.qualityLevel": [
    "faulty",
    "poor",
    "acceptable",
    "good",
    "very-good",
    "outstanding",
  ],
}

const expectedPalettes = {
  white: ["lemon-green", "lemon", "gold", "amber", "brown"],
  rose: ["pink", "pink-orange", "orange"],
  red: ["purple", "ruby", "garnet", "tawny", "brown"],
}

const expectedLexicon: Array<{
  category: [string, string]
  clusters: Array<{
    id: string
    label: string
    descriptors: string[]
    visibleForColours?: string[]
    suggestedForStyles?: string[]
  }>
}> = [
  {
    category: ["primary", "Primary"],
    clusters: [
      {
        id: "floral",
        label: "Floral",
        descriptors: ["blossom", "rose", "violet"],
      },
      {
        id: "greenFruit",
        label: "Green fruit",
        descriptors: ["apple", "pear", "gooseberry", "grape"],
      },
      {
        id: "citrusFruit",
        label: "Citrus fruit",
        descriptors: ["grapefruit", "lemon", "lime", "orange"],
      },
      {
        id: "stoneFruit",
        label: "Stone fruit",
        descriptors: ["peach", "apricot", "nectarine"],
      },
      {
        id: "tropicalFruit",
        label: "Tropical fruit",
        descriptors: [
          "banana",
          "lychee",
          "mango",
          "melon",
          "passion fruit",
          "pineapple",
        ],
      },
      {
        id: "redFruit",
        label: "Red fruit",
        descriptors: [
          "redcurrant",
          "cranberry",
          "raspberry",
          "strawberry",
          "red cherry",
          "red plum",
        ],
        visibleForColours: ["rose", "red"],
      },
      {
        id: "blackFruit",
        label: "Black fruit",
        descriptors: [
          "blackcurrant",
          "blackberry",
          "blueberry",
          "black cherry",
          "black plum",
        ],
        visibleForColours: ["red"],
      },
      {
        id: "herbaceous",
        label: "Herbaceous",
        descriptors: [
          "green bell pepper (capsicum)",
          "grass",
          "tomato leaf",
          "asparagus",
        ],
      },
      {
        id: "herbal",
        label: "Herbal",
        descriptors: ["eucalyptus", "mint", "fennel", "dill", "dried herbs"],
      },
      {
        id: "spice",
        label: "Spice",
        descriptors: ["black/white pepper", "liquorice"],
      },
      {
        id: "ripeness",
        label: "Fruit ripeness",
        descriptors: [
          "unripe fruit",
          "ripe fruit",
          "dried fruit",
          "cooked fruit",
        ],
      },
      {
        id: "other",
        label: "Other",
        descriptors: ["wet stones", "candy"],
      },
    ],
  },
  {
    category: ["secondary", "Secondary"],
    clusters: [
      {
        id: "yeast",
        label: "Yeast (lees, autolysis, flor)",
        descriptors: [
          "biscuit",
          "pastry",
          "bread",
          "toasted bread",
          "bread dough",
          "cheese",
          "yogurt",
        ],
        suggestedForStyles: ["sparkling", "fortified"],
      },
      {
        id: "malolactic",
        label: "Malolactic conversion",
        descriptors: ["butter", "cheese", "cream"],
      },
      {
        id: "oak",
        label: "Oak",
        descriptors: [
          "vanilla",
          "cloves",
          "coconut",
          "cedar",
          "charred wood",
          "smoke",
          "chocolate",
          "coffee",
        ],
      },
    ],
  },
  {
    category: ["tertiary", "Tertiary"],
    clusters: [
      {
        id: "tertRed",
        label: "Red wine",
        descriptors: [
          "dried fruit",
          "leather",
          "earth",
          "mushroom",
          "meat",
          "tobacco",
          "wet leaves",
          "forest floor",
          "caramel",
        ],
        visibleForColours: ["red"],
      },
      {
        id: "tertWhite",
        label: "White wine",
        descriptors: [
          "dried fruit",
          "orange marmalade",
          "petrol (gasoline)",
          "cinnamon",
          "ginger",
          "nutmeg",
          "almond",
          "hazelnut",
          "honey",
          "caramel",
        ],
        visibleForColours: ["white", "rose"],
      },
      {
        id: "tertOxidised",
        label: "Deliberately oxidised wines",
        descriptors: [
          "almond",
          "hazelnut",
          "walnut",
          "chocolate",
          "coffee",
          "caramel",
        ],
        visibleForColours: ["white", "rose", "red"],
        suggestedForStyles: ["fortified"],
      },
    ],
  },
]

describe("Level 2 fields data", () => {
  it("has the four sections in fixed order", () => {
    expect(sections.map((section) => section.id)).toEqual([
      "appearance",
      "nose",
      "palate",
      "conclusions",
    ])
    expect(sections.map((section) => translate(section.labelKey))).toEqual([
      "Appearance",
      "Nose",
      "Palate",
      "Conclusions",
    ])
  })

  it("has the 15 fields in fixed order with exact IDs and labels", () => {
    expect(fields.map((field) => field.id)).toEqual(expectedFieldIds)
    expect(fields.map((field) => field.id.split(".")[0])).toEqual([
      "appearance",
      "appearance",
      "appearance",
      "nose",
      "nose",
      "nose",
      "palate",
      "palate",
      "palate",
      "palate",
      "palate",
      "palate",
      "palate",
      "palate",
      "conclusions",
    ])
    expect(fieldsById["appearance.clarity"]?.labelKey).toBe(
      "domain.fields.appearance.clarity.label",
    )
    expect(translate(fieldsById["appearance.clarity"].labelKey)).toBe("Clarity")
    expect(fields.filter((field) => field.kind === "descriptors")).toHaveLength(
      2,
    )
    expect(fieldsById["nose.aromaCharacteristics"].kind).toBe("descriptors")
    expect(fieldsById["palate.flavourCharacteristics"].kind).toBe("descriptors")
    for (const field of fields) {
      expect(translate(field.labelKey)).not.toBe(field.labelKey)
    }
  })

  it("keeps exact option order and IDs for every scale", () => {
    for (const [fieldId, expectedIds] of Object.entries(expectedOptions)) {
      const field = fieldsById[fieldId as keyof typeof fieldsById]
      expect(field.kind).toBe("single")
      if (field.kind !== "single") continue
      expect(field.options?.map((option) => option.id)).toEqual(expectedIds)
      for (const option of field.options ?? []) {
        expect(option.labelKey).toBe(
          `domain.fields.${fieldId}.options.${option.id}.label`,
        )
        expect(translate(option.labelKey)).not.toBe(option.labelKey)
      }
    }
  })

  it("switches the appearance colour palette by wine colour", () => {
    const colourField = fieldsById["appearance.colour"]
    expect(colourField.kind).toBe("single")
    if (colourField.kind !== "single") return
    expect(colourField.options).toBeUndefined()
    expect(Object.keys(colourField.paletteByColour ?? {})).toEqual([
      "white",
      "rose",
      "red",
    ])
    for (const [colour, expectedIds] of Object.entries(expectedPalettes)) {
      const palette =
        colourField.paletteByColour?.[
          colour as keyof typeof colourField.paletteByColour
        ]
      expect(palette?.map((option) => option.id)).toEqual(expectedIds)
      for (const option of palette ?? []) {
        expect(option.labelKey).toBe(
          `domain.fields.appearance.colour.options.${option.id}.label`,
        )
        expect(translate(option.labelKey)).not.toBe(option.labelKey)
      }
    }
    const whiteBrown = colourField.paletteByColour?.white.at(-1)
    const redBrown = colourField.paletteByColour?.red.at(-1)
    expect(whiteBrown?.id).toBe("brown")
    expect(redBrown?.id).toBe("brown")
    expect(whiteBrown?.labelKey).toBe(
      "domain.fields.appearance.colour.options.brown.label",
    )
    expect(redBrown?.labelKey).toBe(whiteBrown?.labelKey)
  })

  it("marks Tannin visible for Red only", () => {
    expect(fieldsById["palate.tannin"].visibleForColours).toEqual(["red"])
    for (const field of fields) {
      if (field.id !== "palate.tannin") {
        expect(field.visibleForColours).toBeUndefined()
      }
    }
  })

  it("exposes the locked faulty? hint only on hazy and unclean", () => {
    const hazy =
      fieldsById["appearance.clarity"].kind === "single"
        ? fieldsById["appearance.clarity"].options?.find(
            (option) => option.id === "hazy",
          )
        : undefined
    const unclean =
      fieldsById["nose.condition"].kind === "single"
        ? fieldsById["nose.condition"].options?.find(
            (option) => option.id === "unclean",
          )
        : undefined
    expect(hazy?.hintKey).toBe(
      "domain.fields.appearance.clarity.options.hazy.hint",
    )
    expect(unclean?.hintKey).toBe(
      "domain.fields.nose.condition.options.unclean.hint",
    )
    expect(translate(hazy?.hintKey ?? "")).toBe("faulty?")
    expect(translate(unclean?.hintKey ?? "")).toBe("faulty?")
    for (const field of fields) {
      expect(field.hintKey).toBeUndefined()
      if (field.kind === "single") {
        for (const option of field.options ?? []) {
          if (
            !(field.id === "appearance.clarity" && option.id === "hazy") &&
            !(field.id === "nose.condition" && option.id === "unclean")
          ) {
            expect(option.hintKey).toBeUndefined()
          }
        }
      }
    }
  })
})

describe("Level 2 lexicon data", () => {
  it("has categories, clusters, and descriptors in exact order and wording", () => {
    expect(lexicon.categories.map((category) => category.id)).toEqual([
      "primary",
      "secondary",
      "tertiary",
    ])
    lexicon.categories.forEach((category, categoryIndex) => {
      const expectedCategory = expectedLexicon[categoryIndex]
      expect([category.id, translate(category.labelKey)]).toEqual(
        expectedCategory.category,
      )
      expect(category.clusters.map((cluster) => cluster.id)).toEqual(
        expectedCategory.clusters.map((cluster) => cluster.id),
      )
      category.clusters.forEach((cluster, clusterIndex) => {
        const expectedCluster = expectedCategory.clusters[clusterIndex]
        expect(translate(cluster.labelKey)).toBe(expectedCluster.label)
        expect(cluster.categoryId).toBe(category.id)
        expect(
          cluster.descriptors.map((descriptor) =>
            translate(descriptor.labelKey),
          ),
        ).toEqual(expectedCluster.descriptors)
        expect(cluster.visibleForColours).toEqual(
          expectedCluster.visibleForColours,
        )
        expect(cluster.suggestedForStyles).toEqual(
          expectedCluster.suggestedForStyles,
        )
      })
    })
  })

  it("builds cluster-scoped descriptor IDs from the label slug", () => {
    expect(clusters).toHaveLength(18)
    expect(descriptors.length).toBeGreaterThan(60)
    const slug = (label: string) =>
      label
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")

    const ids = new Set<string>()
    for (const cluster of clusters) {
      for (const descriptor of cluster.descriptors) {
        expect(descriptor.id).toBe(
          `${cluster.id}:${slug(translate(descriptor.labelKey))}`,
        )
        expect(descriptor.clusterId).toBe(cluster.id)
        expect(descriptor.labelKey).toBe(
          `domain.lexicon.descriptors.${cluster.id}.${descriptor.slug}.label`,
        )
        expect(ids.has(descriptor.id)).toBe(false)
        ids.add(descriptor.id)
      }
    }
    expect(ids.size).toBe(descriptors.length)
  })

  it("keeps repeated labels distinct by cluster", () => {
    const cheese = descriptors.filter(
      (descriptor) => translate(descriptor.labelKey) === "cheese",
    )
    expect(cheese.map((descriptor) => descriptor.id)).toEqual([
      "yeast:cheese",
      "malolactic:cheese",
    ])
    const driedFruit = descriptors.filter(
      (descriptor) => translate(descriptor.labelKey) === "dried fruit",
    )
    expect(driedFruit.map((descriptor) => descriptor.id)).toEqual([
      "ripeness:dried-fruit",
      "tertRed:dried-fruit",
      "tertWhite:dried-fruit",
    ])
    const caramel = descriptors.filter(
      (descriptor) => translate(descriptor.labelKey) === "caramel",
    )
    expect(caramel.map((descriptor) => descriptor.id)).toEqual([
      "tertRed:caramel",
      "tertWhite:caramel",
      "tertOxidised:caramel",
    ])
    expect(
      findDescriptor("herbaceous:green-bell-pepper-capsicum")?.labelKey,
    ).toBe(
      "domain.lexicon.descriptors.herbaceous.green-bell-pepper-capsicum.label",
    )
    expect(findDescriptor("spice:black-white-pepper")?.labelKey).toBe(
      "domain.lexicon.descriptors.spice.black-white-pepper.label",
    )
    expect(findDescriptor("tertWhite:petrol-gasoline")?.labelKey).toBe(
      "domain.lexicon.descriptors.tertWhite.petrol-gasoline.label",
    )
    expect(findDescriptor("missing:descriptor" as DescriptorId)).toBeUndefined()
  })

  it("does not contain Level 3-only or identity metadata", () => {
    const allLabels = [
      ...fields.map((field) => translate(field.labelKey)),
      ...descriptors.map((descriptor) => translate(descriptor.labelKey)),
    ]
    for (const excluded of [
      "Other observations",
      "Development",
      "Mousse",
      "Salmon",
      "Brioche",
      "Toast",
      "Name",
      "Producer",
      "Vintage",
    ]) {
      expect(allLabels).not.toContain(excluded)
    }
  })

  it("has no hint keys before hint content exists", () => {
    for (const category of lexicon.categories) {
      for (const cluster of category.clusters) {
        expect(cluster.hintKey).toBeUndefined()
        for (const descriptor of cluster.descriptors) {
          expect(descriptor.hintKey).toBeUndefined()
        }
      }
    }
  })
})
