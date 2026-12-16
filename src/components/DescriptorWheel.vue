<script setup lang="ts">
import { computed, ref, useId } from "vue"
import { useI18n } from "vue-i18n"
import { categoryColor, clusterColor } from "@/components/clusterColors"
import { lexicon } from "@/data/lexicon"
import { isClusterSuggested, isClusterVisible } from "@/domain/visibility"
import type {
  ClusterDefinition,
  ClusterId,
  DescriptorId,
  SectionId,
  WineColourId,
  WineStyleId,
} from "@/domain/types"

const props = defineProps<{
  colour: WineColourId | null
  style: WineStyleId | null
  sectionId: SectionId
  picks: ReadonlySet<DescriptorId>
  activeClusterId?: ClusterId | null
}>()

const emit = defineEmits<{
  open: [cluster: ClusterDefinition, trigger: HTMLElement | null]
}>()

const { t } = useI18n()
const legendId = useId()
const hoveredId = ref<ClusterId | null>(null)
const focusedId = ref<ClusterId | null>(null)

const CX = 180
const CY = 180
const R_HUB = 44
const R_CAT_IN = 50
const R_CAT_OUT = 90
const R_CL_IN = 95
const R_CL_OUT = 170

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const
}

function arcPath(
  cx: number,
  cy: number,
  r1: number,
  r2: number,
  a1: number,
  a2: number,
): string {
  if (a2 - a1 < 0.01) return ""
  const [ox1, oy1] = polar(cx, cy, r2, a1)
  const [ox2, oy2] = polar(cx, cy, r2, a2)
  const [ix2, iy2] = polar(cx, cy, r1, a2)
  const [ix1, iy1] = polar(cx, cy, r1, a1)
  const large = a2 - a1 > 180 ? 1 : 0
  return (
    `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} ` +
    `A ${r2} ${r2} 0 ${large} 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} ` +
    `L ${ix2.toFixed(2)} ${iy2.toFixed(2)} ` +
    `A ${r1} ${r1} 0 ${large} 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`
  )
}

function labelRotation(mid: number): number {
  const normalised = ((mid % 360) + 360) % 360
  return normalised > 180 ? normalised - 270 : normalised - 90
}

const visibleCategories = computed(() =>
  lexicon.categories
    .map((category) => ({
      category,
      clusters: category.clusters.filter((cluster) =>
        isClusterVisible(cluster, props.colour),
      ),
    }))
    .filter((group) => group.clusters.length > 0),
)

const suggestedTags = computed(() =>
  visibleCategories.value.flatMap((group) =>
    group.clusters
      .filter((cluster) => isClusterSuggested(cluster, props.style))
      .map((cluster) => ({
        id: cluster.id,
        text: t("wizard.meta.eyebrow", {
          section: t(cluster.labelKey),
          field: t("wizard.picker.clusterSuggestion", {
            style: props.style ? t(`domain.styles.${props.style}`) : "",
          }),
        }),
      })),
  ),
)

const layout = computed(() => {
  const clusters = visibleCategories.value.flatMap((group) => group.clusters)
  const total = clusters.reduce(
    (sum, cluster) => sum + cluster.descriptors.length,
    0,
  )
  const minAngle = 15
  const minHitAngle = 23
  const pad = 1.2
  const remaining = 360 - clusters.length * minAngle
  let cursor = 0

  const wedges = clusters.map((cluster) => {
    const angle =
      minAngle + (cluster.descriptors.length / Math.max(total, 1)) * remaining
    const start = cursor + pad / 2
    const end = cursor + angle - pad / 2
    const mid = cursor + angle / 2
    cursor += angle
    const hitPad = Math.max(0, (minHitAngle - (end - start)) / 2)
    const label = t(cluster.labelKey)
    const [lx, ly] = polar(CX, CY, (R_CL_IN + R_CL_OUT) / 2, mid)
    const pickedCount = cluster.descriptors.filter((descriptor) =>
      props.picks.has(descriptor.id),
    ).length
    return {
      cluster,
      start,
      end,
      mid,
      lx,
      ly,
      label,
      pickedCount,
      path: arcPath(CX, CY, R_CL_IN, R_CL_OUT, start, end),
      hitPath: arcPath(CX, CY, R_CL_IN, R_CL_OUT, start - hitPad, end + hitPad),
      transform: `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${labelRotation(mid).toFixed(1)})`,
    }
  })

  const categories = visibleCategories.value.map((group) => {
    const groupWedges = wedges.filter(
      (wedge) => wedge.cluster.categoryId === group.category.id,
    )
    const start = groupWedges[0]?.start ?? 0
    const end = groupWedges.at(-1)?.end ?? 0
    const mid = (start + end) / 2
    const [lx, ly] = polar(CX, CY, (R_CAT_IN + R_CAT_OUT) / 2, mid)
    return {
      category: group.category,
      color: categoryColor(group.category.id),
      path: arcPath(CX, CY, R_CAT_IN, R_CAT_OUT, start + 0.4, end - 0.4),
      label: t(group.category.labelKey),
      transform: `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${labelRotation(mid).toFixed(1)})`,
    }
  })

  return { wedges, categories }
})

const activeId = computed(
  () => props.activeClusterId ?? hoveredId.value ?? focusedId.value,
)

