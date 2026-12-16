<script setup lang="ts">
import { DialogTitle } from "@ui-sdk/vue/dialog"
import { Toggle, ToggleGroup } from "@ui-sdk/vue/toggle"
import { computed } from "vue"
import { useI18n } from "vue-i18n"
import BottomSheet from "@/components/BottomSheet.vue"
import { clusterColor } from "@/components/clusterColors"
import { lexicon } from "@/data/lexicon"
import { getDescriptorPicks } from "@/domain/session"
import type {
  ClusterDefinition,
  DescriptorFieldId,
  DescriptorId,
  WineStyleId,
} from "@/domain/types"
import { isClusterSuggested } from "@/domain/visibility"
import { useTastingStore } from "@/stores/tastingSession"

const props = defineProps<{
  open: boolean
  fieldId: DescriptorFieldId
  cluster: ClusterDefinition | null
  style: WineStyleId | null
}>()

const emit = defineEmits<{ "update:open": [open: boolean]; closed: [] }>()

const store = useTastingStore()
const { t, te } = useI18n()

const picks = computed(() =>
  getDescriptorPicks(store.state.session, props.fieldId),
)

const category = computed(() =>
  lexicon.categories.find(
    (candidate) => candidate.id === props.cluster?.categoryId,
  ),
)

const eyebrow = computed(() => {
  if (!props.cluster || !category.value) return ""
  const categoryLabel = t(category.value.labelKey)
  if (!props.style || !isClusterSuggested(props.cluster, props.style)) {
    return categoryLabel
  }
  return t("wizard.meta.eyebrow", {
    section: categoryLabel,
    field: t("wizard.picker.clusterSuggestion", {
      style: t(`domain.styles.${props.style}`),
    }),
  })
})

const clusterTitle = computed(() =>
  props.cluster ? t(props.cluster.labelKey) : "",
)

const clusterHint = computed(() => {
  const key = props.cluster?.hintKey
  if (!key || !te(key)) return ""
  return t(key)
})

const selectedIds = computed<DescriptorId[]>(() => {
  if (!props.cluster) return []
  const picked = new Set(picks.value)
  return props.cluster.descriptors
    .map((descriptor) => descriptor.id)
    .filter((id) => picked.has(id))
})

function descriptorClue(descriptorId: DescriptorId): string {
  const descriptor = props.cluster?.descriptors.find(
    (candidate) => candidate.id === descriptorId,
  )
  const key = descriptor?.hintKey
  if (!key || !te(key)) return ""
  return t(key)
}

function onValueChange(values: string[]) {
  if (!props.cluster) return
  const clusterIds = new Set(
    props.cluster.descriptors.map((descriptor) => descriptor.id),
  )
  const others = picks.value.filter((id) => !clusterIds.has(id))
  store.setDescriptors(props.fieldId, [
    ...others,
    ...(values as DescriptorId[]),
  ])
}
</script>

<template>
  <BottomSheet
    :open="open"
    max-height-class="max-h-[82dvh]"
    @update:open="emit('update:open', $event)"
    @closed="emit('closed')"
  >
    <template #header>
      <span
        v-if="cluster"
        class="flex items-center gap-2 text-caption font-bold tracking-eyebrow text-primary uppercase"
      >
        <span
          class="size-3 shrink-0 rounded-full"
          :style="{ backgroundColor: clusterColor(cluster.id) }"
          aria-hidden="true"
        />
        {{ eyebrow }}
      </span>
      <DialogTitle
        class="mt-0.5 font-display text-title font-semibold tracking-[-0.01em] text-foreground"
      >
        {{ clusterTitle }}
      </DialogTitle>
      <p
        v-if="clusterHint"
        class="mt-2 border-t border-border pt-2 text-caption leading-[1.35] text-muted-foreground"
      >
        {{ clusterHint }}
      </p>
    </template>
    <div
      v-if="cluster"
      class="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]"
    >
      <ToggleGroup
        multiple
        :value="selectedIds"
        :aria-label="clusterTitle"
        class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-2"
        @value-change="onValueChange"
      >
        <Toggle
          v-for="descriptor in cluster.descriptors"
          :key="descriptor.id"
          :value="descriptor.id"
          :data-descriptor="descriptor.id"
          class="flex h-auto min-h-11 w-full flex-col items-start justify-center gap-0.5 rounded-card border border-border bg-surface px-3 py-2.5 text-start text-foreground transition-colors duration-150 hover:border-muted-foreground aria-[pressed=true]:border-primary aria-[pressed=true]:bg-[color-mix(in_oklab,var(--ui-primary)_9%,var(--color-surface))] aria-[pressed=true]:shadow-[inset_0_0_0_1px_var(--ui-primary)]"
        >
          <span class="text-body leading-[1.3] font-semibold">
            {{ t(descriptor.labelKey) }}
          </span>
          <span
            v-if="descriptorClue(descriptor.id)"
            class="text-caption leading-[1.35] text-muted-foreground"
          >
            {{ descriptorClue(descriptor.id) }}
          </span>
        </Toggle>
      </ToggleGroup>
    </div>
  </BottomSheet>
</template>
