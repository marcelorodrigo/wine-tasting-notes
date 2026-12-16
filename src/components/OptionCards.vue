<script lang="ts">
export interface OptionCardItem {
  id: string
  label: string
  cue?: string
  swatch?: string
}
</script>

<script setup lang="ts">
import { Radio, RadioGroup } from "@ui-sdk/vue/radio"

defineProps<{
  options: readonly OptionCardItem[]
  modelValue: string | null
  poppingOptionId?: string | null
}>()

const emit = defineEmits<{
  "update:modelValue": [value: string]
  activate: [value: string]
}>()

function onValueChange(value: string | null) {
  if (value !== null) emit("update:modelValue", value)
}

function onActivate(optionId: string, event: Event) {
  event.preventDefault()
  emit("update:modelValue", optionId)
  emit("activate", optionId)
}

function onKeydown(optionId: string, event: KeyboardEvent) {
  if (event.repeat) return
  if (event.key !== "Enter" && event.key !== " ") return
  onActivate(optionId, event)
}
</script>

<template>
  <RadioGroup
    :value="modelValue"
    class="flex flex-col gap-2"
    @value-change="onValueChange"
  >
    <Radio
      v-for="option in options"
      :key="option.id"
      :value="option.id"
      @click="onActivate(option.id, $event)"
      @keydown="onKeydown(option.id, $event)"
    >
      <template #render="{ props, state }">
        <button
          v-bind="props"
          type="button"
          :data-option="option.id"
          class="flex min-h-[52px] w-full items-start gap-[10px] rounded-card border ps-[14px] pe-[14px] py-3 text-start text-foreground transition-colors duration-150"
          :class="[
            state.checked
              ? 'border-primary bg-[color-mix(in_oklab,var(--ui-primary)_9%,var(--color-surface))] shadow-[inset_0_0_0_1px_var(--ui-primary)]'
              : 'border-border bg-surface hover:border-muted-foreground',
            poppingOptionId === option.id && state.checked ? 'choice-pop' : '',
          ]"
        >
          <span
            v-if="option.swatch"
            data-swatch
            aria-hidden="true"
            class="mt-px size-[18px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]"
            :style="{ backgroundColor: option.swatch }"
          />
          <span class="flex min-w-0 flex-col gap-0.5">
            <span class="text-body leading-[1.3] font-semibold">
              {{ option.label }}
            </span>
            <span
              v-if="option.cue"
              class="text-caption leading-[1.35] text-muted-foreground"
            >
              {{ option.cue }}
            </span>
          </span>
        </button>
      </template>
    </Radio>
  </RadioGroup>
</template>