const sectionLabel = computed(() => t(`domain.sections.${props.sectionId}`))

function activate(cluster: ClusterDefinition, event: Event) {
  const element = event.currentTarget as HTMLElement | null
  if (element && document.activeElement !== element) {
    element.focus?.({ preventScroll: true })
  }
  emit("open", cluster, element)
}

function onKeydown(cluster: ClusterDefinition, event: KeyboardEvent) {
  if (event.repeat) return
  event.preventDefault()
  activate(cluster, event)
}
</script>

<template>
  <div class="flex flex-col items-center">
    <fieldset class="m-0 w-full min-w-0 border-0 p-0">
      <legend :id="legendId" class="sr-only">{{ sectionLabel }}</legend>
      <svg
        viewBox="0 0 360 360"
        class="wheel mx-auto w-full min-w-[260px] max-w-[352px]"
        :aria-labelledby="legendId"
        data-wheel
      >
        <path
          v-for="category in layout.categories"
          :key="category.category.id"
          class="cat-ring"
          :style="{ '--c': category.color }"
          :d="category.path"
        />
        <text
          v-for="category in layout.categories"
          :key="`label-${category.category.id}`"
          class="cat-label"
          :transform="category.transform"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ category.label }}
        </text>
        <g
          v-for="wedge in layout.wedges"
          :key="wedge.cluster.id"
          class="wedge-group"
          :class="{
            'has-picks': wedge.pickedCount > 0,
            'is-active': activeId === wedge.cluster.id,
          }"
          role="button"
          tabindex="0"
          :aria-label="wedge.label"
          aria-haspopup="dialog"
          :aria-expanded="
            props.activeClusterId === wedge.cluster.id ? 'true' : 'false'
          "
          :data-cluster-id="wedge.cluster.id"
          :style="{ '--c': clusterColor(wedge.cluster.id) }"
          @click="activate(wedge.cluster, $event)"
          @keydown.enter="onKeydown(wedge.cluster, $event)"
          @keydown.space="onKeydown(wedge.cluster, $event)"
          @pointerenter="hoveredId = wedge.cluster.id"
          @pointerleave="
            hoveredId === wedge.cluster.id ? (hoveredId = null) : undefined
          "
          @focus="focusedId = wedge.cluster.id"
          @blur="
            focusedId === wedge.cluster.id ? (focusedId = null) : undefined
          "
        >
          <path class="wedge-hit" :d="wedge.hitPath" />
          <path class="wedge" :d="wedge.path" />
          <text
            class="wedge-label"
            :transform="wedge.transform"
            text-anchor="middle"
            dominant-baseline="central"
          >
            {{ wedge.label }}
          </text>
        </g>
        <circle :cx="CX" :cy="CY" :r="R_HUB" class="wheel-hub" />
        <text
          :x="CX"
          :y="CY - 7"
          class="hub-eyebrow"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ sectionLabel }}
        </text>
        <text
          :x="CX"
          :y="CY + 9"
          class="hub-count"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ t("wizard.picker.hubCount", { count: picks.size }) }}
        </text>
      </svg>
    </fieldset>
    <ul
      v-if="suggestedTags.length > 0"
      class="mt-2 flex flex-wrap justify-center gap-2"
      data-suggestion-tags
    >
      <li
        v-for="tag in suggestedTags"
        :key="tag.id"
        class="rounded-full border border-primary px-2 py-0.5 text-caption font-semibold text-primary"
      >
        {{ tag.text }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wheel {
  display: block;
  overflow: visible;
}

.wheel text {
  font-family: var(--ui-font-sans);
}

.wedge-group {
  cursor: pointer;
  outline: none;
}

.wedge-hit {
  fill: transparent;
  stroke: none;
}

.wedge {
  fill: var(--c);
  fill-opacity: var(--wedge-rest);
  stroke: var(--color-surface);
  stroke-width: 2.5;
  transition: fill-opacity 120ms ease;
}

.wedge-group.has-picks .wedge {
  fill-opacity: var(--wedge-picked);
}

.wedge-group.has-picks .wedge-label {
  font-weight: 800;
}

.wedge-group.is-active .wedge,
.wedge-group:hover .wedge {
  fill-opacity: var(--wedge-active);
  stroke: var(--ui-foreground);
  stroke-width: 3;
}

.wedge-group:focus-visible .wedge {
  stroke: var(--ui-foreground);
  stroke-width: 3.5;
}

.wedge-group:focus-visible {
  outline: 3px solid var(--ui-ring);
  outline-offset: 2px;
}

.cat-ring {
  fill: var(--c);
  fill-opacity: 0.17;
}

.cat-label {
  fill: var(--ui-foreground);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.02em;
  opacity: 0.78;
}

.wedge-label {
  fill: var(--ui-foreground);
  font-size: 11px;
  font-weight: 600;
  pointer-events: none;
}

.wheel-hub {
  fill: var(--ui-muted);
  stroke: var(--ui-border);
  stroke-width: 1;
}

.hub-eyebrow {
  fill: var(--ui-muted-foreground);
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.hub-count {
  fill: var(--ui-foreground);
  font-size: 12.5px;
  font-weight: 700;
}
</style>
