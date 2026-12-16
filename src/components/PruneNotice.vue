<script setup lang="ts">
import { computed } from "vue"
import { useI18n } from "vue-i18n"
import type { PruneSummary, WineColourId } from "@/domain/types"

const props = defineProps<{
  summary: PruneSummary
  colour: WineColourId
}>()

const { t } = useI18n()

const parts = computed(() => {
  const items: string[] = []
  if (props.summary.clearedColour) {
    items.push(t("wizard.prune.parts.appearanceColour"))
  }
  if (props.summary.removedAromaPicks > 0) {
    items.push(
      t("wizard.prune.parts.aromaPick", {
        count: props.summary.removedAromaPicks,
      }),
    )
  }
  if (props.summary.clearedTannin) {
    items.push(t("wizard.prune.parts.palateTannin"))
  }
  if (props.summary.removedFlavourPicks > 0) {
    items.push(
      t("wizard.prune.parts.flavourPick", {
        count: props.summary.removedFlavourPicks,
      }),
    )
  }
  return items
})

const joinedItems = computed(() => {
  const items = parts.value
  if (items.length === 0) return ""
  if (items.length === 1) return items[0]
  const last = items[items.length - 1]
  const rest = items.slice(0, -1).join(t("common.list.separator"))
  return t("common.list.two", { a: rest, b: last })
})

const noticeText = computed(() => {
  if (parts.value.length === 0) return ""
  return t("wizard.prune.notice", {
    colour: t(`domain.colours.${props.colour}`),
    items: joinedItems.value,
  })
})
</script>

<template>
  <p
    role="status"
    class="mt-3 rounded-control border border-border bg-muted ps-3 pe-3 py-2 text-body text-foreground"
  >
    {{ noticeText }}
  </p>
</template>
