<!-- Summary: results of every stage, the printable card, JSON export and reset. -->
<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import FourQuestionsCard from '../Components/FourQuestionsCard.vue';
import { cases } from '../Data/Cases';
import { memos } from '../Data/Memos';
import { combineScores, scoreMemo } from '../Logic/DebugScore';
import { calculateAbsError, calculateMean } from '../Logic/Stage1Score';
import { scoreDetection } from '../Logic/Stage2';
import { progress, resetAll } from '../Store/Progress';
import { TOOL_NAME } from '../Config';
import { t } from '../I18n/Translate';

const router = useRouter();

const s1 = computed(() => {
  const done = cases.filter((c) => progress.stage1.answers[c.id]);
  if (done.length < cases.length) return null;
  return { meanError: calculateMean(done.map((c) => calculateAbsError(progress.stage1.answers[c.id].effectPct, c.effectPct))), winners: done.filter((c) => progress.stage1.answers[c.id].winner === c.winner).length };
});
const s2 = computed(() => (progress.stage2.phase === 'reveal' && progress.stage2.plan ? scoreDetection(progress.stage2.plan, progress.stage2.noticed) : null));
const s3 = computed(() => {
  const done = memos.filter((m) => progress.stage3.checked[m.id]);
  if (!done.length) return null;
  return { rate: combineScores(done.map((m) => scoreMemo(m, progress.stage3.tags[m.id] ?? {}))), done: done.length };
});
const f1 = (n: number) => n.toFixed(1);

function download() {
  const data = {
    tool: TOOL_NAME,
    exportedAt: new Date().toISOString(),
    note: 'Prototype. Crowd values are predefined.',
    stage1: s1.value && { meanAbsErrorPct: s1.value.meanError, winnersCorrect: s1.value.winners, total: cases.length, answers: progress.stage1.answers },
    stage2: s2.value && { ...s2.value, trials: progress.stage2.plan, noticed: progress.stage2.noticed },
    stage3: s3.value && { accuracy: s3.value.rate, memosChecked: s3.value.done, tags: progress.stage3.tags },
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'psy4industry-result.json';
  a.click();
  URL.revokeObjectURL(url);
}
function print() {
  window.print();
}
function reset() {
  if (confirm(t('summary.resetConfirm'))) {
    resetAll();
    router.push('/');
  }
}
</script>

<template>
  <h1>{{ t('summary.title') }}</h1>
  <div class="card">
    <h2 style="margin-top: 0">{{ t('summary.yourResults') }}</h2>
    <table>
      <tbody>
        <tr>
          <th>{{ t('summary.s1.label') }}</th>
          <td v-if="s1">{{ t('summary.s1.value', { error: f1(s1.meanError), winners: s1.winners, total: cases.length }) }}</td>
          <td v-else>
            {{ t('summary.incomplete') }} <RouterLink to="/stage1">{{ t('summary.doIt') }}</RouterLink>
          </td>
        </tr>
        <tr>
          <th>{{ t('summary.s2.label') }}</th>
          <td v-if="s2">{{ t('summary.s2.value', { detected: s2.detected, swaps: s2.swaps }) }}</td>
          <td v-else>
            {{ t('summary.incomplete') }} <RouterLink to="/stage2">{{ t('summary.doIt') }}</RouterLink>
          </td>
        </tr>
        <tr>
          <th>{{ t('summary.s3.label') }}</th>
          <td v-if="s3">{{ t('summary.s3.value', { rate: Math.round(s3.rate * 100), done: s3.done, total: memos.length }) }}</td>
          <td v-else>
            {{ t('summary.incomplete') }} <RouterLink to="/stage3">{{ t('summary.doIt') }}</RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <FourQuestionsCard />

  <div class="row no-print">
    <button class="primary" @click="download">{{ t('summary.download') }}</button>
    <button @click="print">{{ t('summary.print') }}</button>
    <button class="quiet" @click="reset">{{ t('summary.reset') }}</button>
  </div>
</template>
