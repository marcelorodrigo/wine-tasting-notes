<script setup lang="ts">
import { ToastRegion } from "@ui-sdk/vue/toast"
import { useI18n } from "vue-i18n"
import { RouterView } from "vue-router"

const { t } = useI18n()
</script>

<template>
  <div class="min-h-dvh">
    <ToastRegion
      :aria-label="t('common.toast.regionLabel')"
      :pending-announcement="t('common.pending.loading')"
    />
    <RouterView />
  </div>
</template>
