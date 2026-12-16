<script setup lang="ts">
import { useI18n } from "vue-i18n"

const { t } = useI18n()
</script>

<template>
  <p class="mx-auto max-w-3xl text-center text-caption text-muted-foreground">
    {{ t("legal.disclaimer") }}
  </p>
</template>
