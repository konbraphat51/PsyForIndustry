<!-- Stage 4 criterion: set the bar (and a guess) before any result, then lock it for good. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { canLockCriterion, formatPercent, type Stage4Run } from '../../Logic/Stage4';
import type { MethodComparisonCase } from '../../Types';

const props = defineProps<{ mcCase: MethodComparisonCase; run: Stage4Run }>();
const emit = defineEmits<{ criterion: [value: number]; predict: [binId: string]; lock: [] }>();

const criterionText = computed(() => `${localize(props.mcCase.criterionName)} ${formatPercent(props.run.criterion)}`);
const predictedBin = computed(() => props.mcCase.predictionBins?.find((b) => b.id === props.run.prediction) ?? null);
const canLock = computed(() => canLockCriterion(props.mcCase, props.run));
</script>

<template>
  <section class="card" aria-labelledby="s4-criterion">
    <h2 id="s4-criterion" tabindex="-1" class="head">{{ t('stage4.criterion.title') }}</h2>

    <template v-if="!run.locked">
      <label for="s4-criterion-input" class="prompt">{{ localize(mcCase.criterionPrompt) }}</label>
      <input id="s4-criterion-input" type="range" :min="mcCase.criterionRange.min" :max="mcCase.criterionRange.max" :step="mcCase.criterionRange.step" :value="run.criterion" :aria-valuetext="criterionText" @input="emit('criterion', Number(($event.target as HTMLInputElement).value))" />
      <p class="value" aria-live="polite">{{ t('stage4.criterion.value', { value: criterionText }) }}</p>
      <p v-if="mcCase.criterionHelp" class="muted">{{ localize(mcCase.criterionHelp) }}</p>

      <template v-if="mcCase.predictionBins && mcCase.predictionPrompt">
        <h3 id="s4-prediction">{{ localize(mcCase.predictionPrompt) }}</h3>
        <div class="row" role="group" aria-labelledby="s4-prediction">
          <button v-for="b in mcCase.predictionBins" :key="b.id" class="choice" :aria-pressed="run.prediction === b.id" @click="emit('predict', b.id)">{{ localize(b.label) }}</button>
        </div>
      </template>

      <p class="warn">{{ t('stage4.criterion.warning') }}</p>
      <p v-if="!canLock" class="muted">{{ t('stage4.criterion.needPrediction') }}</p>
      <button class="primary" :disabled="!canLock" @click="emit('lock')">{{ t('stage4.criterion.lock') }}</button>
    </template>

    <template v-else>
      <p class="value">🔒 {{ t('stage4.criterion.locked', { value: criterionText }) }}</p>
      <p v-if="predictedBin">{{ t('stage4.criterion.lockedPrediction', { bin: localize(predictedBin.label) }) }}</p>
      <p class="muted">{{ t('stage4.criterion.lockedNote') }}</p>
    </template>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.prompt {
  font-weight: 700;
  display: block;
}
.value {
  font-weight: 700;
  font-size: 1.1rem;
  margin: 4px 0;
}
.warn {
  color: var(--warn);
  font-weight: 700;
}
</style>
