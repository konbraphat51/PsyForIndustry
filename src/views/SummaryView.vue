<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import FourQuestionsCard from '../components/FourQuestionsCard.vue';
import { cases } from '../data/cases';
import { memos } from '../data/memos';
import { combinedScore, scoreMemo } from '../logic/debugScore';
import { absError, mean } from '../logic/stage1Score';
import { scoreDetection } from '../logic/stage2';
import { progress, resetAll } from '../store/progress';
import { TOOL_NAME } from '../config';

const router = useRouter();

const s1 = computed(() => {
  const done = cases.filter((c) => progress.stage1.answers[c.id]);
  if (done.length < cases.length) return null;
  return { meanError: mean(done.map((c) => absError(progress.stage1.answers[c.id].effectPct, c.effectPct))), winners: done.filter((c) => progress.stage1.answers[c.id].winner === c.winner).length };
});
const s2 = computed(() => (progress.stage2.phase === 'reveal' && progress.stage2.plan ? scoreDetection(progress.stage2.plan, progress.stage2.noticed) : null));
const s3 = computed(() => {
  const done = memos.filter((m) => progress.stage3.checked[m.id]);
  if (!done.length) return null;
  return { rate: combinedScore(done.map((m) => scoreMemo(m, progress.stage3.tags[m.id] ?? {}))), done: done.length };
});
const f1 = (n: number) => n.toFixed(1);

function download() {
  const data = {
    tool: TOOL_NAME,
    exportedAt: new Date().toISOString(),
    note: 'Prototype. Crowd values are simulated.',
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
  if (confirm('保存された結果をすべて消して、最初からやり直します。よろしいですか？')) {
    resetAll();
    router.push('/');
  }
}
</script>

<template>
  <h1>まとめ</h1>
  <div class="card">
    <h2 style="margin-top: 0">あなたの結果</h2>
    <table>
      <tbody>
        <tr>
          <th>ステージ 1：予想誤差</th>
          <td v-if="s1">平均 {{ f1(s1.meanError) }} ポイント（勝者を当てた数 {{ s1.winners }} / {{ cases.length }}）</td>
          <td v-else>未完了 <RouterLink to="/stage1">取り組む</RouterLink></td>
        </tr>
        <tr>
          <th>ステージ 2：入れ替えに気づいた数</th>
          <td v-if="s2">{{ s2.detected }} / {{ s2.swaps }} 組</td>
          <td v-else>未完了 <RouterLink to="/stage2">取り組む</RouterLink></td>
        </tr>
        <tr>
          <th>ステージ 3：デバッグの正答率</th>
          <td v-if="s3">{{ Math.round(s3.rate * 100) }}%（{{ s3.done }} / {{ memos.length }} メモ）</td>
          <td v-else>未完了 <RouterLink to="/stage3">取り組む</RouterLink></td>
        </tr>
      </tbody>
    </table>
  </div>

  <FourQuestionsCard />

  <div class="row no-print">
    <button class="primary" @click="download">結果を JSON でダウンロード</button>
    <button @click="print">カードを印刷</button>
    <button class="quiet" @click="reset">最初からやり直す</button>
  </div>
</template>
