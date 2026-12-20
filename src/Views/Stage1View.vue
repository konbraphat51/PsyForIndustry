<!-- Stage 1: prediction game ("Which one won?") with a comparison to the simulated crowd. -->
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { cases } from '../Data/Cases';
import { crowd } from '../Crowd/CrowdFactory';
import { SLIDER_MAX, SLIDER_MIN } from '../Crowd/SimulatedCrowd';
import { scoreCase, summarizeCrowd, summarizeStage1, type CaseResult } from '../Logic/Stage1Score';
import { progress, resetStage } from '../Store/Progress';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';
import type { Confidence, Prediction, Winner } from '../Types';
import DummyBadge from '../Components/DummyBadge.vue';
import SimulatedNote from '../Components/SimulatedNote.vue';
import SourceList from '../Components/SourceList.vue';
import VariantDiagram from '../Components/VariantDiagram.vue';

const crowdPreds = reactive<Record<string, Prediction[]>>({});
const idx = ref(cases.findIndex((c) => !progress.stage1.answers[c.id]));
if (idx.value < 0) idx.value = cases.length;
const revealed = ref(false);

const winner = ref<Winner | null>(null);
const effect = ref(0);
const confidence = ref<Confidence | null>(null);

onMounted(async () => {
  for (const c of cases) crowdPreds[c.id] = await crowd.getPredictions(c.id);
});

