<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@ui-sdk/vue/field"
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { useI18n } from "vue-i18n"
import DescriptorPicker from "@/components/DescriptorPicker.vue"
import OptionCards from "@/components/OptionCards.vue"
import type { OptionCardItem } from "@/components/OptionCards.vue"
import PruneNotice from "@/components/PruneNotice.vue"
import WizardHeader from "@/components/WizardHeader.vue"
import { useWizardNavigation } from "@/composables/useWizardNavigation"
import type {
  DescriptorFieldId,
  SingleSelectFieldId,
  StepId,
  WineColourId,
  WineStyleId,
} from "@/domain/types"
import { getDescriptorPicks } from "@/domain/session"
import { getVisibleOptions } from "@/domain/visibility"
import { useTastingStore } from "@/stores/tastingSession"

const FALLBACK_CHOICE_POP_MS = 450

const STYLE_ORDER: readonly WineStyleId[] = [
  "still",
  "sparkling",
  "sweet",
  "fortified",
]
const COLOUR_ORDER: readonly WineColourId[] = ["white", "rose", "red"]

const store = useTastingStore()
const { t, te } = useI18n()
const scrollContainer = ref<HTMLElement | null>(null)
const headingRef = ref<HTMLElement | null>(null)
const skipButtonRef = ref<{ $el?: Element } | null>(null)
const summaryButtonRef = ref<{ $el?: Element } | null>(null)
const navigation = useWizardNavigation(scrollContainer)
const progressModel = store.progressModel

const currentStep = computed(() => store.state.step)
const currentField = store.currentField
const isStyleStep = computed(() => currentStep.value === "classification.style")
const isColourStep = computed(
  () => currentStep.value === "classification.colour",
)
const isClassificationStep = computed(
  () => isStyleStep.value || isColourStep.value,
)
const currentSingleFieldId = computed<SingleSelectFieldId | null>(() =>
  currentField.value?.kind === "single" ? currentField.value.id : null,
)
const isSingleSelectFieldStep = computed(
  () => currentSingleFieldId.value !== null,
)
const currentDescriptorFieldId = computed<DescriptorFieldId | null>(() =>
  currentField.value?.kind === "descriptors" ? currentField.value.id : null,
)
const descriptorPickCount = computed(() =>
  currentDescriptorFieldId.value
    ? getDescriptorPicks(store.state.session, currentDescriptorFieldId.value)
        .length
    : 0,
)
const reviewOpen = ref(false)

function optionalText(key: string | undefined): string {
  if (!key || !te(key)) return ""
  return t(key)
}

const sectionId = computed(() => {
  if (isClassificationStep.value) return "classification"
  return currentField.value?.section ?? "classification"
})

const questionTitle = computed(() => {
  if (isStyleStep.value) return t("wizard.classification.style.label")
  if (isColourStep.value) return t("wizard.classification.colour.label")
  return currentField.value ? t(currentField.value.labelKey) : ""
})

const questionHint = computed(() => {
  if (isStyleStep.value) return t("wizard.classification.style.hint")
  if (isColourStep.value) return t("wizard.classification.colour.hint")
  return optionalText(currentField.value?.hintKey)
})

const eyebrow = computed(() =>
  t("wizard.meta.eyebrow", {
    section: t(`domain.sections.${sectionId.value}`),
    field: questionTitle.value,
  }),
)

const metaMarker = computed(() =>
  isClassificationStep.value
    ? t("wizard.meta.required")
    : t("wizard.meta.optional"),
)

const options = computed<OptionCardItem[]>(() => {
  if (isStyleStep.value) {
    return STYLE_ORDER.map((id) => ({
      id,
      label: t(`domain.styles.${id}`),
    }))
  }
  if (isColourStep.value) {
    return COLOUR_ORDER.map((id) => ({
      id,
      label: t(`domain.colours.${id}`),
    }))
  }
  const field = currentField.value
  if (field?.kind !== "single") return []
  const colour = store.state.session.classification.colour
  return getVisibleOptions(field, colour).map((option) => {
    const item: OptionCardItem = {
      id: option.id,
      label: t(option.labelKey),
    }
    const cue = optionalText(option.hintKey)
    if (cue) item.cue = cue
    if (field.id === "appearance.colour" && colour) {
      item.swatch = `var(--color-wine-${colour}-${option.id})`
    }
    return item
  })
})

const selectedOptionId = computed<string | null>(() => {
  if (isStyleStep.value) return store.state.session.classification.style
  if (isColourStep.value) return store.state.session.classification.colour
  const fieldId = currentSingleFieldId.value
  if (!fieldId) return null
  const answer = store.state.session.answers[fieldId]
  if (answer && "optionId" in answer) return answer.optionId
  return null
})

