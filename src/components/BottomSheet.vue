<script setup lang="ts">
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
} from "@ui-sdk/vue/dialog"
import { computed } from "vue"
import { useI18n } from "vue-i18n"

const props = withDefaults(
  defineProps<{
    open: boolean
    maxHeightClass?: string
  }>(),
  { maxHeightClass: "max-h-[92dvh]" },
)

const emit = defineEmits<{ "update:open": [open: boolean]; closed: [] }>()

const { t } = useI18n()

const openModel = computed({
  get: () => props.open,
  set: (value: boolean) => emit("update:open", value),
})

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
    presentation="auto"
    :pending-announcement="t('common.pending.loading')"
    @open-change-complete="onOpenChangeComplete"
  >
    <DialogBackdrop
      class="scrim-fade-in"
      @pointerdown="onBackdropPointerDown"
    />
    <DialogContent
      class="sheet-slide-up fixed inset-x-0 bottom-0 top-auto z-50 m-0 flex w-full max-w-none flex-col gap-0 overflow-hidden rounded-t-overlay rounded-b-none border border-b-0 border-border bg-surface p-0 pt-[env(safe-area-inset-top)] text-foreground shadow-sheet"
      :class="maxHeightClass"
    >
      <div
        class="sticky top-0 z-10 flex flex-none items-start justify-between gap-3 bg-surface px-4 pt-3"
      >
        <div class="min-w-0">
          <slot name="header" />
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
      <slot />
    </DialogContent>
  </Dialog>
</template>
