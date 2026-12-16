import type { CategoryId, Lexicon, MessageTranslator } from "@/domain/types"

export interface DescriptorGroup {
  categoryId: CategoryId
  categoryLabel: string
  descriptors: string[]
}

export function joinNoteList(
  items: readonly string[],
  t: MessageTranslator,
): string {
  if (items.length === 0) return ""
  if (items.length === 1) return items[0]
  if (items.length === 2) {
    return t("note.list.two", { a: items[0], b: items[1] })
  }
  const head = items.slice(0, -1).join(t("note.list.separator"))
  return t("note.list.two", { a: head, b: items[items.length - 1] })
}

export function groupDescriptorsByCategory(
  descriptorIds: readonly string[],
  lexicon: Lexicon,
  t: MessageTranslator,
  locale: string,
): DescriptorGroup[] {
  const selected = new Set(descriptorIds)
  const groups: DescriptorGroup[] = []

  for (const category of lexicon.categories) {
    const labels: string[] = []
    const seenLabels = new Set<string>()
    for (const cluster of category.clusters) {
      for (const descriptor of cluster.descriptors) {
        if (!selected.has(descriptor.id)) continue
        // Note prose omits trailing synonym qualifiers such as "(capsicum)".
        const label = t(descriptor.labelKey).replace(/\s*\([^)]*\)$/, "")
        if (seenLabels.has(label)) continue
        seenLabels.add(label)
        labels.push(label)
      }
    }
    if (labels.length > 0) {
      groups.push({
        categoryId: category.id,
        categoryLabel: t(category.labelKey).toLocaleLowerCase(locale),
        descriptors: labels,
      })
    }
  }

  return groups
}

export function formatDescriptorList(
  descriptorIds: readonly string[],
  lexicon: Lexicon,
  t: MessageTranslator,
  locale: string,
): string {
  const groups = groupDescriptorsByCategory(descriptorIds, lexicon, t, locale)
  if (groups.length === 0) return ""

  const formatted = groups.map((group) => joinNoteList(group.descriptors, t))
  if (groups.length === 1) return formatted[0]

  const withCategories = groups.map((group, index) =>
    t("note.descriptors.groupWithCategory", {
      descriptors: formatted[index],
      category: group.categoryLabel,
    }),
  )
  return withCategories.join(t("note.descriptors.groupSeparator"))
}
