<!-- Waterfall chart of the five parts that add up to the estimate, with a one-line meaning for each part. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { EffectId } from '../../Stage4/Dataset.ts';
import type { Breakdown } from '../../Stage4/Plan.ts';
import { formatValue } from './Stage4Format';
import { useElementWidth } from './UseElementWidth';
import { t } from '../../I18n/Translate';

const props = defineProps<{ breakdown: Breakdown; estimate: number; effect: EffectId }>();
const { element, width } = useElementWidth();

const PARTS = ['trueEffect', 'targetShift', 'venueShift', 'comparisonBias', 'chance'] as const;
const ROW = 50;
const BAR = 16;
const PAD = 12;

type Row = { key: string; label: string; value: number; from: number; to: number; total: boolean };

/** One bar per part, starting where the previous one ended, then the total from zero. */
const rows = computed<Row[]>(() => {
  let start = 0;
  const list: Row[] = PARTS.map((part) => {
    const value = props.breakdown[part];
    const row = { key: part, label: t(`stage4.part.${part}`), value, from: start, to: start + value, total: false };
    start += value;
    return row;
  });
  list.push({ key: 'total', label: t('stage4.part.total'), value: props.estimate, from: 0, to: props.estimate, total: true });
  return list;
});

/** Horizontal scale covering zero and every bar end. */
const x = computed(() => {
  const points = rows.value.flatMap((r) => [r.from, r.to]);
  let lo = Math.min(0, ...points);
  let hi = Math.max(0, ...points);
  const pad = (hi - lo || 1) * 0.05;
  lo -= pad;
  hi += pad;
  return (v: number) => PAD + ((v - lo) / (hi - lo)) * (width.value - 2 * PAD);
});
const height = computed(() => rows.value.length * ROW + 8);
</script>

<template>
  <div ref="element" class="waterfall">
    <p class="equation">{{ t('stage4.part.equation') }}</p>
    <svg :width="width" :height="height" role="img" :aria-label="t('stage4.part.aria')">
      <g v-for="(r, i) in rows" :key="r.key" :transform="`translate(0, ${i * ROW})`">
        <line :x1="x(0)" :x2="x(0)" y1="20" :y2="ROW" stroke="#5b6676" stroke-width="1" />
        <text :x="PAD" y="16" font-size="13" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" :font-weight="r.total ? 700 : 400" fill="#1c2430">{{ r.label }}{{ t('punct.colon') }}{{ formatValue(r.value, effect) }}</text>
        <rect :x="Math.min(x(r.from), x(r.to))" y="24" :width="Math.max(2, Math.abs(x(r.to) - x(r.from)))" :height="BAR" :fill="r.total ? '#1c2430' : r.value >= 0 ? '#1f5fbf' : '#fff'" :stroke="r.total ? '#1c2430' : '#1f5fbf'" stroke-width="2" />
        <line v-if="i < rows.length - 2" :x1="x(r.to)" :x2="x(r.to)" :y1="24 + BAR" :y2="ROW + 24" stroke="#5b6676" stroke-dasharray="3 3" />
      </g>
    </svg>
    <p class="muted legend">{{ t('stage4.part.legend') }}</p>
    <dl class="meanings">
      <template v-for="part in ['targetShift', 'venueShift', 'comparisonBias', 'chance'] as const" :key="part">
        <dt>{{ t(`stage4.part.${part}`) }}</dt>
        <dd>{{ t(`stage4.part.${part}.meaning`) }}</dd>
      </template>
    </dl>
  </div>
</template>

<style scoped>
.waterfall {
  width: 100%;
}
svg {
  display: block;
}
.legend {
  margin: 0 0 8px;
}
.equation {
  font-weight: 700;
  margin: 0 0 8px;
}
.meanings {
  margin: 0;
}
.meanings dt {
  font-weight: 700;
  margin-top: 6px;
}
.meanings dd {
  margin: 0 0 0 1em;
}
</style>
