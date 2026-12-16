<script setup lang="ts">
import { Progress, ProgressLabel, ProgressTrack } from "@ui-sdk/vue/progress"
import { computed } from "vue"
import { useI18n } from "vue-i18n"
import type { ProgressModel, ProgressSegmentStatus } from "@/domain/progress"

const props = defineProps<{ model: ProgressModel }>()

const { t, locale } = useI18n()

const sectionName = computed(() => t(props.model.sectionLabelKey))

const valueLabel = computed(() =>
  t("wizard.progress.valueLabel", {
    section: sectionName.value,
    position: props.model.sectionPosition,
    sectionTotal: props.model.sectionTotal,
    overall: props.model.overallPosition,
    total: props.model.total,
  }),
)

const format = (value: number) =>
  t("wizard.progress.overallCaption", {
    position: value,
    total: props.model.total,
  })

const getValueLabel = () => valueLabel.value

const sectionCaption = computed(() =>
  t("wizard.progress.sectionCaption", {
    section: sectionName.value,
    position: props.model.sectionCaption.position,
    total: props.model.sectionCaption.total,
  }),
)

const overallCaption = computed(() =>
  t("wizard.progress.overallCaption", {
    position: props.model.overallCaption.position,
    total: props.model.overallCaption.total,
  }),
)

function markerClass(status: ProgressSegmentStatus): string {
  if (status === "completed") {
    return "size-[7px] shrink-0 rounded-full bg-primary opacity-50"
  }
  if (status === "current") {
    return "size-2 shrink-0 rounded-full bg-primary"
  }
  return "size-[7px] shrink-0 rounded-full border border-input"
}
</script>

<template>
  <Progress
    :value="model.overallPosition"
    :min="1"
    :max="model.total"
    :locale="locale"
    :format="format"
    :get-value-label="getValueLabel"
    class="block w-full min-w-0"
  >
    <ProgressLabel class="sr-only">
      {{ t("wizard.progress.label") }}
    </ProgressLabel>
    <ProgressTrack
      aria-hidden="true"
      class="flex h-1.5 w-full items-stretch gap-0.5 overflow-visible rounded-none bg-transparent"
    >
      <div
        v-for="segment in model.segments"
        :key="segment.id"
        :data-section="segment.id"
        :data-status="segment.status"
        :style="{ flex: `${segment.count} 1 0%` }"
        class="h-full min-w-0.5 overflow-hidden rounded-full bg-track"
      >
        <div
          class="progress-fill h-full rounded-full bg-primary"
          :style="{ width: `${segment.fillPercent}%` }"
        />
      </div>
    </ProgressTrack>
    <div
      class="mt-1 flex items-center justify-between gap-2.5 text-caption font-semibold tabular-nums text-muted-foreground"
    >
      <span>{{ sectionCaption }}</span>
      <span>{{ overallCaption }}</span>
    </div>
    <div
      class="progress-section-labels mt-1.5 flex-wrap items-center gap-3.5 text-caption font-semibold text-muted-foreground"
      aria-hidden="true"
    >
      <span
        v-for="segment in model.segments"
        :key="segment.id"
        :data-section="segment.id"
        :data-status="segment.status"
        class="inline-flex items-center gap-1.5 whitespace-nowrap"
        :class="
          segment.status === 'current'
            ? 'font-bold text-foreground'
            : 'text-muted-foreground'
        "
      >
        <span :class="markerClass(segment.status)" />
        {{ t(segment.labelKey) }}
      </span>
    </div>
  </Progress>
</template>
