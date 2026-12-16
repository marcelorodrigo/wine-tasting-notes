<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { nextTick, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
import { useRouter } from "vue-router"
import LegalDisclaimer from "@/components/LegalDisclaimer.vue"
import NoteCard from "@/components/NoteCard.vue"
import StartOverDialog from "@/components/StartOverDialog.vue"
import ThemeToggle from "@/components/ThemeToggle.vue"
import { useNoteActions } from "@/composables/useNoteActions"
import { lexicon } from "@/data/lexicon"
import { formatTastingNoteMarkdown, tastingNoteFilename } from "@/domain/export"
import { defaultProfile } from "@/domain/profile"
import type { MessageTranslator } from "@/domain/types"
import { useTastingStore } from "@/stores/tastingSession"

const { t, locale } = useI18n()
const router = useRouter()
const store = useTastingStore()
const headingRef = ref<HTMLElement | null>(null)

const noteTranslator: MessageTranslator = (key, params) => t(key, params ?? {})

const noteDocument = defaultProfile.generate({
  session: store.state.session,
  lexicon,
  t: noteTranslator,
  locale: locale.value,
})
const markdown = formatTastingNoteMarkdown(noteDocument)
const filename = tastingNoteFilename(store.state.session)

const { canShare, copy, download, share } = useNoteActions(markdown, filename)

const isClassificationOnly = noteDocument.sections.length === 0

async function editAnswers() {
  store.state.step = "conclusions.qualityLevel"
  await router.replace({ name: "tasting" })
}

async function startOver() {
  store.reset()
  await router.replace({ name: "tasting" })
}

onMounted(async () => {
  await nextTick()
  headingRef.value?.focus({ preventScroll: true })
})
</script>

<template>
  <div class="min-h-dvh">
    <header
      class="mx-auto flex max-w-[40rem] items-center justify-end gap-4 px-4 pt-[env(safe-area-inset-top)] py-4 sm:px-6"
    >
      <ThemeToggle />
    </header>
    <main class="mx-auto max-w-[40rem] px-4 sm:px-6">
      <h1
        ref="headingRef"
        tabindex="-1"
        class="font-display text-title font-semibold tracking-[-0.01em] text-foreground"
      >
        {{ t("wizard.results.heading") }}
      </h1>
      <div class="mt-4">
        <NoteCard :note="noteDocument" />
      </div>
      <p
        v-if="isClassificationOnly"
        class="mt-3 text-caption text-muted-foreground"
      >
        {{ t("wizard.results.classificationOnly") }}
      </p>
      <div class="mt-6 flex flex-col gap-2">
        <Button
          class="h-auto min-h-12 w-full rounded-card border border-primary bg-primary ps-4 pe-4 text-body font-semibold text-primary-foreground hover:bg-primary-hover"
          :pending-announcement="t('common.pending.copy')"
          @click="copy"
        >
          {{ t("common.actions.copy") }}
        </Button>
        <div
          class="grid gap-2"
          :class="canShare ? 'grid-cols-2' : 'grid-cols-1'"
        >
          <Button
            class="h-auto min-h-12 w-full rounded-card border border-input bg-surface ps-4 pe-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
            :pending-announcement="t('common.pending.download')"
            @click="download"
          >
            {{ t("common.actions.download") }}
          </Button>
          <Button
            v-if="canShare"
            class="h-auto min-h-12 w-full rounded-card border border-input bg-surface ps-4 pe-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
            :pending-announcement="t('common.pending.share')"
            @click="share"
          >
            {{ t("common.actions.share") }}
          </Button>
        </div>
        <div class="flex items-center justify-between">
          <Button
            class="h-auto min-h-11 rounded-control border-0 bg-transparent px-2 text-body font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground"
            @click="editAnswers"
          >
            {{ t("common.actions.editAnswers") }}
          </Button>
          <StartOverDialog @confirm="startOver" />
        </div>
      </div>
    </main>
    <footer class="px-4 pt-8 pb-10 sm:px-6">
      <LegalDisclaimer />
    </footer>
  </div>
</template>
