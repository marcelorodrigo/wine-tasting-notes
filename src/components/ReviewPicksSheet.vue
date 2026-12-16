<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/vue/dialog"
import { computed } from "vue"
import { useI18n } from "vue-i18n"
import { clusterColor } from "@/components/clusterColors"
import { descriptors, lexicon } from "@/data/lexicon"
import type { DescriptorFieldId, DescriptorId } from "@/domain/types"
import { getVisibleClusters } from "@/domain/visibility"
import { useTastingStore } from "@/stores/tastingSession"

const props = defineProps<{
  open: boolean
  fieldId: DescriptorFieldId
}>()

const emit = defineEmits<{ "update:open": [open: boolean]; closed: [] }>()

const store = useTastingStore()
const { t } = useI18n()

const openModel = computed({
  get: () => props.open,
  set: (value: boolean) => emit("update:open", value),
})

const picks = computed<DescriptorId[]>(() => {
  const answer = store.state.session.answers[props.fieldId]
  return answer !== undefined && "descriptorIds" in answer
    ? answer.descriptorIds
    : []
})

const labelCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const descriptor of descriptors) {
    const label = t(descriptor.labelKey)
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return counts
})

const groups = computed(() => {
  const picked = new Set(picks.value)
  return getVisibleClusters(
    lexicon,
    store.state.session.classification.colour,
  ).flatMap((cluster) => {
    const items = cluster.descriptors.filter((descriptor) =>
      picked.has(descriptor.id),
    )
    if (items.length === 0) return []
    const category = lexicon.categories.find(
      (candidate) => candidate.id === cluster.categoryId,
    )
    const clusterLabel = t(cluster.labelKey)
    return [
      {
        cluster,
        clusterLabel,
        categoryLabel: category ? t(category.labelKey) : "",
        items: items.map((descriptor) => {
          const label = t(descriptor.labelKey)
          const repeated = (labelCounts.value.get(label) ?? 0) > 1
          return {
            id: descriptor.id,
            label,
            removeLabel: repeated
              ? t("wizard.picker.removeWithCluster", {
                  descriptor: label,
                  cluster: clusterLabel,
                })
              : t("wizard.picker.remove", { descriptor: label }),
          }
        }),
      },
    ]
  })
})

function removePick(descriptorId: DescriptorId) {
  store.toggleDescriptor(props.fieldId, descriptorId)
}

function clearAll() {
  store.setDescriptors(props.fieldId, [])
}

function onOpenChangeComplete(open: boolean) {
  if (!open) emit("closed")
}

function onBackdropPointerDown(event: { button: number }) {
  if (event.button !== 0) return
  openModel.value = false
}
</script>

<template>
  <Dialog
    v-model:open="openModel"
    :pending-announcement="t('common.pending.loading')"
    @open-change-complete="onOpenChangeComplete"
  >
    <DialogBackdrop
      class="scrim-fade-in"
      @pointerdown="onBackdropPointerDown"
    />
    <DialogContent
      class="sheet-slide-up fixed inset-x-0 bottom-0 top-auto z-50 m-0 flex max-h-[92dvh] w-full max-w-none flex-col gap-0 overflow-hidden rounded-t-overlay rounded-b-none border border-b-0 border-border bg-surface p-0 text-foreground shadow-sheet"
    >
      <div
        class="sticky top-0 z-10 flex flex-none items-start justify-between gap-3 bg-surface px-4 pt-3"
      >
        <div class="min-w-0">
          <span
            class="block text-caption font-bold tracking-eyebrow text-primary uppercase"
          >
            {{ t("wizard.picker.selectionEyebrow", { count: picks.length }) }}
          </span>
          <DialogTitle
            class="mt-0.5 font-display text-title font-semibold tracking-[-0.01em] text-foreground"
          >
            {{ t("wizard.picker.reviewPicks") }}
          </DialogTitle>
        </div>
        <DialogClose
          :aria-label="t('common.actions.close')"
          class="size-11 min-h-11 shrink-0 rounded-full border border-border bg-surface p-0 text-foreground hover:border-input hover:bg-surface"
        >
          <svg
            class="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </DialogClose>
      </div>
      <div class="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
        <p
          v-if="picks.length === 0"
          class="py-4 text-body text-muted-foreground"
        >
          {{ t("wizard.picker.reviewEmpty") }}
        </p>
        <template v-else>
          <section
            v-for="group in groups"
            :key="group.cluster.id"
            class="border-b border-border pt-1 pb-3 last:border-b-0"
          >
            <div class="mb-2 flex flex-wrap items-center gap-2">
              <span
                class="size-3 shrink-0 rounded-full"
                :style="{ backgroundColor: clusterColor(group.cluster.id) }"
                aria-hidden="true"
              />
              <h3 class="text-body font-bold text-foreground">
                {{ group.clusterLabel }}
              </h3>
              <span class="ms-auto text-caption text-muted-foreground">
                {{ group.categoryLabel }}
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="item in group.items"
                :key="item.id"
                :aria-label="item.removeLabel"
                :data-remove="item.id"
                class="inline-flex h-auto min-h-11 items-center gap-[7px] rounded-full border border-input bg-surface px-[14px] text-body font-semibold text-foreground transition-colors duration-150 hover:border-muted-foreground hover:bg-surface"
                @click="removePick(item.id)"
              >
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  :style="{ backgroundColor: clusterColor(group.cluster.id) }"
                  aria-hidden="true"
                />
                <span>{{ item.label }}</span>
                <span class="text-sm leading-none" aria-hidden="true">×</span>
              </Button>
            </div>
          </section>
        </template>
      </div>
      <div
        v-if="picks.length > 0"
        class="flex-none border-t border-border px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]"
      >
        <Button
          class="h-auto min-h-11 w-full rounded-card border border-input bg-surface ps-4 pe-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
          @click="clearAll"
        >
          {{ t("wizard.picker.clearAll") }}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
