<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { useI18n } from "vue-i18n"
import { useRouter } from "vue-router"
import { useTastingStore } from "@/stores/tastingSession"

const { t } = useI18n()
const router = useRouter()
const store = useTastingStore()

async function startTasting() {
  store.reset()
  await router.replace({ name: "tasting" })
}
</script>

<template>
  <main>
    <h1>{{ t("home.wordmark") }}</h1>
    <Button
      class="h-auto min-h-12"
      :pending-announcement="t('common.pending.loading')"
      @click="startTasting"
    >
      {{ t("home.hero.primaryCta") }}
    </Button>
  </main>
</template>
