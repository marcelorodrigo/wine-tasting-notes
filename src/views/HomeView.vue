<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { useI18n } from "vue-i18n"
import { useRouter } from "vue-router"
import LegalDisclaimer from "@/components/LegalDisclaimer.vue"
import ThemeToggle from "@/components/ThemeToggle.vue"
import { useTastingStore } from "@/stores/tastingSession"

const { t } = useI18n()
const router = useRouter()
const store = useTastingStore()

const steps = [
  { id: "appearance", number: 1 },
  { id: "nose", number: 2 },
  { id: "palate", number: 3 },
  { id: "conclusions", number: 4 },
] as const

const features = ["oneQuestion", "structuredNote", "private"] as const

const exampleSections = ["appearance", "nose", "palate", "conclusions"] as const

async function startTasting() {
  store.reset()
  await router.replace({ name: "tasting" })
}

function scrollToHowItWorks() {
  document.getElementById("how-it-works")?.scrollIntoView?.()
}
</script>

<template>
  <div>
    <header
      class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6"
    >
      <p class="font-display text-subtitle font-semibold text-foreground">
        {{ t("home.wordmark") }}
      </p>
      <ThemeToggle />
    </header>

    <main>
      <section class="relative overflow-hidden px-4 pb-16 sm:px-6 sm:pb-24">
        <div
          class="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            class="animate-blob-float absolute -start-24 -top-24 size-80 rounded-full bg-[rgb(251_113_133/0.20)] blur-[100px] dark:bg-[rgb(244_63_94/0.10)]"
          />
          <div
            class="animate-blob-float-reverse absolute -end-20 top-10 size-72 rounded-full bg-[rgb(252_211_77/0.20)] blur-[100px] dark:bg-[rgb(245_158_11/0.08)]"
          />
          <div
            class="animate-blob-float absolute start-1/3 bottom-0 size-64 rounded-full bg-[rgb(251_113_133/0.12)] blur-[100px] dark:bg-[rgb(244_63_94/0.06)]"
          />
        </div>

        <div
          class="relative mx-auto flex max-w-6xl flex-col items-center pt-10 text-center sm:pt-16"
        >
          <i18n-t
            keypath="home.hero.title"
            tag="h1"
            class="font-display text-display font-bold tracking-[-0.02em] text-foreground"
          >
            <template #accent>
              <span class="gradient-accent">{{ t("home.hero.accent") }}</span>
            </template>
          </i18n-t>
          <p class="mx-auto mt-5 max-w-2xl text-lead text-muted-foreground">
            {{ t("home.hero.lead") }}
          </p>
          <div
            class="mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:justify-center"
          >
            <Button
              class="h-auto min-h-12 w-full rounded-card border border-primary bg-primary px-4 text-body font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
              :pending-announcement="t('common.pending.loading')"
              @click="startTasting"
            >
              {{ t("home.hero.primaryCta") }}
            </Button>
            <a
              href="#how-it-works"
              class="inline-flex min-h-11 items-center justify-center rounded-control px-4 text-body font-semibold text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
              @click.prevent="scrollToHowItWorks"
            >
              {{ t("home.hero.secondaryCta") }}
            </a>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-title"
        class="px-4 py-16 sm:px-6 sm:py-24"
      >
        <div class="mx-auto max-w-6xl">
          <p
            class="text-caption font-bold uppercase tracking-eyebrow text-primary"
          >
            {{ t("home.steps.eyebrow") }}
          </p>
          <h2
            id="how-it-works-title"
            class="mt-3 font-display text-heading font-semibold tracking-[-0.02em] text-foreground"
          >
            {{ t("home.steps.title") }}
          </h2>
          <p class="mt-4 max-w-2xl text-lead text-muted-foreground">
            {{ t("home.steps.lead") }}
          </p>

          <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article
              v-for="step in steps"
              :key="step.id"
              class="rounded-card border border-border bg-surface p-5 hover:shadow-card"
            >
              <div class="flex items-center justify-between">
                <span
                  class="flex size-10 items-center justify-center rounded-control bg-primary/10 text-primary"
                >
                  <svg
                    v-if="step.id === 'appearance'"
                    class="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
                    />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <svg
                    v-else-if="step.id === 'nose'"
                    class="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 3c0 4 4 4 4 8s-4 4-4 8M14 5c0 3 3 3 3 6s-3 3-3 6"
                    />
                  </svg>
                  <svg
                    v-else-if="step.id === 'palate'"
                    class="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path d="M7 3h10l-1 8a4 4 0 0 1-8 0l-1-8ZM12 15v6M8 21h8" />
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
                    <path
                      d="m12 3 2.7 5.6 6.2.9-4.5 4.3 1.1 6.2L12 17.1 6.5 20l1.1-6.2L3.1 9.5l6.2-.9L12 3Z"
                    />
                  </svg>
                </span>
                <span
                  class="inline-flex size-7 items-center justify-center rounded-full bg-muted text-caption font-bold text-muted-foreground"
                >
                  {{ step.number }}
                </span>
              </div>
              <h3
                class="mt-4 font-display text-subtitle font-semibold text-foreground"
              >
                {{ t(`domain.sections.${step.id}`) }}
              </h3>
              <p class="mt-2 text-body text-muted-foreground">
                {{ t(`home.steps.${step.id}.description`) }}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section class="px-4 pb-16 sm:px-6 sm:pb-24">
        <div class="mx-auto max-w-6xl">
          <p
            class="text-caption font-bold uppercase tracking-eyebrow text-primary"
          >
            {{ t("home.features.eyebrow") }}
          </p>
          <h2
            class="mt-3 font-display text-heading font-semibold tracking-[-0.02em] text-foreground"
          >
            {{ t("home.features.title") }}
          </h2>

          <div class="mt-10 grid gap-6 md:grid-cols-3">
            <article v-for="feature in features" :key="feature">
              <h3
                class="font-display text-subtitle font-semibold text-foreground"
              >
                {{ t(`home.features.${feature}.title`) }}
              </h3>
              <p class="mt-2 text-body text-muted-foreground">
                {{ t(`home.features.${feature}.description`) }}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section class="px-4 pb-16 sm:px-6 sm:pb-24">
        <div class="mx-auto max-w-6xl">
          <article
            class="card-shimmer mx-auto w-full max-w-2xl rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
          >
            <p
              class="text-caption font-semibold uppercase tracking-eyebrow text-muted-foreground"
            >
              {{ t("home.example.label") }}
            </p>
            <h2
              class="mt-2 font-display text-subtitle font-semibold text-foreground"
            >
              {{ t("domain.styles.still") }} · {{ t("domain.colours.red") }}
            </h2>
            <div class="mt-5 space-y-4">
              <div v-for="section in exampleSections" :key="section">
                <h3
                  class="text-caption font-bold uppercase tracking-[0.08em] text-primary"
                >
                  {{ t(`note.sections.${section}`) }}
                </h3>
                <p
                  class="mt-1 text-body leading-[1.55] text-foreground sm:text-lead"
                >
                  {{ t(`home.example.${section}`) }}
                </p>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>

    <footer class="px-4 pb-10 sm:px-6">
      <LegalDisclaimer />
    </footer>
  </div>
</template>
