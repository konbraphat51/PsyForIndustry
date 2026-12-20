<!-- Dot plot of the estimates from repeated runs of one plan; the latest run is marked and labelled. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { EffectId } from '../../Stage4/Dataset.ts';
import { formatValue } from './Stage4Format';
import { useElementWidth } from './UseElementWidth';
import { t } from '../../I18n/Translate';

const props = defineProps<{ values: number[]; effect: EffectId; truth: number | null }>();
const { element, width } = useElementWidth();

const PAD = 16;
const DOT = 6;
const AXIS_Y = 30;

/** Horizontal scale covering every dot, zero and the true effect (when shown). */
const scale = computed(() => {
  const points = [...props.values, 0, ...(props.truth === null ? [] : [props.truth])];
  let lo = Math.min(...points);
  let hi = Math.max(...points);
  const pad = (hi - lo || 1) * 0.08;
  lo -= pad;
  hi += pad;
  const w = width.value;
  return { lo, hi, x: (v: number) => PAD + ((v - lo) / (hi - lo)) * (w - 2 * PAD) };
});

/** Dots stacked upwards where they would overlap; the last one is the latest run. */
const dots = computed(() => {
  const placed: { x: number; level: number }[] = [];
  return props.values.map((v, i) => {
    const x = scale.value.x(v);
    let level = 0;
    while (placed.some((p) => p.level === level && Math.abs(p.x - x) < DOT * 2)) level++;
    placed.push({ x, level });
    return { x, level, latest: i === props.values.length - 1 };
  });
});
const maxLevel = computed(() => Math.max(0, ...dots.value.map((d) => d.level)));
const height = computed(() => AXIS_Y + 30 + (maxLevel.value + 1) * DOT * 2 + 24);
const baseY = computed(() => height.value - 26);
</script>

<template>
  <div ref="element" class="dotplot">
    <svg :width="width" :height="height" role="img" :aria-label="t('stage4.dots.aria', { n: values.length })">
      <!-- zero line -->
      <line :x1="scale.x(0)" :x2="scale.x(0)" :y1="AXIS_Y" :y2="baseY + 4" stroke="#5b6676" stroke-width="1" />
      <text :x="scale.x(0)" :y="baseY + 20" text-anchor="middle" font-size="12" fill="#5b6676">0</text>
      <!-- true effect -->
      <template v-if="truth !== null">
        <line :x1="scale.x(truth)" :x2="scale.x(truth)" :y1="AXIS_Y - 4" :y2="baseY + 4" stroke="#17703a" stroke-width="2" stroke-dasharray="5 3" />
        <text :x="Math.min(Math.max(scale.x(truth), 70), width - 70)" :y="AXIS_Y - 10" text-anchor="middle" font-size="12" fill="#17703a">{{ t('stage4.dots.truth', { value: formatValue(truth, effect) }) }}</text>
      </template>
      <line :x1="PAD" :x2="width - PAD" :y1="baseY + 4" :y2="baseY + 4" stroke="#cfd6df" />
      <circle v-for="(d, i) in dots" :key="i" :cx="d.x" :cy="baseY - DOT - d.level * DOT * 2" :r="DOT - 1" :fill="d.latest ? '#1f5fbf' : '#fff'" stroke="#1f5fbf" stroke-width="2" />
      <template v-if="dots.length">
        <text :x="Math.min(Math.max(dots[dots.length - 1].x, 40), width - 40)" :y="baseY - DOT * 2 - dots[dots.length - 1].level * DOT * 2 - 6" text-anchor="middle" font-size="12" font-weight="700" fill="#1c2430">{{ t('stage4.dots.latest') }}</text>
      </template>
    </svg>
    <p class="muted legend">{{ t('stage4.dots.legend') }}</p>
    <ul class="sr-only">
      <li v-for="(v, i) in values" :key="i">{{ formatValue(v, effect) }}</li>
    </ul>
  </div>
</template>

<style scoped>
.dotplot {
  width: 100%;
}
svg {
  display: block;
}
.legend {
  margin: 0;
}
</style>
