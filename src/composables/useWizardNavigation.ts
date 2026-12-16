import { nextTick, type Ref } from "vue"
import { useRouter } from "vue-router"
import type { StepId } from "@/domain/types"
import { useTastingStore } from "@/stores/tastingSession"
import type { StepNavigationOutcome } from "@/stores/tastingSession"

export function useWizardNavigation(scrollContainer: Ref<HTMLElement | null>) {
  const router = useRouter()
  const store = useTastingStore()
  const scrollPositions = new Map<StepId, number>()

  function rememberScroll(step: StepId) {
    const element = scrollContainer.value
    if (element) scrollPositions.set(step, element.scrollTop)
  }

  async function scrollTo(top: number) {
    await nextTick()
    const element = scrollContainer.value
    if (element) element.scrollTop = top
  }

  async function next(): Promise<StepNavigationOutcome> {
    rememberScroll(store.state.step)
    const outcome = store.nextStep()
    if (outcome === "results") {
      await router.replace({ name: "results" })
      return outcome
    }
    await scrollTo(0)
    return outcome
  }

  async function back(): Promise<StepNavigationOutcome> {
    rememberScroll(store.state.step)
    const outcome = store.previousStep()
    if (outcome === "home") {
      await router.replace({ name: "home" })
      return outcome
    }
    await scrollTo(scrollPositions.get(store.state.step) ?? 0)
    return outcome
  }

  async function restart() {
    store.reset()
    scrollPositions.clear()
    await router.replace({ name: "tasting" })
    await scrollTo(0)
  }

  return { next, back, restart }
}
