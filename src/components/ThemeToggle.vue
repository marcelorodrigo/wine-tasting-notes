<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { usePreference } from "@ui-sdk/vue/preferences"
import { computed } from "vue"
import { useI18n } from "vue-i18n"
import { colorScheme } from "@/theme"

const { t } = useI18n()
const scheme = usePreference(colorScheme)
const isDark = computed(() => scheme.value.resolved === "dark")
const label = computed(() =>
  isDark.value
    ? t("common.theme.switchToLight")
    : t("common.theme.switchToDark"),
)

function toggle(event: MouseEvent) {
  colorScheme.set(isDark.value ? "light" : "dark", {
    reason: "toggle-press",
    event,
  })
}
</script>

<template>
  <Button
    class="size-11 min-h-11 rounded-full border border-border bg-surface p-0 text-foreground hover:border-input"
    :aria-label="label"
    :pending-announcement="t('common.pending.loading')"
    @click="toggle"
  >
    <svg
      v-if="isDark"
      class="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"
      />
    </svg>
    <svg
      v-else
      class="size-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20.9 13.4A8.5 8.5 0 1 1 10.6 3.1a7 7 0 0 0 10.3 10.3Z" />
    </svg>
  </Button>
</template>
