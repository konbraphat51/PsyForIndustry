<script setup lang="ts">
import { computed, ref } from 'vue';
import { designPairs } from '../Data/DesignPairs';
import DesignMock from '../Components/DesignMock.vue';
import SimulatedNote from '../Components/SimulatedNote.vue';
import SourceList from '../Components/SourceList.vue';
import { mulberry32 } from '../Crowd/Rng';
import { crowd } from '../Crowd/CrowdFactory';
import { planSwaps, scoreDetection } from '../Logic/Stage2';
import { progress, resetStage } from '../Store/Progress';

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
    s2.plan = planSwaps(designPairs.map((p) => p.id), 3, 2, mulberry32(seed));
    trialIdx.value = 0;
    s2.phase = 2;
  }
}

const trial = computed(() => (s2.plan ? s2.plan[trialIdx.value] : undefined));
// The design shown as "your choice" (the other one when swapped).
const shownKey = computed<'A' | 'B'>(() => {
  const t = trial.value!;
  const mine = s2.choices[t.pairId];
  return t.swapped ? (mine === 'A' ? 'B' : 'A') : mine;
});
const otherKey = computed<'A' | 'B'>(() => (shownKey.value === 'A' ? 'B' : 'A'));

function submitReason() {
  s2.reasons[trial.value!.pairId] = draft.value.trim();
  draft.value = '';
  if (trialIdx.value < s2.plan!.length - 1) trialIdx.value++;
  else s2.phase = 3;
}
const allAnswered = computed(() => !!s2.plan && s2.plan.every((t) => t.pairId in s2.noticed));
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
const sources = [
  'Johansson, Hall, Sikström & Olsson (2005) Science 310:116–119',
  'Hall, Johansson & Strandberg (2012) PLoS ONE 7(9): e45457',
  'Nisbett & Wilson (1977) Psychological Review 84:231–259',
];
</script>

