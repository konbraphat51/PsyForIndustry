<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { cases } from '../Data/Cases';
import { crowd } from '../Crowd/CrowdFactory';
import { SLIDER_MAX, SLIDER_MIN } from '../Crowd/SimulatedCrowd';
import { scoreCase, summarizeCrowd, summarizeStage1, type CaseResult } from '../Logic/Stage1Score';
import { progress, resetStage } from '../Store/Progress';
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
const label = (w: Winner) => (w === 'none' ? '差なし' : `${w} 案`);
const signed = (n: number) => `${n > 0 ? '+' : ''}${Math.round(n * 10) / 10}%`;
const confLabel = ['', '低い', 'ふつう', '高い'];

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

const results = computed<CaseResult[]>(() =>
  cases.filter((c) => progress.stage1.answers[c.id] && crowdPreds[c.id]).map((c) => scoreCase(c, progress.stage1.answers[c.id], crowdPreds[c.id])),
);
const summary = computed(() => summarizeStage1(results.value));
const dvSource = ['DellaVigna & Pope (2018) "Predicting Experimental Results: Who Knows What?" Journal of Political Economy'];
const f1 = (n: number) => n.toFixed(1);
</script>

<template>
  <h1>ステージ 1：どっちが勝った？</h1>

  <template v-if="!finished && current">
    <p class="muted">事例 {{ idx + 1 }} / {{ cases.length }}</p>
    <div class="card">
      <h2 style="margin-top: 0">
        {{ current.title }}
        <DummyBadge v-if="!current.verified" />
        <span v-else class="badge real">実在の事例</span>
      </h2>
      <p class="muted">測る指標：{{ current.metric }}（B 案の A 案に対する変化）</p>
      <div class="grid2 stack">
        <VariantDiagram label="A" :text="current.variantA" />
        <VariantDiagram label="B" :text="current.variantB" />
      </div>
    </div>

    <div v-if="!revealed" class="card">
      <h3>① 勝った案は？</h3>
      <div class="row">
        <button v-for="w in ['A', 'B', 'none'] as Winner[]" :key="w" class="choice" :aria-pressed="winner === w" @click="winner = w">{{ label(w) }}</button>
      </div>
      <h3>② 変化の大きさ（B が A より何 % 上か）</h3>
      <input v-model.number="effect" type="range" :min="SLIDER_MIN" :max="SLIDER_MAX" step="1" aria-label="変化の大きさ" />
      <div class="row" style="justify-content: space-between"><span class="muted">{{ SLIDER_MIN }}%</span><strong>{{ signed(effect) }}</strong><span class="muted">+{{ SLIDER_MAX }}%</span></div>
      <h3>③ 自信度</h3>
      <div class="row">
        <button v-for="c in [1, 2, 3] as Confidence[]" :key="c" class="choice" :aria-pressed="confidence === c" @click="confidence = c">{{ confLabel[c] }}</button>
      </div>
      <p><button class="primary" :disabled="!canSubmit" @click="submit">答え合わせ</button></p>
    </div>

    <div v-else-if="mine" class="card">
      <h3>答え合わせ</h3>
      <table>
        <thead><tr><th></th><th>勝った案</th><th>変化</th></tr></thead>
        <tbody>
          <tr><th>正解</th><td>{{ label(current.winner) }}</td><td>{{ signed(current.effectPct) }}</td></tr>
          <tr>
            <th>あなた</th>
            <td>{{ label(mine.winner) }} <span :class="mine.winner === current.winner ? 'ok' : 'ng'">{{ mine.winner === current.winner ? '○ 正解' : '× 不正解' }}</span></td>
            <td>{{ signed(mine.effectPct) }}（誤差 {{ f1(Math.abs(mine.effectPct - current.effectPct)) }}）</td>
          </tr>
          <tr v-if="crowdNow">
            <th>会場平均 <SimulatedNote /></th>
            <td>{{ label(crowdNow.winner) }}</td>
            <td>{{ signed(crowdNow.meanEffect) }}（誤差 {{ f1(Math.abs(crowdNow.meanEffect - current.effectPct)) }}）</td>
          </tr>
        </tbody>
      </table>
      <p class="muted">会場平均は、シミュレーションで生成した 30 人分の予想の平均です。</p>
      <p>{{ current.story }}</p>
      <SourceList v-if="current.source" :items="[current.source]" />
      <p v-else class="muted">※ デモ用の架空データのため、出典はありません。</p>
      <button class="primary" @click="next">{{ idx + 1 < cases.length ? '次の事例へ' : '結果を見る' }}</button>
    </div>
  </template>

  <template v-else>
    <div class="card">
      <h2 style="margin-top: 0">あなたと会場平均の比較 <SimulatedNote /></h2>
      <table>
        <tbody>
          <tr><th>あなたの平均誤差</th><td>{{ f1(summary.myMeanError) }} ポイント</td></tr>
          <tr><th>会場平均の誤差</th><td>{{ f1(summary.crowdMeanError) }} ポイント</td></tr>
          <tr><th>会場の個人の平均誤差</th><td>{{ f1(summary.crowdIndividualMeanError) }} ポイント</td></tr>
          <tr><th>勝者を当てた数</th><td>{{ summary.winnersCorrect }} / {{ summary.total }}</td></tr>
        </tbody>
      </table>
      <p class="ok" v-if="summary.myMeanError <= summary.crowdMeanError">あなたは会場平均より当たりました。ただし、これは少数の事例での結果です。</p>
      <p v-else>会場平均の方が当たりました。これは珍しいことではありません。</p>
    </div>
    <div class="card">
      <h3>解説</h3>
      <ul>
        <li>個人の予想より、集団の平均の方が当たりやすい。</li>
        <li>経験や肩書きは、予想の当たりやすさとあまり関係しない。</li>
        <li>一番偉い人の意見（HiPPO）より、試した結果を信じる。</li>
      </ul>
      <SourceList :items="dvSource" />
    </div>
    <div class="row">
      <RouterLink to="/stage2" class="btn primary">ステージ 2 へ</RouterLink>
      <button @click="restart">このステージをやり直す</button>
    </div>
  </template>
</template>
