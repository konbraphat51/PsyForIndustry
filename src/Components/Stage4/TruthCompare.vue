<!-- Two horizontal bars, your result and the true effect, from a shared zero line; numbers are written on the bars so colour is not the only cue. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { EffectId } from '../../Stage4/Dataset.ts';
import { CLOSE_RATIO } from '../../Stage4/Plan.ts';
import { formatValue } from './Stage4Format';
import { useElementWidth } from './UseElementWidth';
import { t } from '../../I18n/Translate';

const props = defineProps<{ estimate: number; truth: number; effect: EffectId }>();

const { element, width } = useElementWidth();
const PAD = 12;
const BAR_H = 26;
const LABEL_H = 18;
const ROW_H = LABEL_H + BAR_H + 10;

/** Pixel mapping that keeps zero inside the chart and both values visible. */
const scale = computed(() => {
  const lo = Math.min(0, props.estimate, props.truth);
  const hi = Math.max(0, props.estimate, props.truth);
  const span = hi - lo || 1;
  return { x: (v: number) => PAD + ((v - lo) / span) * (width.value - 2 * PAD) };
});

const rows = computed(() => [
  { key: 'yours' as const, value: props.estimate, filled: true },
  { key: 'truth' as const, value: props.truth, filled: false },
]);

const gap = computed(() => props.estimate - props.truth);
/** Which sentence describes the gap: close, opposite sign, larger or smaller. */
const verdictKey = computed(() => {
  if (Math.abs(gap.value) < CLOSE_RATIO * Math.abs(props.truth)) return 'stage4.cmp.close';
  if (props.estimate * props.truth < 0) return 'stage4.cmp.opposite';
  return Math.abs(props.estimate) > Math.abs(props.truth) ? 'stage4.cmp.higher' : 'stage4.cmp.lower';
});
</script>

<template>
  <div ref="element">
    <svg :width="width" :height="rows.length * ROW_H + 6" class="chart" role="img" :aria-label="t('stage4.cmp.aria')">
      <g v-for="(r, i) in rows" :key="r.key" :transform="`translate(0 ${i * ROW_H})`">
        <text :x="PAD" :y="LABEL_H - 5" class="lbl">{{ t(r.key === 'yours' ? 'stage4.cmp.yours' : 'stage4.cmp.truth') }}{{ t('punct.colon') }}{{ formatValue(r.value, effect) }}</text>
        <rect :x="Math.min(scale.x(0), scale.x(r.value))" :y="LABEL_H" :width="Math.max(2, Math.abs(scale.x(r.value) - scale.x(0)))" :height="BAR_H" :class="r.filled ? 'bar-yours' : 'bar-truth'" />
        <line :x1="scale.x(0)" :x2="scale.x(0)" :y1="LABEL_H - 3" :y2="LABEL_H + BAR_H + 3" class="zero" />
      </g>
    </svg>
    <p class="gap">
      <strong>{{ t('stage4.cmp.gap', { gap: formatValue(Math.abs(gap), effect, false) }) }}</strong><br />{{ t(verdictKey) }}
    </p>
  </div>
</template>

<style scoped>
.chart {
  display: block;
}
.lbl {
  font-size: 14px;
  fill: var(--text, #1d2433);
}
.bar-yours {
  fill: var(--primary, #2457c5);
}
.bar-truth {
  fill: #fff;
  stroke: var(--primary, #2457c5);
  stroke-width: 2;
  stroke-dasharray: 5 3;
}
.zero {
  stroke: var(--text, #1d2433);
  stroke-width: 1.5;
}
.gap {
  margin: 6px 0 0;
}
</style>
