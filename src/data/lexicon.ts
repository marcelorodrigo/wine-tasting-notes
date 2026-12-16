import type {
  CategoryDefinition,
  CategoryId,
  ClusterDefinition,
  ClusterId,
  DescriptorDefinition,
  DescriptorId,
  Lexicon,
  WineColourId,
  WineStyleId,
} from "@/domain/types"

function slug(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

interface ClusterMeta {
  visibleForColours?: readonly WineColourId[]
  suggestedForStyles?: readonly WineStyleId[]
}

function cluster(
  categoryId: CategoryId,
  id: ClusterId,
  labels: readonly string[],
  meta: ClusterMeta = {},
): ClusterDefinition {
  return {
    id,
    categoryId,
    labelKey: `domain.lexicon.clusters.${id}.label`,
    ...meta,
    descriptors: labels.map((label) => {
      const descriptorSlug = slug(label)
      return {
        id: `${id}:${descriptorSlug}`,
        clusterId: id,
        slug: descriptorSlug,
        labelKey: `domain.lexicon.descriptors.${id}.${descriptorSlug}.label`,
      }
    }),
  }
}

const primary: CategoryDefinition = {
  id: "primary",
  labelKey: "domain.lexicon.categories.primary.label",
  clusters: [
    cluster("primary", "floral", ["blossom", "rose", "violet"]),
    cluster("primary", "greenFruit", ["apple", "pear", "gooseberry", "grape"]),
    cluster("primary", "citrusFruit", [
      "grapefruit",
      "lemon",
      "lime",
      "orange",
    ]),
    cluster("primary", "stoneFruit", ["peach", "apricot", "nectarine"]),
    cluster("primary", "tropicalFruit", [
      "banana",
      "lychee",
      "mango",
      "melon",
      "passion fruit",
      "pineapple",
    ]),
    cluster(
      "primary",
      "redFruit",
      [
        "redcurrant",
        "cranberry",
        "raspberry",
        "strawberry",
        "red cherry",
        "red plum",
      ],
      { visibleForColours: ["rose", "red"] },
    ),
    cluster(
      "primary",
      "blackFruit",
      ["blackcurrant", "blackberry", "blueberry", "black cherry", "black plum"],
      { visibleForColours: ["red"] },
    ),
    cluster("primary", "herbaceous", [
      "green bell pepper (capsicum)",
      "grass",
      "tomato leaf",
      "asparagus",
    ]),
    cluster("primary", "herbal", [
      "eucalyptus",
      "mint",
      "fennel",
      "dill",
      "dried herbs",
    ]),
    cluster("primary", "spice", ["black/white pepper", "liquorice"]),
    cluster("primary", "ripeness", [
      "unripe fruit",
      "ripe fruit",
      "dried fruit",
      "cooked fruit",
    ]),
    cluster("primary", "other", ["wet stones", "candy"]),
  ],
}

const secondary: CategoryDefinition = {
  id: "secondary",
  labelKey: "domain.lexicon.categories.secondary.label",
  clusters: [
    cluster(
      "secondary",
      "yeast",
      [
        "biscuit",
        "pastry",
        "bread",
        "toasted bread",
        "bread dough",
        "cheese",
        "yogurt",
      ],
      { suggestedForStyles: ["sparkling", "fortified"] },
    ),
    cluster("secondary", "malolactic", ["butter", "cheese", "cream"]),
    cluster("secondary", "oak", [
      "vanilla",
      "cloves",
      "coconut",
      "cedar",
      "charred wood",
      "smoke",
      "chocolate",
      "coffee",
    ]),
  ],
}

const tertiary: CategoryDefinition = {
  id: "tertiary",
  labelKey: "domain.lexicon.categories.tertiary.label",
  clusters: [
    cluster(
      "tertiary",
      "tertRed",
      [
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
      { visibleForColours: ["red"] },
    ),
    cluster(
      "tertiary",
      "tertWhite",
      [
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
      { visibleForColours: ["white", "rose"] },
    ),
    cluster(
      "tertiary",
      "tertOxidised",
      ["almond", "hazelnut", "walnut", "chocolate", "coffee", "caramel"],
      {
        visibleForColours: ["white", "rose", "red"],
        suggestedForStyles: ["fortified"],
      },
    ),
  ],
}

export const lexicon: Lexicon = {
  categories: [primary, secondary, tertiary],
}

export const clusters: readonly ClusterDefinition[] =
  lexicon.categories.flatMap((category) => category.clusters)

export const descriptors: readonly DescriptorDefinition[] = clusters.flatMap(
  (clusterDefinition) => clusterDefinition.descriptors,
)

export function findDescriptor(
  descriptorId: DescriptorId,
): DescriptorDefinition | undefined {
  return descriptors.find((descriptor) => descriptor.id === descriptorId)
}
