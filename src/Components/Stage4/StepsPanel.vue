<!-- Stage 4 steps: reveal the methods one by one, decide at any step, but always see every result. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { formatPercent, type Stage4Run } from '../../Logic/Stage4';
import type { MethodComparisonCase } from '../../Types';
import NumberLine, { type NumberLineRow } from '../NumberLine.vue';
import MethodStep from './MethodStep.vue';

const props = defineProps<{ mcCase: MethodComparisonCase; run: Stage4Run; active: boolean }>();
const emit = defineEmits<{ decide: []; next: []; compare: [] }>();

const shown = computed(() => props.mcCase.estimates.slice(0, props.run.shownCount));
const hasMore = computed(() => props.run.shownCount < props.mcCase.estimates.length);
const rows = computed<NumberLineRow[]>(() => shown.value.map((e) => ({ id: e.id, label: localize(e.label), value: e.value, ciLow: e.ciLow, ciHigh: e.ciHigh, showBand: e.showBand, bandText: e.ciLow !== undefined && e.ciHigh !== undefined ? t('stage4.step.ci', { low: formatPercent(e.ciLow), high: formatPercent(e.ciHigh) }) : undefined })));
const criterionLine = computed(() => ({ value: props.run.criterion, label: t('stage4.criterionLine', { value: `${localize(props.mcCase.criterionName)} ${formatPercent(props.run.criterion)}` }) }));
const decidedText = computed(() => {
  const d = props.run.decision;
  if (!d) return '';
  const method = props.mcCase.estimates.find((e) => e.id === d.estimateId);
  const params = { method: method ? localize(method.label) : '', verdict: localize(props.mcCase.verdictLabels[d.verdict]) };
  return hasMore.value ? t('stage4.step.decided', params) : t('stage4.step.decidedAll', params);
});
</script>

<template>
  <section class="card" aria-labelledby="s4-steps">
    <h2 id="s4-steps" tabindex="-1" class="head">{{ t('stage4.steps.title') }}</h2>
    <MethodStep v-for="(e, i) in shown" :key="e.id" :mc-case="mcCase" :estimate="e" :index="i" :criterion="run.criterion" />
    <NumberLine :min="mcCase.axis.min" :max="mcCase.axis.max" :ticks="mcCase.axis.ticks" :rows="rows" :criterion="criterionLine" :caption="t('stage4.numberLine')" />

    <p v-if="run.decision" id="s4-decided" tabindex="-1" class="decided">{{ decidedText }}</p>
    <div v-if="active" class="row">
      <template v-if="!run.decision">
        <button class="primary" @click="emit('decide')">{{ t('stage4.step.decide') }}</button>
        <button v-if="hasMore" @click="emit('next')">{{ t('stage4.step.more') }}</button>
      </template>
      <button v-else-if="hasMore" class="primary" @click="emit('next')">{{ t('stage4.step.showNext') }}</button>
      <button v-else class="primary" @click="emit('compare')">{{ t('stage4.toComparison') }}</button>
    </div>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.decided {
  font-weight: 700;
}
</style>
