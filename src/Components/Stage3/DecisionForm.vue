<!-- Stage 3 decision phase: pick one of the three decisions and how sure you are. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { Confidence, RealCase } from '../../Types';

defineProps<{ realCase: RealCase }>();
const emit = defineEmits<{ submit: [decisionId: string, confidence: Confidence] }>();

const decisionId = ref<string | null>(null);
const confidence = ref<Confidence | null>(null);
const canSubmit = computed(() => decisionId.value !== null && confidence.value !== null);

function submit() {
  if (decisionId.value !== null && confidence.value !== null) emit('submit', decisionId.value, confidence.value);
}
</script>

<template>
  <section class="card" aria-labelledby="s3-decision">
    <h2 id="s3-decision" tabindex="-1" class="head">{{ t('stage3.decision.title') }}</h2>
    <p class="prompt">{{ localize(realCase.decisionPrompt) }}</p>
    <div class="options">
      <button v-for="o in realCase.options" :key="o.id" class="choice" :aria-pressed="decisionId === o.id" @click="decisionId = o.id">{{ localize(o.label) }}</button>
    </div>
    <h3>{{ t('stage3.decision.confidence') }}</h3>
    <div class="row">
      <button v-for="c in [1, 2, 3] as Confidence[]" :key="c" class="choice" :aria-pressed="confidence === c" @click="confidence = c">{{ t(`confidence.${c}`) }}</button>
    </div>
    <p>
      <button class="primary" :disabled="!canSubmit" @click="submit">{{ t('stage3.decision.submit') }}</button>
    </p>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.prompt {
  font-weight: 700;
}
.options {
  display: grid;
  gap: 8px;
}
.options .choice {
  justify-content: flex-start;
  text-align: left;
  padding: 6px 14px;
}
</style>
