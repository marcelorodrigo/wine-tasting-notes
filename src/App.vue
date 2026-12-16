<script setup lang="ts">
import { Preferences, usePreference } from "@ui-sdk/vue/preferences"
import { ToastRegion } from "@ui-sdk/vue/toast"
import { watchEffect } from "vue"
import { useI18n } from "vue-i18n"
import { RouterView } from "vue-router"
import { colorScheme } from "@/theme"

const { t } = useI18n()
const scheme = usePreference(colorScheme)
const nonce =
  document
    .querySelector<HTMLMetaElement>('meta[property="csp-nonce"]')
    ?.getAttribute("nonce") ?? undefined

watchEffect(() => {
  document.documentElement.classList.toggle(
    "dark",
    scheme.value.resolved === "dark",
  )
})
</script>

<template>
  <Preferences :preferences="[colorScheme]" :nonce="nonce">
    <div class="min-h-dvh bg-background text-foreground">
      <ToastRegion
        :aria-label="t('common.toast.regionLabel')"
        :pending-announcement="t('common.pending.loading')"
      />
      <RouterView />
    </div>
  </Preferences>
</template>
