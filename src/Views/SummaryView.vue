<!-- Summary: results of every stage, the printable card, JSON export and reset. -->
<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import FourQuestionsCard from '../Components/FourQuestionsCard.vue';
import { cases } from '../Data/Cases';
import { realCases } from '../Data/RealCases';
import { countOpenedKeys } from '../Logic/Stage3';
import { methodComparisonCases } from '../Data/MethodComparison';
import { formatPercent, judgeAll } from '../Logic/Stage4';
import { calculateAbsError, calculateMean } from '../Logic/Stage1Score';
import { scoreDetection } from '../Logic/Stage2';
import { progress, resetAll } from '../Store/Progress';
import { TOOL_NAME } from '../Config';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';

const router = useRouter();

const s1 = computed(() => {
  const done = cases.filter((c) => progress.stage1.answers[c.id]);
  if (done.length < cases.length) return null;
  return { meanError: calculateMean(done.map((c) => calculateAbsError(progress.stage1.answers[c.id].effectPct, c.effectPct))), winners: done.filter((c) => progress.stage1.answers[c.id].winner === c.winner).length };
});
const s2 = computed(() => (progress.stage2.phase === 'reveal' && progress.stage2.plan ? scoreDetection(progress.stage2.plan, progress.stage2.noticed) : null));
// One row per Stage 3 case; null until its reveal has been seen, so the real name is never spoiled here.
const s3 = computed(() =>
  realCases.map((c) => {
    const a = progress.stage3.answers[c.id];
    const option = c.options.find((o) => o.id === a?.decisionId);
    if (!a || a.phase !== 'reveal' || !option || !a.confidence) return { realCase: c, result: null };
    return { realCase: c, result: { decisionId: option.id, decision: option.label, confidence: a.confidence, keys: countOpenedKeys(c, a.openedIds), openedIds: a.openedIds } };
  }),
);
// Stage 4: the main case always has a row, the second round only once played; details only after the reveal.
const s4 = computed(() =>
  methodComparisonCases
    .map((c, i) => {
      const run = progress.stage4.runs[c.id];
      const decision = run?.decision;
      if (!run || run.phase !== 'reveal' || !decision) return { mcCase: c, isMain: i === 0, result: null };
      const verdicts = judgeAll(c, run.criterion);
      const decidedAt = c.estimates.find((e) => e.id === decision.estimateId);
      return {
        mcCase: c,
        isMain: i === 0,
        result: {
          run,
          criterionText: `${localize(c.criterionName)} ${formatPercent(run.criterion)}`,
          bin: c.predictionBins?.find((b) => b.id === run.prediction) ?? null,
          decidedAt: decidedAt ? localize(decidedAt.label) : '',
          decision: localize(c.verdictLabels[decision.verdict]),
          verdictList: c.estimates.map((e, j) => `${localize(e.label)} → ${localize(c.verdictLabels[verdicts[j]])}`).join(' / '),
          verdictMap: Object.fromEntries(c.estimates.map((e, j) => [e.id, verdicts[j]])),
        },
      };
    })
    .filter((r) => r.isMain || r.result),
);
const f1 = (n: number) => n.toFixed(1);

function download() {
  const data = {
    tool: TOOL_NAME,
    exportedAt: new Date().toISOString(),
    note: 'Prototype. Crowd values are predefined.',
    stage1: s1.value && { meanAbsErrorPct: s1.value.meanError, winnersCorrect: s1.value.winners, total: cases.length, answers: progress.stage1.answers },
    stage2: s2.value && { ...s2.value, trials: progress.stage2.plan, noticed: progress.stage2.noticed },
    stage3: s3.value.filter((r) => r.result).map((r) => ({ caseId: r.realCase.id, decision: r.result!.decisionId, confidence: r.result!.confidence, keyQuestionsOpened: r.result!.keys.opened, keyQuestionsTotal: r.result!.keys.total, openedQuestions: r.result!.openedIds })),
    stage4: s4.value.filter((r) => r.result).map((r) => ({ caseId: r.mcCase.id, criterionPct: r.result!.run.criterion, prediction: r.result!.run.prediction, decidedAt: r.result!.run.decision!.estimateId, decision: r.result!.run.decision!.verdict, verdicts: r.result!.verdictMap, reflection: r.mcCase.reflection ? r.result!.run.reflection : null })),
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
        <tr v-for="row in s3" :key="row.realCase.id">
          <th>{{ t('summary.s3.label', { name: localize(row.result ? row.realCase.realName : row.realCase.disguisedName) }) }}</th>
          <td v-if="row.result">{{ t('summary.s3.value', { decision: localize(row.result.decision), confidence: t(`confidence.${row.result.confidence}`), opened: row.result.keys.opened, total: row.result.keys.total }) }}</td>
          <td v-else>
            {{ t('summary.incomplete') }} <RouterLink to="/stage3">{{ t('summary.doIt') }}</RouterLink>
          </td>
        </tr>
        <tr v-for="row in s4" :key="row.mcCase.id">
          <th>{{ t('summary.s4.label', { name: localize(row.result ? row.mcCase.realName : row.mcCase.disguisedName) }) }}</th>
          <td v-if="row.result">
            <div>{{ t('summary.s4.criterion', { value: row.result.criterionText }) }}</div>
            <div v-if="row.result.bin">{{ t('summary.s4.prediction', { bin: localize(row.result.bin.label) }) }}</div>
            <div>{{ t('summary.s4.decision', { method: row.result.decidedAt, verdict: row.result.decision }) }}</div>
            <div>{{ t('summary.s4.verdicts', { list: row.result.verdictList }) }}</div>
            <div v-if="row.mcCase.reflection" class="reflection">{{ t('summary.s4.reflection', { text: row.result.run.reflection.trim() || t('summary.s4.noReflection') }) }}</div>
          </td>
          <td v-else>
            {{ t('summary.incomplete') }} <RouterLink to="/stage4">{{ t('summary.doIt') }}</RouterLink>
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

<style scoped>
.reflection {
  white-space: pre-wrap;
}
</style>
