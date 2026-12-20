<!-- One Stage 4 measuring method: what it is, what it costs in effort, its result and what the criterion says. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { formatPercent, judgeEstimate } from '../../Logic/Stage4';
import type { Estimate, MethodComparisonCase } from '../../Types';

const props = defineProps<{ mcCase: MethodComparisonCase; estimate: Estimate; index: number; criterion: number }>();

const verdict = computed(() => judgeEstimate(props.estimate.value, props.criterion));
</script>

<template>
  <article class="step">
    <h3 :id="`s4-step-${index + 1}`" tabindex="-1">{{ t('stage4.step.label', { n: index + 1, name: localize(estimate.label) }) }}</h3>
    <p>{{ localize(estimate.description) }}</p>
    <p v-if="estimate.effortText" class="muted">{{ localize(estimate.effortText) }}</p>
    <p class="result">{{ t('stage4.step.result', { name: localize(mcCase.criterionName), value: formatPercent(estimate.value) }) }}</p>
    <p v-if="estimate.ciLow !== undefined && estimate.ciHigh !== undefined" class="muted">{{ t('stage4.step.ci', { low: formatPercent(estimate.ciLow), high: formatPercent(estimate.ciHigh) }) }}</p>
    <p :class="verdict === 'meets' ? 'ok' : 'ng'">{{ t('stage4.step.verdict', { verdict: localize(mcCase.verdictLabels[verdict]) }) }}</p>
  </article>
</template>

<style scoped>
.step {
  border-left: 4px solid var(--primary);
  padding: 2px 12px;
  margin: 12px 0;
}
.step h3 {
  margin-top: 0;
}
.step p {
  margin: 4px 0;
}
.result {
  font-size: 1.15rem;
  font-weight: 700;
}
</style>