<template>
  <h1>ステージ 2：言ったこと vs やったこと</h1>

  <div v-if="s2.phase === 'intro'" class="card">
    <p v-if="s2.aborted" class="ng">中断しました。種明かしは、最後まで進むと表示されます。</p>
    <p><strong>途中にちょっとした仕掛けがあり、最後に必ず種明かしします。いつでも中断できます。</strong></p>
    <p>架空のアプリの画面デザインを 2 案ずつ見て、好きな方を選んでください（全 {{ designPairs.length }} 組）。</p>
    <div class="row">
      <button class="primary" @click="start">はじめる</button>
      <RouterLink to="/" class="btn quiet">トップへ戻る</RouterLink>
    </div>
  </div>

  <template v-else-if="s2.phase === 1 && pairIdx < designPairs.length">
    <div class="row no-print" style="justify-content: space-between">
      <span class="muted">フェーズ 1：好きな方を選ぶ（{{ pairIdx + 1 }} / {{ designPairs.length }}）</span>
      <button class="quiet" @click="abort">中断する</button>
    </div>
    <div class="grid2">
      <div v-for="k in ['A', 'B'] as const" :key="k" class="card">
        <DesignMock :spec="pairOf(designPairs[pairIdx].id)[k]" />
        <button class="primary" style="width: 100%; margin-top: 8px" @click="choose(designPairs[pairIdx].id, k)">{{ k === 'A' ? '左' : '右' }}が好き</button>
      </div>
    </div>
  </template>

  <template v-else-if="s2.phase === 2 && trial">
    <div class="row" style="justify-content: space-between">
      <span class="muted">フェーズ 2：選んだ理由（{{ trialIdx + 1 }} / {{ s2.plan!.length }}）</span>
      <button class="quiet" @click="abort">中断する</button>
    </div>
    <div class="card">
      <p><strong>選んだ理由を教えてください。</strong></p>
      <div class="grid2">
        <div style="border: 3px solid var(--primary); border-radius: 12px; padding: 6px">
          <div class="badge real">✔ あなたが選んだ案</div>
          <DesignMock :spec="pairOf(trial.pairId)[shownKey]" />
        </div>
        <div style="opacity: 0.6; padding: 6px">
          <div class="badge">選ばなかった案</div>
          <DesignMock :spec="pairOf(trial.pairId)[otherKey]" />
        </div>
      </div>
      <label for="reason"><p>なぜこちらを選びましたか？</p></label>
      <textarea id="reason" v-model="draft" placeholder="自由に書いてください"></textarea>
      <p><button class="primary" :disabled="!draft.trim()" @click="submitReason">次へ</button></p>
    </div>
  </template>

  <template v-else-if="s2.phase === 3 && s2.plan">
    <div class="card">
      <h2 style="margin-top: 0">フェーズ 3：振り返り</h2>
      <p><strong>いま見た {{ s2.plan.length }} 組の中に、入れ替わっていた（選んだ案と表示が違った）組はありましたか？組ごとに答えてください。</strong></p>
      <div v-for="t in s2.plan" :key="t.pairId" class="card">
        <div>{{ pairOf(t.pairId).hint }}の組</div>
        <div class="muted">あなたの理由：{{ s2.reasons[t.pairId] }}</div>
        <div class="row" style="margin-top: 6px">
          <button class="choice" :aria-pressed="s2.noticed[t.pairId] === true" @click="s2.noticed[t.pairId] = true">入れ替わっていた</button>
          <button class="choice" :aria-pressed="s2.noticed[t.pairId] === false" @click="s2.noticed[t.pairId] = false">入れ替わっていない</button>
        </div>
      </div>
      <button class="primary" :disabled="!allAnswered" @click="toReveal">種明かしを見る</button>
    </div>
  </template>

  <template v-else-if="s2.phase === 'reveal' && result">
    <div class="card">
      <h2 style="margin-top: 0">種明かし</h2>
      <p>実は、{{ s2.plan!.length }} 組のうち <strong>{{ result.swaps }} 組</strong>で、あなたが選ばなかった案を「あなたが選んだ案」として見せていました。あなたが気づいたのは <strong>{{ result.detected }} / {{ result.swaps }} 組</strong>でした。</p>
      <table>
        <thead><tr><th>組</th><th>入れ替え</th><th>あなたが書いた理由</th><th>気づいた？</th></tr></thead>
        <tbody>
          <tr v-for="t in s2.plan!" :key="t.pairId">
            <td>{{ pairOf(t.pairId).hint }}</td>
            <td><strong>{{ t.swapped ? '入れ替えあり' : 'そのまま' }}</strong></td>
            <td>{{ s2.reasons[t.pairId] }}</td>
            <td>{{ s2.noticed[t.pairId] ? '入れ替わっていたと回答' : '入れ替わっていないと回答' }}<span v-if="t.swapped"> → {{ s2.noticed[t.pairId] ? '○ 気づいた' : '× 気づかなかった' }}</span><span v-else-if="s2.noticed[t.pairId]"> → 思い違い</span></td>
          </tr>
        </tbody>
      </table>
      <p v-if="detectionRate !== null">会場全体の検出率（<SimulatedNote />）：<strong>{{ pct(detectionRate) }}</strong>。多くの人は気づかず、入れ替わった案にもっともらしい理由を述べます。</p>
    </div>
    <div class="card">
      <h3>解説</h3>
      <ul>
        <li>人は自分の選択の理由を、その場で作り上げることがある。</li>
        <li>アンケートの「好き」「買いたい」は、実際の行動と一致しないことがある。</li>
        <li>だから、言葉だけでなく行動（実際に選ぶ、買う、使う）を測る。</li>
      </ul>
      <SourceList :items="sources" />
    </div>
    <div class="row">
      <RouterLink to="/stage3" class="btn primary">ステージ 3 へ</RouterLink>
      <button @click="restart">このステージをやり直す</button>
    </div>
  </template>
</template>
