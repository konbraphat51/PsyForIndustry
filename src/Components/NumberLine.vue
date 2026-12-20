<!-- Generic SVG number line: one row per value, optional CI bands, a criterion line, and arrows for values outside the range. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { formatPercent } from '../Logic/Stage4';

/** One value drawn on its own row. */
export type NumberLineRow = { id: string; label: string; value: number; ciLow?: number; ciHigh?: number; showBand?: boolean; bandText?: string };

const props = withDefaults(
  defineProps<{
    min: number;
    max: number;
    ticks: number[];
    rows: NumberLineRow[];
    criterion: { value: number; label: string } | null;
    caption: string; // accessible name of the chart
    format?: (value: number) => string;
  }>(),
  { format: formatPercent },
);

const wrapper = ref<HTMLElement | null>(null);
const width = ref(400);
let observer: ResizeObserver | null = null;
onMounted(() => {
  if (!wrapper.value) return;
  width.value = wrapper.value.clientWidth || 400;
  observer = new ResizeObserver(([entry]) => (width.value = Math.max(240, Math.round(entry.contentRect.width))));
  observer.observe(wrapper.value);
});
onBeforeUnmount(() => observer?.disconnect());

const PAD = 14;
const TOP = 26; // room for the criterion label
const LANE = 44;
const BAND_NOTE = 14; // extra room under a row that has a band note

/** Maps a value to an x position, clamped to the drawing area. */
const toX = (v: number) => PAD + ((Math.min(props.max, Math.max(props.min, v)) - props.min) / (props.max - props.min)) * (width.value - PAD * 2);

const lanes = computed(() => {
  let y = TOP;
  return props.rows.map((r) => {
    const top = y;
    const hasNote = Boolean(r.showBand && r.bandText);
    y += LANE + (hasNote ? BAND_NOTE : 0);
    const side = r.value > props.max ? 'right' : r.value < props.min ? 'left' : 'in';
    const band = r.showBand && r.ciLow !== undefined && r.ciHigh !== undefined ? { x1: toX(r.ciLow), x2: toX(r.ciHigh) } : null;
    return { ...r, top, lineY: top + 28, side, x: toX(r.value), band, hasNote };
  });
});
const axisY = computed(() => (lanes.value.length ? lanes.value[lanes.value.length - 1].top + LANE + (lanes.value[lanes.value.length - 1].hasNote ? BAND_NOTE : 0) : TOP) + 4);
const height = computed(() => axisY.value + 24);
const criterionX = computed(() => (props.criterion ? toX(props.criterion.value) : 0));
// Keep the criterion label inside the drawing, whatever the value.
const criterionAnchor = computed(() => (criterionX.value < width.value * 0.25 ? 'start' : criterionX.value > width.value * 0.75 ? 'end' : 'middle'));
</script>

<template>
  <figure ref="wrapper" class="numberline">
    <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="caption">
      <!-- rows -->
      <g v-for="l in lanes" :key="l.id">
        <text :x="PAD" :y="l.top + 12" class="label">
          {{ l.label }}
          <tspan v-if="l.side === 'in'" dx="8" class="value">{{ format(l.value) }}</tspan>
        </text>
        <line :x1="PAD" :x2="width - PAD" :y1="l.lineY" :y2="l.lineY" class="track" />
        <rect v-if="l.band" :x="l.band.x1" :y="l.lineY - 6" :width="Math.max(2, l.band.x2 - l.band.x1)" height="12" class="band" />
        <text v-if="l.hasNote && l.band" :x="Math.min(l.band.x1, width - PAD - 150)" :y="l.lineY + 22" class="note">{{ l.bandText }}</text>
        <circle v-if="l.side === 'in'" :cx="l.x" :cy="l.lineY" r="6" class="dot" />
        <template v-else-if="l.side === 'right'">
          <polygon :points="`${width - PAD + 6},${l.lineY} ${width - PAD - 8},${l.lineY - 7} ${width - PAD - 8},${l.lineY + 7}`" class="arrow" />
          <text :x="width - PAD" :y="l.top + 12" text-anchor="end" class="value">→ {{ format(l.value) }}</text>
        </template>
        <template v-else>
          <polygon :points="`${PAD - 6},${l.lineY} ${PAD + 8},${l.lineY - 7} ${PAD + 8},${l.lineY + 7}`" class="arrow" />
          <text :x="width - PAD" :y="l.top + 12" text-anchor="end" class="value">← {{ format(l.value) }}</text>
        </template>
      </g>
      <!-- criterion -->
      <g v-if="criterion">
        <line :x1="criterionX" :x2="criterionX" :y1="TOP - 8" :y2="axisY" class="criterion" />
        <text :x="criterionX" :y="TOP - 12" :text-anchor="criterionAnchor" class="criterion-label">{{ criterion.label }}</text>
      </g>
      <!-- axis -->
      <line :x1="PAD" :x2="width - PAD" :y1="axisY" :y2="axisY" class="axis" />
      <g v-for="tk in ticks" :key="tk">
        <line :x1="toX(tk)" :x2="toX(tk)" :y1="axisY" :y2="axisY + 5" class="axis" />
        <text :x="toX(tk)" :y="axisY + 18" text-anchor="middle" class="tick">{{ format(tk) }}</text>
      </g>
    </svg>
    <ul class="sr-only">
      <li v-if="criterion">{{ criterion.label }}</li>
      <li v-for="r in rows" :key="r.id">
        {{ r.label }}: {{ format(r.value) }}<template v-if="r.bandText"> ({{ r.bandText }})</template>
      </li>
    </ul>
  </figure>
</template>

<style scoped>
.numberline {
  margin: 8px 0;
  width: 100%;
}
svg {
  display: block;
  overflow: visible;
}
.label {
  font-size: 13px;
  fill: var(--text);
}
.value {
  font-size: 13px;
  font-weight: 700;
  fill: var(--text);
}
.note,
.tick {
  font-size: 11px;
  fill: var(--muted);
}
.track {
  stroke: #d5dbe3;
  stroke-width: 2;
}
.band {
  fill: #b9cdf0;
  stroke: var(--primary);
  stroke-width: 1;
}
.dot,
.arrow {
  fill: var(--primary);
}
.criterion {
  stroke: var(--ng);
  stroke-width: 2;
  stroke-dasharray: 5 4;
}
.criterion-label {
  font-size: 12px;
  font-weight: 700;
  fill: var(--ng);
}
.axis {
  stroke: var(--muted);
}
</style>
