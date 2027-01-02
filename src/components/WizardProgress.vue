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

function underlineOpacity(status: ProgressSegmentStatus): string {
  return status === "completed" ? "opacity-50" : ""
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
    <div
      class="flex items-center justify-between gap-3 text-caption font-semibold tabular-nums text-muted-foreground"
    >
      <span>{{ sectionCaption }}</span>
      <span>{{ overallCaption }}</span>
    </div>
    <div
      class="progress-section-labels mt-4 w-full items-end gap-2"
      aria-hidden="true"
    >
      <div
        v-for="segment in model.segments"
        :key="segment.id"
        :data-section="segment.id"
        :data-status="segment.status"
        class="flex min-w-0 flex-1 flex-col items-center gap-2.5"
      >
        <span
          class="max-w-full text-caption leading-none font-semibold whitespace-nowrap"
          :class="
            segment.status === 'current'
              ? 'font-bold text-foreground'
              : 'text-muted-foreground'
          "
        >
          {{ t(segment.labelKey) }}
        </span>
        <span class="h-1.5 w-full overflow-hidden rounded-full bg-track">
          <span
            class="progress-fill block h-full rounded-full bg-primary"
            :class="underlineOpacity(segment.status)"
            :style="{ width: `${segment.fillPercent}%` }"
          />
        </span>
      </div>
    </div>
    <ProgressTrack
      aria-hidden="true"
      class="progress-rail mt-4 flex h-1.5 w-full items-stretch gap-1 overflow-visible rounded-none bg-transparent"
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
          :class="underlineOpacity(segment.status)"
          :style="{ width: `${segment.fillPercent}%` }"
        />
      </div>
    </ProgressTrack>
  </Progress>
</template>
