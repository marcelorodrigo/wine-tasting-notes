<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button"
import { computed, nextTick, ref, watch } from "vue"
import { useI18n } from "vue-i18n"
import ClusterSheet from "@/components/ClusterSheet.vue"
import DescriptorWheel from "@/components/DescriptorWheel.vue"
import ReviewPicksSheet from "@/components/ReviewPicksSheet.vue"
import type {
  ClusterDefinition,
  DescriptorFieldId,
  DescriptorId,
  SectionId,
} from "@/domain/types"
import { getDescriptorPicks } from "@/domain/session"
import { isSameAsNoseAvailable } from "@/domain/visibility"
import { useTastingStore } from "@/stores/tastingSession"

const props = defineProps<{
  fieldId: DescriptorFieldId
  reviewOpen: boolean
}>()

const emit = defineEmits<{
  "update:reviewOpen": [open: boolean]
  reviewClosed: []
}>()

const store = useTastingStore()
const { t } = useI18n()

const colour = computed(() => store.state.session.classification.colour)
const style = computed(() => store.state.session.classification.style)
const sectionId = computed(() => props.fieldId.split(".")[0] as SectionId)

const picks = computed<DescriptorId[]>(() =>
  getDescriptorPicks(store.state.session, props.fieldId),
)
const pickSet = computed(() => new Set(picks.value))

const clusterOpen = ref(false)
const activeCluster = ref<ClusterDefinition | null>(null)
const lastTrigger = ref<HTMLElement | null>(null)
const sameAsNoseAnnouncement = ref("")
const pickerRoot = ref<HTMLElement | null>(null)

const showSameAsNose = computed(
  () =>
    props.fieldId === "palate.flavourCharacteristics" &&
    isSameAsNoseAvailable(store.state.session),
)

function openCluster(cluster: ClusterDefinition, trigger: HTMLElement | null) {
  activeCluster.value = cluster
  lastTrigger.value = trigger
  clusterOpen.value = true
}

function onClusterClosed() {
  activeCluster.value = null
  lastTrigger.value?.focus?.({ preventScroll: true })
  lastTrigger.value = null
}

async function applySameAsNose() {
  const copiedCount = store.applySameAsNose()
  sameAsNoseAnnouncement.value = t("wizard.sameAsNose.copied", {
    count: copiedCount,
  })
  await nextTick()
  pickerRoot.value
    ?.querySelector<HTMLElement>("[data-cluster-id]")
    ?.focus({ preventScroll: true })
}

watch(
  () => props.fieldId,
  () => {
    sameAsNoseAnnouncement.value = ""
  },
)
</script>

<template>
  <div ref="pickerRoot" class="mt-1">
    <output
      class="sr-only"
      aria-live="polite"
      aria-atomic="true"
      data-same-as-nose-announcement
    >
      {{ sameAsNoseAnnouncement }}
    </output>
    <Button
      v-if="showSameAsNose"
      class="mb-3 h-auto min-h-11 w-full rounded-card border border-input bg-surface ps-4 pe-4 text-body font-semibold text-foreground hover:border-muted-foreground hover:bg-surface"
      @click="applySameAsNose"
    >
      <svg
        class="size-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h9" />
      </svg>
      {{ t("wizard.sameAsNose.label") }}
    </Button>
    <DescriptorWheel
      :colour="colour"
      :style="style"
      :section-id="sectionId"
      :picks="pickSet"
      :active-cluster-id="clusterOpen ? (activeCluster?.id ?? null) : null"
      @open="openCluster"
    />
    <ClusterSheet
      v-model:open="clusterOpen"
      :field-id="fieldId"
      :cluster="activeCluster"
      :style="style"
      @closed="onClusterClosed"
    />
    <ReviewPicksSheet
      :open="reviewOpen"
      :field-id="fieldId"
      @update:open="emit('update:reviewOpen', $event)"
      @closed="emit('reviewClosed')"
    />
  </div>
</template>
