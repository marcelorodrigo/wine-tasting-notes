<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { useI18n } from "vue-i18n"
import StartOverDialog from "@/components/StartOverDialog.vue"
import ThemeToggle from "@/components/ThemeToggle.vue"
import WizardProgress from "@/components/WizardProgress.vue"
import type { ProgressModel } from "@/domain/progress"

defineProps<{ progress: ProgressModel }>()

const emit = defineEmits<{ back: []; startOver: []; startOverClosed: [] }>()
const { t } = useI18n()
</script>

<template>
  <header
    class="flex-none border-b border-border bg-background pt-[env(safe-area-inset-top)]"
  >
    <div class="flex h-14 items-center gap-1 ps-4 pe-4">
      <Button
        class="size-11 min-h-11 shrink-0 rounded-full border-0 bg-transparent p-0 text-foreground hover:bg-transparent"
        :aria-label="t('common.actions.back')"
        :pending-announcement="t('common.pending.loading')"
        @click="emit('back')"
      >
        <svg
          class="size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </Button>
      <div class="flex-1" aria-hidden="true" />
      <StartOverDialog
        @confirm="emit('startOver')"
        @closed="emit('startOverClosed')"
      />
      <ThemeToggle />
    </div>
    <div class="ps-5 pe-5 pt-2 pb-5">
      <WizardProgress :model="progress" />
    </div>
  </header>
</template>
