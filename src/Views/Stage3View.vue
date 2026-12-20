<!-- Stage 3: ask questions about a real, disguised decision memo, decide, then see what happened and the real case. -->
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { realCases } from '../Data/RealCases';
import { countRemainingTickets, createStage3Answer, openQuestion, type Stage3Answer } from '../Logic/Stage3';
import { progress } from '../Store/Progress';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';
import type { Confidence, RealCase } from '../Types';
import CaseBriefing from '../Components/Stage3/CaseBriefing.vue';
import QuestionBoard from '../Components/Stage3/QuestionBoard.vue';
import DecisionForm from '../Components/Stage3/DecisionForm.vue';
import OutcomeColumns from '../Components/Stage3/OutcomeColumns.vue';
import CaseReveal from '../Components/Stage3/CaseReveal.vue';

const isDone = (c: RealCase) => progress.stage3.answers[c.id]?.phase === 'reveal';
const firstOpen = realCases.findIndex((c) => !isDone(c));
const caseIdx = ref(firstOpen < 0 ? 0 : firstOpen);

const current = computed<RealCase>(() => realCases[caseIdx.value]);
const answer = computed<Stage3Answer>(() => progress.stage3.answers[current.value.id] ?? createStage3Answer());
const phase = computed(() => answer.value.phase);
const allDone = computed(() => realCases.every(isDone));

/** Saves a change to the current case's answer. */
function updateAnswer(patch: Partial<Stage3Answer>) {
  progress.stage3.answers[current.value.id] = { ...answer.value, ...patch };
}

/** Moves keyboard focus to a section heading once it is rendered. */
async function focusHeading(id: string) {
  await nextTick();
  document.getElementById(id)?.focus();
}

function start() {
  updateAnswer({ phase: 'questions' });
  focusHeading('s3-questions');
}
function open(questionId: string) {
  const openedIds = openQuestion(current.value, answer.value.openedIds, questionId);
  // Running out of tickets unlocks the decision without moving focus away from the answer just opened.
  updateAnswer({ openedIds, phase: countRemainingTickets(current.value, openedIds) === 0 ? 'decision' : 'questions' });
}
function proceed() {
  updateAnswer({ phase: 'decision' });
  focusHeading('s3-decision');
}
function decide(decisionId: string, confidence: Confidence) {
  updateAnswer({ decisionId, confidence, phase: 'outcome' });
  focusHeading('s3-outcome');
}
function reveal() {
  updateAnswer({ phase: 'reveal' });
  focusHeading('s3-reveal');
}
function retry() {
  delete progress.stage3.answers[current.value.id];
}
function switchCase(i: number) {
  caseIdx.value = i;
}
</script>

<template>
  <h1>{{ t('stage3.title') }}</h1>
  <p>{{ t('stage3.intro') }}</p>

  <div class="row" role="group" :aria-label="t('stage3.caseTabs')">
    <button v-for="(c, i) in realCases" :key="c.id" class="choice" :aria-pressed="i === caseIdx" @click="switchCase(i)">
      {{ '☆'.repeat(c.difficulty) }} {{ localize(c.disguisedName) }}<span v-if="isDone(c)" class="muted"> {{ t('stage3.done') }}</span>
    </button>
  </div>

  <CaseBriefing :real-case="current" />

  <p v-if="phase === 'briefing'">
    <button class="primary" @click="start">{{ t('stage3.start') }}</button>
  </p>

  <QuestionBoard v-if="phase === 'questions' || phase === 'decision'" :real-case="current" :opened-ids="answer.openedIds" :locked="phase === 'decision'" @open="open" @proceed="proceed" />

  <DecisionForm v-if="phase === 'decision'" :key="current.id" :real-case="current" @submit="decide" />

  <OutcomeColumns v-if="(phase === 'outcome' || phase === 'reveal') && answer.decisionId && answer.confidence" :real-case="current" :opened-ids="answer.openedIds" :decision-id="answer.decisionId" :confidence="answer.confidence" />

  <p v-if="phase === 'outcome'">
    <button class="primary" @click="reveal">{{ t('stage3.toReveal') }}</button>
  </p>

  <template v-if="phase === 'reveal'">
    <CaseReveal :real-case="current" :opened-ids="answer.openedIds" />
    <div class="row">
      <button @click="retry">{{ t('stage3.retryCase') }}</button>
      <button v-if="caseIdx + 1 < realCases.length" class="primary" @click="switchCase(caseIdx + 1)">{{ t('stage3.nextCase') }}</button>
    </div>
  </template>

  <p v-if="allDone" class="row">
    <RouterLink to="/stage4" class="btn primary">{{ t('stage3.toStage4') }}</RouterLink>
    <RouterLink to="/summary" class="btn">{{ t('stage3.toSummary') }}</RouterLink>
  </p>
</template>