const pruneNotice = computed(() => {
  if (!isColourStep.value || !store.state.pruneNotice) return null
  return {
    summary: store.state.pruneNotice,
    colour: store.state.session.classification.colour ?? ("white" as const),
  }
})

const pendingChoice = ref<{ stepId: StepId; optionId: string } | null>(null)
let choiceTimer: number | undefined

const poppingOptionId = computed(() =>
  pendingChoice.value?.stepId === currentStep.value
    ? pendingChoice.value.optionId
    : null,
)

const screenTransitionClass = computed(() =>
  store.state.direction === "back" ? "screen-slide-back" : "screen-slide-in",
)

const announcement = ref("")

function readMotionMs(token: string, fallback: number): number {
  const raw = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(token)
    .trim()
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value)) return fallback
  if (raw.endsWith("ms")) return value
  if (raw.endsWith("s")) return value * 1000
  return fallback
}

function prefersReducedMotion(): boolean {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  )
}

function clearPending() {
  if (choiceTimer !== undefined) {
    window.clearTimeout(choiceTimer)
    choiceTimer = undefined
  }
  pendingChoice.value = null
}

function applySelection(optionId: string) {
  if (isStyleStep.value) store.setStyle(optionId as WineStyleId)
  else if (isColourStep.value) store.setColour(optionId as WineColourId)
  else if (currentSingleFieldId.value) {
    store.answerSingle(currentSingleFieldId.value, optionId)
  }
}

function handleUpdateSelection(optionId: string) {
  if (optionId === selectedOptionId.value) return
  clearPending()
  applySelection(optionId)
}

function handleActivate(optionId: string) {
  if (pendingChoice.value) return
  if (!isClassificationStep.value && !isSingleSelectFieldStep.value) return
  if (optionId !== selectedOptionId.value) applySelection(optionId)

  const pausedForPrune = isColourStep.value && store.state.pruneNotice !== null

  if (prefersReducedMotion()) {
    if (!pausedForPrune) void navigation.next()
    return
  }

  pendingChoice.value = { stepId: store.state.step, optionId }
  choiceTimer = window.setTimeout(
    () => {
      choiceTimer = undefined
      pendingChoice.value = null
      if (!pausedForPrune) void navigation.next()
    },
    readMotionMs("--motion-choice", FALLBACK_CHOICE_POP_MS),
  )
}

function handleNext() {
  clearPending()
  void navigation.next()
}

function handleSkip() {
  clearPending()
  void navigation.next()
}

async function handleReviewClosed() {
  await nextTick()
  const summary = summaryButtonRef.value?.$el as HTMLElement | undefined
  if (summary) summary.focus()
  else headingRef.value?.focus({ preventScroll: true })
}

async function handleClearAnswer() {
  const fieldId = currentSingleFieldId.value
  if (!fieldId) return
  clearPending()
  store.clearAnswer(fieldId)
  await nextTick()
  ;(skipButtonRef.value?.$el as HTMLElement | undefined)?.focus()
}

function handleBack() {
  clearPending()
  void navigation.back()
}

let restartPromise: Promise<void> | null = null

function handleStartOver() {
  clearPending()
  restartPromise = navigation.restart()
}

async function handleStartOverClosed() {
  if (!restartPromise) return
  const pending = restartPromise
  restartPromise = null
  await pending
  await announceAndFocus()
}

function headingProps(props: Record<string, unknown>) {
  const rest = { ...props }
  delete rest.for
  return rest
}

async function announceAndFocus() {
  const model = progressModel.value
  announcement.value = t("wizard.progress.stepAnnouncement", {
    section: t(model.sectionLabelKey),
    position: model.sectionPosition,
    sectionTotal: model.sectionTotal,
  })
  await nextTick()
  headingRef.value?.focus({ preventScroll: true })
}

watch(
  () => store.state.step,
  async () => {
    clearPending()
    reviewOpen.value = false
    await announceAndFocus()
  },
  { flush: "post" },
)

onMounted(() => {
  void announceAndFocus()
})

onBeforeUnmount(() => {
  clearPending()
})
</script>

