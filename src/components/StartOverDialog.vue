<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/vue/alert-dialog"
import { ref } from "vue"
import { useI18n } from "vue-i18n"

const emit = defineEmits<{ confirm: [] }>()
const { t } = useI18n()
const open = ref(false)

function onChange(nextOpen: boolean, details: { returnValue?: string }) {
  open.value = nextOpen
  if (!nextOpen && details.returnValue === "confirm") {
    emit("confirm")
  }
}
</script>

<template>
  <AlertDialog
    v-model:open="open"
    :pending-announcement="t('common.pending.loading')"
    @open-change="onChange"
  >
    <AlertDialogTrigger
      class="h-auto min-h-11 rounded-control border-0 bg-transparent px-2 text-body font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground"
    >
      {{ t("common.actions.startOver") }}
    </AlertDialogTrigger>
    <AlertDialogBackdrop @pointerdown="open = false" />
    <AlertDialogContent
      class="max-w-[300px] rounded-overlay border border-border bg-surface p-[18px] shadow-pop"
    >
      <AlertDialogTitle
        class="font-display text-subtitle font-semibold text-foreground"
      >
        {{ t("wizard.dialog.startOver.title") }}
      </AlertDialogTitle>
      <AlertDialogDescription class="text-body text-muted-foreground">
        {{ t("wizard.dialog.startOver.body") }}
      </AlertDialogDescription>
      <div class="grid grid-cols-2 gap-2">
        <AlertDialogClose
          class="h-auto min-h-11 rounded-card border border-input bg-surface px-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
        >
          {{ t("common.actions.cancel") }}
        </AlertDialogClose>
        <AlertDialogClose
          value="confirm"
          data-variant="solid"
          class="h-auto min-h-11 rounded-card border border-primary bg-primary px-4 text-body font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          {{ t("common.actions.startOver") }}
        </AlertDialogClose>
      </div>
    </AlertDialogContent>
  </AlertDialog>
</template>
