import { computed, reactive } from "vue"

export type WineStyleId = "still" | "sparkling" | "sweet" | "fortified"
export type WineColourId = "white" | "rose" | "red"

export function createTastingStore() {
  const state = reactive({
    session: {
      classification: {
        style: null as WineStyleId | null,
        colour: null as WineColourId | null,
      },
    },
  })

  const isClassificationComplete = computed(
    () =>
      state.session.classification.style !== null &&
      state.session.classification.colour !== null,
  )

  function reset() {
    state.session.classification.style = null
    state.session.classification.colour = null
  }

  function setStyle(style: WineStyleId | null) {
    state.session.classification.style = style
  }

  function setColour(colour: WineColourId | null) {
    state.session.classification.colour = colour
  }

  return { state, isClassificationComplete, reset, setStyle, setColour }
}

let store: ReturnType<typeof createTastingStore> | undefined

export function useTastingStore() {
  store ??= createTastingStore()
  return store
}