<template>
  <div
    class="wizard-shell mx-auto flex h-dvh w-full max-w-[40rem] flex-col overflow-hidden bg-background"
  >
    <WizardHeader
      :progress="progressModel"
      @back="handleBack"
      @start-over="handleStartOver"
      @start-over-closed="handleStartOverClosed"
    />
    <output
      class="sr-only"
      aria-live="polite"
      aria-atomic="true"
      data-step-announcement
    >
      {{ announcement }}
    </output>
    <main
      ref="scrollContainer"
      class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto ps-4 pe-4 pt-2 pb-4 sm:ps-6 sm:pe-6"
    >
      <div
        :key="store.state.step"
        class="screen-transition"
        :class="screenTransitionClass"
      >
        <FieldSet>
          <FieldLegend class="sr-only">
            {{ t(`domain.sections.${sectionId}`) }}
          </FieldLegend>
          <Field>
            <div class="mt-0.5 flex min-h-[18px] items-center gap-2">
              <span
                class="text-caption font-bold tracking-eyebrow text-primary uppercase"
              >
                {{ eyebrow }}
              </span>
              <span
                class="ms-auto text-caption font-bold tracking-eyebrow uppercase"
                :class="
                  isClassificationStep
                    ? 'text-primary'
                    : 'text-muted-foreground'
                "
              >
                {{ metaMarker }}
              </span>
            </div>
            <FieldLabel>
              <template #render="{ props }">
                <h1
                  v-bind="headingProps(props)"
                  ref="headingRef"
                  tabindex="-1"
                  class="mt-1.5 mb-1.5 font-display text-title font-semibold tracking-[-0.01em] text-foreground"
                >
                  {{ questionTitle }}
                </h1>
              </template>
            </FieldLabel>
            <FieldDescription
              v-if="questionHint"
              class="mb-3.5 text-caption text-muted-foreground"
            >
              {{ questionHint }}
            </FieldDescription>
            <PruneNotice
              v-if="pruneNotice"
              :summary="pruneNotice.summary"
              :colour="pruneNotice.colour"
            />
            <OptionCards
              v-if="options.length > 0"
              :options="options"
              :model-value="selectedOptionId"
              :popping-option-id="poppingOptionId"
              @update:model-value="handleUpdateSelection"
              @activate="handleActivate"
            />
            <DescriptorPicker
              v-if="currentDescriptorFieldId"
              v-model:review-open="reviewOpen"
              :field-id="currentDescriptorFieldId"
              @review-closed="handleReviewClosed"
            />
          </Field>
        </FieldSet>
      </div>
    </main>
    <div
      v-if="
        isClassificationStep ||
        isSingleSelectFieldStep ||
        currentDescriptorFieldId
      "
      class="flex flex-none flex-col gap-2 border-t border-border bg-background ps-4 pe-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]"
    >
      <template v-if="currentDescriptorFieldId">
        <Button
          v-if="descriptorPickCount > 0"
          ref="summaryButtonRef"
          aria-haspopup="dialog"
          class="h-auto min-h-12 w-full justify-between rounded-card border border-input bg-surface ps-3.5 pe-3.5 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
          @click="reviewOpen = true"
        >
          {{
            t("wizard.picker.selectedSummary", {
              count: descriptorPickCount,
            })
          }}
        </Button>
        <Button
          class="h-auto min-h-12 w-full rounded-card border border-primary bg-primary ps-4 pe-4 text-body font-semibold text-primary-foreground hover:bg-primary-hover"
          :pending-announcement="t('common.pending.loading')"
          @click="handleNext"
        >
          {{ t("common.actions.next") }}
        </Button>
      </template>
      <template v-else>
        <Button
          v-if="isClassificationStep && pruneNotice"
          class="h-auto min-h-12 w-full rounded-card border border-primary bg-primary ps-4 pe-4 text-body font-semibold text-primary-foreground hover:bg-primary-hover"
          :pending-announcement="t('common.pending.loading')"
          @click="handleNext"
        >
          {{ t("common.actions.next") }}
        </Button>
        <Button
          v-else-if="isSingleSelectFieldStep && selectedOptionId === null"
          ref="skipButtonRef"
          class="h-auto min-h-12 w-full rounded-card border border-input bg-surface ps-4 pe-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
          @click="handleSkip"
        >
          {{ t("common.actions.skip") }}
        </Button>
        <template v-else>
          <Button
            v-if="isSingleSelectFieldStep"
            class="h-auto min-h-11 self-end rounded-control border-0 bg-transparent ps-2 pe-2 text-body font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground"
            @click="handleClearAnswer"
          >
            {{ t("common.actions.clearAnswer") }}
          </Button>
          <p
            class="flex min-h-12 items-center justify-center text-center text-caption text-muted-foreground"
          >
            {{ t("wizard.dock.tapToContinue") }}
          </p>
        </template>
      </template>
    </div>
  </div>
</template>
