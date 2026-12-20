<!-- Stage 2: choice-blindness experiment (choose, give reasons, notice swaps, reveal). -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { designPairs } from '../Data/DesignPairs';
import DesignMock from '../Components/DesignMock.vue';
import SimulatedNote from '../Components/SimulatedNote.vue';
import SourceList from '../Components/SourceList.vue';
import { createMulberry32 } from '../Crowd/Rng';
import { crowd } from '../Crowd/CrowdFactory';
import { planSwaps, scoreDetection } from '../Logic/Stage2';
import { progress, resetStage } from '../Store/Progress';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';

const s2 = progress.stage2;
const pairIdx = ref(0); // phase 1 pointer
const trialIdx = ref(0); // phase 2 pointer
const draft = ref('');
const detectionRate = ref<number | null>(null);

const pairOf = (id: string) => designPairs.find((p) => p.id === id)!;

// Resume phase 1 at the first unanswered pair.
const firstUnanswered = designPairs.findIndex((p) => !s2.choices[p.id]);
pairIdx.value = firstUnanswered < 0 ? designPairs.length : firstUnanswered;

function start() {
  s2.aborted = false;
  s2.phase = 1;
}
function abort() {
  s2.aborted = true;
  s2.phase = 'intro';
}
function choose(id: string, c: 'A' | 'B') {
  s2.choices[id] = c;
  if (pairIdx.value < designPairs.length - 1) {
    pairIdx.value++;
  } else {
    // Seeded by the choices so a reload reproduces the same plan.
    const seed = designPairs.reduce((a, p) => a * 3 + (s2.choices[p.id] === 'A' ? 1 : 2), 7);
    s2.plan = planSwaps(
      designPairs.map((p) => p.id),
      3,
      2,
      createMulberry32(seed),
    );
    trialIdx.value = 0;
    s2.phase = 2;
  }
}

const trial = computed(() => (s2.plan ? s2.plan[trialIdx.value] : undefined));
// The design shown as "your choice" (the other one when swapped).
const shownKey = computed<'A' | 'B'>(() => {
  const current = trial.value!;
  const mine = s2.choices[current.pairId];
  return current.swapped ? (mine === 'A' ? 'B' : 'A') : mine;
});
const otherKey = computed<'A' | 'B'>(() => (shownKey.value === 'A' ? 'B' : 'A'));

function submitReason() {
  s2.reasons[trial.value!.pairId] = draft.value.trim();
  draft.value = '';
  if (trialIdx.value < s2.plan!.length - 1) trialIdx.value++;
  else s2.phase = 3;
}
const allAnswered = computed(() => !!s2.plan && s2.plan.every((trialItem) => trialItem.pairId in s2.noticed));
function toReveal() {
  s2.phase = 'reveal';
  crowd.getDetectionRate().then((r) => (detectionRate.value = r));
}
if (s2.phase === 'reveal') crowd.getDetectionRate().then((r) => (detectionRate.value = r));
// A reload mid-phase-2 resumes from the start of phase 2 for simplicity.
if (s2.phase === 2) trialIdx.value = 0;

const result = computed(() => (s2.plan ? scoreDetection(s2.plan, s2.noticed) : null));
const pct = (n: number) => `${Math.round(n * 100)}%`;
function restart() {
  resetStage('stage2');
  pairIdx.value = 0;
  trialIdx.value = 0;
  detectionRate.value = null;
}
const sources = ['Johansson, Hall, Sikström & Olsson (2005) Science 310:116–119', 'Hall, Johansson & Strandberg (2012) PLoS ONE 7(9): e45457', 'Nisbett & Wilson (1977) Psychological Review 84:231–259'];
</script>

