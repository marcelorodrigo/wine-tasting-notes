<script setup lang="ts">
import type { TastingNoteDocument } from "@/domain/types"

defineProps<{ note: TastingNoteDocument }>()
</script>

<template>
  <article
    class="select-text rounded-card border border-border bg-surface p-4 shadow-card sm:p-5"
  >
    <h2 class="font-display text-subtitle font-semibold text-foreground">
      {{ note.title }}
    </h2>
    <div v-if="note.sections.length > 0" class="mt-3 space-y-3">
      <section v-for="section in note.sections" :key="section.id">
        <h3
          class="text-caption font-bold tracking-[0.08em] text-primary uppercase"
        >
          {{ section.heading }}
        </h3>
        <p class="mt-1 text-body leading-[1.55] text-foreground sm:text-lead">
          {{ section.body }}
        </p>
      </section>
    </div>
  </article>
</template>
