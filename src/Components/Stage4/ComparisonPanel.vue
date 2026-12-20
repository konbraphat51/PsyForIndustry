<!-- Stage 4 comparison: all methods on one number line, the generated message, the guess, the decision and the mandatory notes. -->
<script setup lang="ts">
import { computed } from 'vue';
import { locale } from '../../I18n/Locale';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { buildComparisonMessage, findClosestEstimates, formatPercent, joinMethodNames, type Stage4Run } from '../../Logic/Stage4';
import type { MethodComparisonCase } from '../../Types';
import NumberLine, { type NumberLineRow } from '../NumberLine.vue';

const props = defineProps<{ mcCase: MethodComparisonCase; run: Stage4Run }>();

const rows = computed<NumberLineRow[]>(() => {
  const estimates: NumberLineRow[] = props.mcCase.estimates.map((e) => ({ id: e.id, label: localize(e.label), value: e.value, ciLow: e.ciLow, ciHigh: e.ciHigh, showBand: e.showBand, bandText: e.showBand && e.ciLow !== undefined && e.ciHigh !== undefined ? t('stage4.step.ci', { low: formatPercent(e.ciLow), high: formatPercent(e.ciHigh) }) : undefined }));
  const actual = props.mcCase.actual;
  return actual ? [...estimates, { id: 'actual', label: localize(actual.label), value: actual.value }] : estimates;
});
const criterionLine = computed(() => ({ value: props.run.criterion, label: t('stage4.criterionLine', { value: `${localize(props.mcCase.criterionName)} ${formatPercent(props.run.criterion)}` }) }));
const message = computed(() => buildComparisonMessage(props.mcCase, props.run.criterion, locale.value));
const prediction = computed(() => {
  const bin = props.mcCase.predictionBins?.find((b) => b.id === props.run.prediction);
  if (!bin || !props.run.prediction) return null;
  const ids = findClosestEstimates(props.mcCase, props.run.prediction);
  const names = props.mcCase.estimates.filter((e) => ids.includes(e.id)).map((e) => localize(e.label));
  return t('stage4.comparison.prediction', { bin: localize(bin.label), methods: joinMethodNames(locale.value, names) });
});
const decision = computed(() => {
  const d = props.run.decision;
  const method = props.mcCase.estimates.find((e) => e.id === d?.estimateId);
  if (!d || !method) return null;
  return t('stage4.comparison.decision', { method: joinMethodNames(locale.value, [localize(method.label)]), verdict: localize(props.mcCase.verdictLabels[d.verdict]) });
});
</script>

<template>
  <section class="card" aria-labelledby="s4-comparison">
    <h2 id="s4-comparison" tabindex="-1" class="head">{{ t('stage4.comparison.title') }}</h2>
    <NumberLine :min="mcCase.axis.min" :max="mcCase.axis.max" :ticks="mcCase.axis.ticks" :rows="rows" :criterion="criterionLine" :caption="t('stage4.numberLine')" />
    <p v-if="mcCase.actual">{{ t('stage4.comparison.actual', { label: localize(mcCase.actual.label), description: localize(mcCase.actual.description) }) }}</p>
    <div class="message">
      <p v-for="(line, i) in message" :key="i">{{ line }}</p>
    </div>
    <p v-if="prediction">{{ prediction }}</p>
    <p v-if="decision">{{ decision }}</p>

    <aside v-if="mcCase.notes.length" class="notes">
      <h3>{{ t('stage4.comparison.notes') }}</h3>
      <ul>
        <li v-for="(n, i) in mcCase.notes" :key="i">{{ localize(n) }}</li>
      </ul>
    </aside>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.message {
  background: #eef3fb;
  border-left: 4px solid var(--primary);
  padding: 4px 12px;
  font-weight: 700;
}
.notes {
  font-size: 0.88rem;
  color: var(--muted);
  border-top: 1px solid var(--border);
  margin-top: 12px;
}
.notes h3 {
  font-size: 0.95rem;
}
</style>