const current = computed(() => cases[idx.value]);
const finished = computed(() => idx.value >= cases.length);
const canSubmit = computed(() => winner.value !== null && confidence.value !== null);
// Winner label with the variant's short name, e.g. "A: The usual ad".
const label = (w: Winner) => {
  const c = current.value;
  if (w === 'none' || !c) return t(`variant.${w}`);
  return `${t(`variant.${w}`)}${t('punct.colon')}${localize(w === 'A' ? c.nameA : c.nameB)}`;
};
const signed = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n * 10) / 10}%`;
// Plain-language reading of a B-vs-A change, e.g. "B is 5% higher than A".
const describeEffect = (n: number) => (n > 0 ? t('stage1.effect.up', { value: n }) : n < 0 ? t('stage1.effect.down', { value: -n }) : t('stage1.effect.same'));
const metric = computed(() => (current.value ? localize(current.value.metric) : ''));

function submit() {
  if (!current.value || !canSubmit.value) return;
  progress.stage1.answers[current.value.id] = { winner: winner.value!, effectPct: effect.value, confidence: confidence.value! };
  revealed.value = true;
}
function next() {
  idx.value++;
  revealed.value = false;
  winner.value = null;
  effect.value = 0;
  confidence.value = null;
}
function restart() {
  resetStage('stage1');
  idx.value = 0;
  revealed.value = false;
  winner.value = null;
  effect.value = 0;
  confidence.value = null;
}

const mine = computed(() => (current.value ? progress.stage1.answers[current.value.id] : undefined));
const crowdNow = computed(() => (current.value && crowdPreds[current.value.id] ? summarizeCrowd(crowdPreds[current.value.id]) : null));

const results = computed<CaseResult[]>(() => cases.filter((c) => progress.stage1.answers[c.id] && crowdPreds[c.id]).map((c) => scoreCase(c, progress.stage1.answers[c.id], crowdPreds[c.id])));
const summary = computed(() => summarizeStage1(results.value));
const f1 = (n: number) => n.toFixed(1);
</script>

<template>
  <h1>{{ t('stage1.title') }}</h1>
  <p v-if="!finished">{{ t('stage1.intro') }}</p>

  <template v-if="!finished && current">
    <p class="muted">{{ t('stage1.caseCount', { n: idx + 1, total: cases.length }) }}</p>
    <div class="card">
      <h2 style="margin-top: 0">
        {{ localize(current.title) }}
        <DummyBadge v-if="!current.verified" />
        <span v-else class="badge real">{{ t('badge.real') }}</span>
      </h2>
      <p>{{ localize(current.context) }}</p>
      <div class="grid2 stack">
        <VariantDiagram :scene="current.scene" label="A" :name="localize(current.nameA)" :text="localize(current.variantA)" />
        <VariantDiagram :scene="current.scene" label="B" :name="localize(current.nameB)" :text="localize(current.variantB)" />
      </div>
      <p class="lookat">{{ t('stage1.lookAt', { metric }) }}</p>
    </div>

    <div v-if="!revealed" class="card">
      <h3 style="margin-top: 0">{{ t('stage1.q1', { metric }) }}</h3>
      <div class="row">
        <button v-for="w in ['A', 'B', 'none'] as Winner[]" :key="w" class="choice" :aria-pressed="winner === w" @click="winner = w">{{ label(w) }}</button>
      </div>
      <h3>{{ t('stage1.q2', { metric }) }}</h3>
      <p class="readout" aria-live="polite">
        <strong>{{ signed(effect) }}</strong>{{ t('punct.colon') }}{{ describeEffect(effect) }}
      </p>
      <input v-model.number="effect" type="range" :min="SLIDER_MIN" :max="SLIDER_MAX" step="1" :aria-label="t('stage1.q2.aria')" :aria-valuetext="describeEffect(effect)" />
      <div class="row" style="justify-content: space-between">
        <span class="muted">{{ t('stage1.slider.less', { value: SLIDER_MIN }) }}</span>
        <span class="muted">{{ t('stage1.slider.more', { value: SLIDER_MAX }) }}</span>
      </div>
      <h3>{{ t('stage1.q3') }}</h3>
      <div class="row">
        <button v-for="c in [1, 2, 3] as Confidence[]" :key="c" class="choice" :aria-pressed="confidence === c" @click="confidence = c">{{ t(`stage1.conf.${c}`) }}</button>
      </div>
      <p>
        <button class="primary" :disabled="!canSubmit" @click="submit">{{ t('common.checkAnswer') }}</button>
      </p>
    </div>

    <div v-else-if="mine" class="card">
      <h3>{{ t('stage1.reveal.title') }}</h3>
      <table>
        <thead>
          <tr>
            <th></th>
            <th>{{ t('stage1.col.winner') }}</th>
            <th>{{ t('stage1.col.change') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>{{ t('stage1.row.truth') }}</th>
            <td>{{ label(current.winner) }}</td>
            <td>{{ signed(current.effectPct) }}</td>
          </tr>
          <tr>
            <th>{{ t('stage1.row.you') }}</th>
            <td>
              {{ label(mine.winner) }} <span :class="mine.winner === current.winner ? 'ok' : 'ng'">{{ mine.winner === current.winner ? t('stage1.correct') : t('stage1.wrong') }}</span>
            </td>
            <td>{{ signed(mine.effectPct) }}{{ t('stage1.error', { value: f1(Math.abs(mine.effectPct - current.effectPct)) }) }}</td>
          </tr>
          <tr v-if="crowdNow">
            <th>{{ t('stage1.row.crowd') }} <SimulatedNote /></th>
            <td>{{ label(crowdNow.winner) }}</td>
            <td>{{ signed(crowdNow.meanEffect) }}{{ t('stage1.error', { value: f1(Math.abs(crowdNow.meanEffect - current.effectPct)) }) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="muted">{{ t('stage1.crowdNote') }}</p>
      <p>{{ localize(current.story) }}</p>
      <SourceList v-if="current.source" :items="[current.source]" />
      <p v-else class="muted">{{ t('stage1.noSource') }}</p>
      <button class="primary" @click="next">{{ idx + 1 < cases.length ? t('stage1.nextCase') : t('stage1.seeResults') }}</button>
    </div>
  </template>

  <template v-else>
    <div class="card">
      <h2 style="margin-top: 0">{{ t('stage1.compare.title') }} <SimulatedNote /></h2>
      <p class="muted">{{ t('stage1.compare.note') }}</p>
      <table>
        <tbody>
          <tr>
            <th>{{ t('stage1.compare.mine') }}</th>
            <td>{{ t('stage1.compare.unit', { value: f1(summary.myMeanError) }) }}</td>
          </tr>
          <tr>
            <th>{{ t('stage1.compare.crowd') }}</th>
            <td>{{ t('stage1.compare.unit', { value: f1(summary.crowdMeanError) }) }}</td>
          </tr>
          <tr>
            <th>{{ t('stage1.compare.individual') }}</th>
            <td>{{ t('stage1.compare.unit', { value: f1(summary.crowdIndividualMeanError) }) }}</td>
          </tr>
          <tr>
            <th>{{ t('stage1.compare.winners') }}</th>
            <td>{{ summary.winnersCorrect }} / {{ summary.total }}</td>
          </tr>
        </tbody>
      </table>
      <p class="ok" v-if="summary.myMeanError <= summary.crowdMeanError">{{ t('stage1.compare.better') }}</p>
      <p v-else>{{ t('stage1.compare.worse') }}</p>
    </div>
    <div class="card">
      <h3>{{ t('stage1.lessons.title') }}</h3>
      <ul>
        <li>{{ t('stage1.lessons.1') }}</li>
        <li>{{ t('stage1.lessons.2') }}</li>
        <li>{{ t('stage1.lessons.3') }}</li>
      </ul>
      <SourceList :items="[t('stage1.dvSource')]" />
    </div>
    <div class="row">
      <RouterLink to="/stage2" class="btn primary">{{ t('stage1.toStage2') }}</RouterLink>
      <button @click="restart">{{ t('common.retryStage') }}</button>
    </div>
  </template>
</template>

<style scoped>
.lookat {
  margin: 10px 0 0;
  font-weight: 700;
}
.readout {
  margin: 0;
  font-size: 1.05rem;
}
</style>
