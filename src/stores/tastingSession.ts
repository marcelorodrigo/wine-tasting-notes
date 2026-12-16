import { computed, reactive } from "vue"
import { fieldsById } from "@/data/fields"
import type { FieldDefinition } from "@/data/fields"
import { getProgressModel } from "@/domain/progress"
import * as sessionRules from "@/domain/session"
import type {
  DescriptorFieldId,
  DescriptorId,
  FieldId,
  PruneSummary,
  SingleSelectFieldId,
  StepId,
  WineColourId,
  WineStyleId,
} from "@/domain/types"
import {
  getVisibleSteps,
  isSameAsNoseAvailable as domainSameAsNoseAvailable,
} from "@/domain/visibility"

export type StepNavigationOutcome = "step" | "results" | "home"

interface TastingStoreState {
  session: ReturnType<typeof sessionRules.createEmptySession>
  step: StepId
  direction: "forward" | "back"
  pruneNotice: PruneSummary | null
}

function hasClearedAnswers(summary: PruneSummary): boolean {
  return (
    summary.clearedColour ||
    summary.clearedTannin ||
    summary.removedAromaPicks > 0 ||
    summary.removedFlavourPicks > 0
  )
}

function isClassificationStep(step: StepId): boolean {
  return step === "classification.style" || step === "classification.colour"
}

export function createTastingStore() {
  const state = reactive<TastingStoreState>({
    session: sessionRules.createEmptySession(),
    step: "classification.style",
    direction: "forward",
    pruneNotice: null,
  })

  const isClassificationComplete = computed(
    () =>
      state.session.classification.style !== null &&
      state.session.classification.colour !== null,
  )

  const visibleSteps = computed(() => getVisibleSteps(state.session))

  const currentField = computed<FieldDefinition | null>(() =>
    isClassificationStep(state.step)
      ? null
      : (fieldsById[state.step as FieldId] ?? null),
  )

  const progressModel = computed(() =>
    getProgressModel(state.session.classification, state.step),
  )

  const isSameAsNoseAvailable = computed(() =>
    domainSameAsNoseAvailable(state.session),
  )

  function reset() {
    state.session = sessionRules.createEmptySession()
    state.step = "classification.style"
    state.direction = "forward"
    state.pruneNotice = null
  }

  function setStyle(style: WineStyleId) {
    state.session = sessionRules.applyStyleChange(state.session, style)
    state.pruneNotice = null
  }

  function setColour(colour: WineColourId): PruneSummary {
    const { session, pruneSummary } = sessionRules.applyColourChange(
      state.session,
      colour,
    )
    state.session = session
    state.pruneNotice = hasClearedAnswers(pruneSummary) ? pruneSummary : null
    return pruneSummary
  }

  function answerSingle(fieldId: SingleSelectFieldId, optionId: string | null) {
    state.session = sessionRules.answerSingle(state.session, fieldId, optionId)
  }

  function clearAnswer(fieldId: FieldId) {
    state.session = sessionRules.clearAnswer(state.session, fieldId)
  }

  function setDescriptors(
    fieldId: DescriptorFieldId,
    descriptorIds: readonly DescriptorId[],
  ) {
    state.session = sessionRules.setDescriptors(
      state.session,
      fieldId,
      descriptorIds,
    )
  }

  function toggleDescriptor(fieldId: DescriptorFieldId, id: DescriptorId) {
    state.session = sessionRules.toggleDescriptor(state.session, fieldId, id)
  }

  function applySameAsNose(): number {
    const result = sessionRules.applySameAsNose(state.session)
    state.session = result.session
    return result.copiedCount
  }

  function clearPruneNotice() {
    state.pruneNotice = null
  }

  function nextStep(): StepNavigationOutcome {
    const steps = visibleSteps.value
    const index = steps.indexOf(state.step)
    state.direction = "forward"
    state.pruneNotice = null
    if (index < 0) {
      state.step = steps[0]
      return "step"
    }
    const next = steps[index + 1]
    if (!next) return "results"
    state.step = next
    return "step"
  }

  function previousStep(): StepNavigationOutcome {
    const steps = visibleSteps.value
    const index = steps.indexOf(state.step)
    state.direction = "back"
    state.pruneNotice = null
    if (index <= 0) return "home"
    state.step = steps[index - 1]
    return "step"
  }

  return {
    state,
    isClassificationComplete,
    visibleSteps,
    currentField,
    progressModel,
    isSameAsNoseAvailable,
    reset,
    setStyle,
    setColour,
    answerSingle,
    clearAnswer,
    setDescriptors,
    toggleDescriptor,
    applySameAsNose,
    clearPruneNotice,
    nextStep,
    previousStep,
  }
}

let store: ReturnType<typeof createTastingStore> | undefined

export function useTastingStore() {
  store ??= createTastingStore()
  return store
}