<template>
  <h1>{{ t('stage2.title') }}</h1>

  <div v-if="s2.phase === 'intro'" class="card">
    <p v-if="s2.aborted" class="ng">{{ t('stage2.aborted') }}</p>
    <p v-html="t('stage2.intro.warning.html')"></p>
    <p>{{ t('stage2.intro.body', { total: designPairs.length }) }}</p>
    <div class="row">
      <button class="primary" @click="start">{{ t('common.start') }}</button>
      <RouterLink to="/" class="btn quiet">{{ t('stage2.backToTop') }}</RouterLink>
    </div>
  </div>

  <template v-else-if="s2.phase === 1 && pairIdx < designPairs.length">
    <div class="row no-print" style="justify-content: space-between">
      <span class="muted">{{ t('stage2.phase1', { n: pairIdx + 1, total: designPairs.length }) }}</span>
      <button class="quiet" @click="abort">{{ t('common.abort') }}</button>
    </div>
    <div class="grid2">
      <div v-for="k in ['A', 'B'] as const" :key="k" class="card">
        <DesignMock :spec="pairOf(designPairs[pairIdx].id)[k]" />
        <button class="primary" style="width: 100%; margin-top: 8px" @click="choose(designPairs[pairIdx].id, k)">{{ t(`stage2.like.${k}`) }}</button>
      </div>
    </div>
  </template>

  <template v-else-if="s2.phase === 2 && trial">
    <div class="row" style="justify-content: space-between">
      <span class="muted">{{ t('stage2.phase2', { n: trialIdx + 1, total: s2.plan!.length }) }}</span>
      <button class="quiet" @click="abort">{{ t('common.abort') }}</button>
    </div>
    <div class="card">
      <p v-html="t('stage2.reason.intro.html')"></p>
      <div class="grid2">
        <div style="border: 3px solid var(--primary); border-radius: 12px; padding: 6px">
          <div class="badge real">{{ t('stage2.reason.chosen') }}</div>
          <DesignMock :spec="pairOf(trial.pairId)[shownKey]" />
        </div>
        <div style="opacity: 0.6; padding: 6px">
          <div class="badge">{{ t('stage2.reason.other') }}</div>
          <DesignMock :spec="pairOf(trial.pairId)[otherKey]" />
        </div>
      </div>
      <label for="reason"
        ><p>{{ t('stage2.reason.label') }}</p></label
      >
      <textarea id="reason" v-model="draft" :placeholder="t('stage2.reason.placeholder')"></textarea>
      <p>
        <button class="primary" :disabled="!draft.trim()" @click="submitReason">{{ t('common.next') }}</button>
      </p>
    </div>
  </template>

  <template v-else-if="s2.phase === 3 && s2.plan">
    <div class="card">
      <h2 style="margin-top: 0">{{ t('stage2.phase3.title') }}</h2>
      <p v-html="t('stage2.phase3.question.html', { n: s2.plan.length })"></p>
      <div v-for="tr in s2.plan" :key="tr.pairId" class="card">
        <div>{{ t('stage2.phase3.pair', { hint: localize(pairOf(tr.pairId).hint) }) }}</div>
        <div class="muted">{{ t('stage2.phase3.yourReason', { reason: s2.reasons[tr.pairId] }) }}</div>
        <div class="row" style="margin-top: 6px">
          <button class="choice" :aria-pressed="s2.noticed[tr.pairId] === true" @click="s2.noticed[tr.pairId] = true">{{ t('stage2.phase3.swapped') }}</button>
          <button class="choice" :aria-pressed="s2.noticed[tr.pairId] === false" @click="s2.noticed[tr.pairId] = false">{{ t('stage2.phase3.notSwapped') }}</button>
        </div>
      </div>
      <button class="primary" :disabled="!allAnswered" @click="toReveal">{{ t('stage2.phase3.reveal') }}</button>
    </div>
  </template>

  <template v-else-if="s2.phase === 'reveal' && result">
    <div class="card">
      <h2 style="margin-top: 0">{{ t('stage2.reveal.title') }}</h2>
      <p v-html="t('stage2.reveal.body.html', { n: s2.plan!.length, swaps: result.swaps, detected: result.detected })"></p>
      <table>
        <thead>
          <tr>
            <th>{{ t('stage2.reveal.col.pair') }}</th>
            <th>{{ t('stage2.reveal.col.swap') }}</th>
            <th>{{ t('stage2.reveal.col.reason') }}</th>
            <th>{{ t('stage2.reveal.col.noticed') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tr in s2.plan!" :key="tr.pairId">
            <td>{{ localize(pairOf(tr.pairId).hint) }}</td>
            <td>
              <strong>{{ tr.swapped ? t('stage2.reveal.swapYes') : t('stage2.reveal.swapNo') }}</strong>
            </td>
            <td>{{ s2.reasons[tr.pairId] }}</td>
            <td>
              {{ s2.noticed[tr.pairId] ? t('stage2.reveal.saidSwapped') : t('stage2.reveal.saidNotSwapped') }}<span v-if="tr.swapped">{{ s2.noticed[tr.pairId] ? t('stage2.reveal.noticed') : t('stage2.reveal.missed') }}</span
              ><span v-else-if="s2.noticed[tr.pairId]">{{ t('stage2.reveal.mistaken') }}</span>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="detectionRate !== null" v-html="t('stage2.reveal.rate.html', { note: t('badge.simulated'), rate: pct(detectionRate) })"></p>
    </div>
    <div class="card">
      <h3>{{ t('stage2.lessons.title') }}</h3>
      <ul>
        <li>{{ t('stage2.lessons.1') }}</li>
        <li>{{ t('stage2.lessons.2') }}</li>
        <li>{{ t('stage2.lessons.3') }}</li>
      </ul>
      <SourceList :items="sources" />
    </div>
    <div class="row">
      <RouterLink to="/stage3" class="btn primary">{{ t('stage2.toStage3') }}</RouterLink>
      <button @click="restart">{{ t('common.retryStage') }}</button>
    </div>
  </template>
</template>
