<!-- Stage 3: tag the flawed sentences of decision memos with the four questions, then grade. -->
<script setup lang="ts">
import { computed, ref } from 'vue';
import { memos } from '../Data/Memos';
import { scoreMemo } from '../Logic/DebugScore';
import { progress } from '../Store/Progress';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';
import { QUESTIONS, type Memo, type Question } from '../Types';

const memoIdx = ref(0);
const memo = computed<Memo>(() => memos[memoIdx.value]);
const open = ref<string | null>(null); // sentence currently being tagged

const icon: Record<Question, string> = { comparison: '⇄', target: '◎', metric: '▤', trials: '×N' };
const tagsOf = (m: Memo) => (progress.stage3.tags[m.id] ??= {});
const checked = computed(() => !!progress.stage3.checked[memo.value.id]);
const tags = computed(() => progress.stage3.tags[memo.value.id] ?? {});
const result = computed(() => scoreMemo(memo.value, tags.value));

function toggleTag(sid: string, q: Question) {
  if (checked.value) return;
  const memoTags = tagsOf(memo.value);
  const cur = memoTags[sid] ?? [];
  const next = cur.includes(q) ? cur.filter((x) => x !== q) : [...cur, q];
  if (next.length) memoTags[sid] = next;
  else delete memoTags[sid];
}
function check() {
  progress.stage3.checked[memo.value.id] = true;
  open.value = null;
}
function retry() {
  delete progress.stage3.tags[memo.value.id];
  delete progress.stage3.checked[memo.value.id];
}
function switchMemo(i: number) {
  memoIdx.value = i;
  open.value = null;
}
const bugsOn = (sid: string) => memo.value.bugs.filter((b) => b.sentenceIds.includes(sid));
const pct = (n: number) => `${Math.round(n * 100)}%`;
const allChecked = computed(() => memos.every((m) => progress.stage3.checked[m.id]));
</script>

<template>
  <h1>{{ t('stage3.title') }}</h1>
  <p v-html="t('stage3.intro.html')"></p>

  <div class="row" role="tablist">
    <button v-for="(m, i) in memos" :key="m.id" role="tab" class="choice" :aria-selected="i === memoIdx" :aria-pressed="i === memoIdx" @click="switchMemo(i)">{{ m.level }} {{ localize(m.title) }}<span v-if="progress.stage3.checked[m.id]"> ✔</span></button>
  </div>

  <div class="card">
    <h2 style="margin-top: 0">{{ localize(memo.title) }}</h2>
    <div v-for="s in memo.sentences" :key="s.id" class="sent">
      <button class="s-btn" :class="{ flagged: tags[s.id]?.length, active: open === s.id }" :aria-expanded="open === s.id" :disabled="checked" @click="open = open === s.id ? null : s.id">
        <span class="sid">{{ s.id }}</span>
        <span class="stext">{{ localize(s.text) }}</span>
        <span v-if="tags[s.id]?.length" class="mine">{{ t('stage3.sentenceFlag', { tags: tags[s.id].map((q) => t(`question.${q}`)).join(' / ') }) }}</span>
      </button>

      <div v-if="open === s.id && !checked" class="tagrow">
        <button v-for="q in QUESTIONS" :key="q" class="choice" :aria-pressed="tags[s.id]?.includes(q)" @click="toggleTag(s.id, q)">{{ icon[q] }} {{ t(`question.${q}`) }}</button>
      </div>

      <div v-if="checked" class="verdict">
        <template v-if="bugsOn(s.id).length">
          <div v-for="b in bugsOn(s.id)" :key="b.id">
            <span v-if="result.hitBugIds.includes(b.id)" class="ok">{{ t('stage3.hit', { question: t(`question.${b.question}`) }) }}</span>
            <span v-else-if="result.partialBugIds.includes(b.id)" class="ng">{{ t('stage3.partial', { question: t(`question.${b.question}`) }) }}</span>
            <span v-else class="ng">{{ t('stage3.missed', { question: t(`question.${b.question}`) }) }}</span>
            <div class="muted">{{ localize(b.explanation) }}</div>
          </div>
        </template>
        <div v-else-if="tags[s.id]?.length" class="ng">{{ t('stage3.falsePositive') }}</div>
        <div v-else class="muted">{{ t('stage3.clean') }}</div>
      </div>
    </div>

    <p v-if="!checked">
      <button class="primary" @click="check">{{ t('common.checkAnswer') }}</button>
    </p>
    <template v-else>
      <h3>{{ t('stage3.result', { score: pct(result.score) }) }}</h3>
      <ul class="muted">
        <li>{{ t('stage3.counts', { hit: result.hitBugIds.length, bugs: memo.bugs.length, partial: result.partialBugIds.length, missed: result.missedBugIds.length, fp: result.falsePositives.length }) }}</li>
      </ul>
      <p>{{ localize(memo.note) }}</p>
      <div class="row">
        <button @click="retry">{{ t('stage3.retryMemo') }}</button>
        <button v-if="memoIdx + 1 < memos.length" class="primary" @click="switchMemo(memoIdx + 1)">{{ t('stage3.nextMemo') }}</button>
      </div>
    </template>
  </div>

  <RouterLink v-if="allChecked" to="/summary" class="btn primary">{{ t('stage3.toSummary') }}</RouterLink>
</template>

<style scoped>
.sent {
  margin: 8px 0;
}
.s-btn {
  width: 100%;
  text-align: left;
  justify-content: flex-start;
  flex-wrap: wrap;
  border-color: var(--border);
  color: var(--text);
  padding: 8px 12px;
  height: auto;
}
.s-btn.flagged {
  border-color: var(--warn);
  background: #fff7e0;
}
.s-btn.active {
  border-color: var(--primary);
}
.sid {
  font-weight: 700;
  color: var(--muted);
}
.stext {
  flex: 1 1 200px;
}
.mine {
  font-size: 0.85rem;
  color: var(--warn);
  font-weight: 700;
}
.tagrow {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0 0 8px;
}
.verdict {
  padding: 4px 0 0 12px;
  font-size: 0.92rem;
}
</style>
