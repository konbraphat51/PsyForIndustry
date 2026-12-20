<!-- Stage 4: fix a criterion first, then see how each way of measuring judges the same decision. -->
<script setup lang="ts">
import { computed, nextTick } from 'vue';
import { methodComparisonCases } from '../Data/MethodComparison';
import { createStage4Run, decideAtCurrent, findNextPhase, lockCriterion, setCriterion, setPrediction, showNextEstimate, canCompare, type Stage4Phase, type Stage4Run } from '../Logic/Stage4';
import { progress } from '../Store/Progress';
import { t } from '../I18n/Translate';
import type { MethodComparisonCase } from '../Types';
import CaseIntro from '../Components/Stage4/CaseIntro.vue';
import CriterionForm from '../Components/Stage4/CriterionForm.vue';
import StepsPanel from '../Components/Stage4/StepsPanel.vue';
import ComparisonPanel from '../Components/Stage4/ComparisonPanel.vue';
import ExplanationPanel from '../Components/Stage4/ExplanationPanel.vue';
import ReflectionForm from '../Components/Stage4/ReflectionForm.vue';
import MethodReveal from '../Components/Stage4/MethodReveal.vue';

const PHASES: Stage4Phase[] = ['intro', 'criterion', 'steps', 'comparison', 'explanation', 'reflection', 'reveal'];
const mainCase = methodComparisonCases[0];
const secondCase = methodComparisonCases[1] ?? null;

const current = computed<MethodComparisonCase>(() => methodComparisonCases.find((c) => c.id === progress.stage4.current) ?? mainCase);
const run = computed<Stage4Run>(() => progress.stage4.runs[current.value.id] ?? createStage4Run(current.value));
const isMain = computed(() => current.value.id === mainCase.id);
/** True once the run has reached `phase` (each section stays visible afterwards). */
const reached = (phase: Stage4Phase) => PHASES.indexOf(run.value.phase) >= PHASES.indexOf(phase);

/** Saves the current case's run. */
function save(next: Stage4Run) {
  progress.stage4.runs[current.value.id] = next;
}

/** Moves keyboard focus to a heading once it is rendered. */
async function focusHeading(id: string) {
  await nextTick();
  document.getElementById(id)?.focus();
}

/** Goes to the next phase and focuses its heading. */
function advance() {
  const phase = findNextPhase(current.value, run.value.phase);
  save({ ...run.value, phase });
  focusHeading(`s4-${phase}`);
}
function lock() {
  save(lockCriterion(current.value, run.value));
  focusHeading('s4-step-1');
}
function decide() {
  save(decideAtCurrent(current.value, run.value));
  focusHeading('s4-decided');
}
function next() {
  save(showNextEstimate(current.value, run.value));
  focusHeading(`s4-step-${run.value.shownCount}`);
}
function compare() {
  if (canCompare(current.value, run.value)) advance();
}
function switchCase(c: MethodComparisonCase) {
  progress.stage4.current = c.id;
  focusHeading('s4-intro');
}
</script>

<template>
  <h1>{{ t('stage4.title') }}</h1>
  <p>{{ t('stage4.lead') }}</p>
  <template v-if="!isMain">
    <p class="muted">{{ t('stage4.secondLead') }}</p>
    <p>
      <button @click="switchCase(mainCase)">{{ t('stage4.backToMain') }}</button>
    </p>
  </template>

  <CaseIntro :mc-case="current" />
  <p v-if="run.phase === 'intro'">
    <button class="primary" @click="advance">{{ t('stage4.start') }}</button>
  </p>

  <CriterionForm v-if="reached('criterion')" :mc-case="current" :run="run" @criterion="(v) => save(setCriterion(current, run, v))" @predict="(id) => save(setPrediction(current, run, id))" @lock="lock" />

  <StepsPanel v-if="reached('steps')" :mc-case="current" :run="run" :active="run.phase === 'steps'" @decide="decide" @next="next" @compare="compare" />

  <template v-if="reached('comparison')">
    <ComparisonPanel :mc-case="current" :run="run" />
    <p v-if="run.phase === 'comparison'">
      <button class="primary" @click="advance">{{ t('stage4.toExplanation') }}</button>
    </p>
  </template>

  <template v-if="reached('explanation')">
    <ExplanationPanel :mc-case="current" />
    <p v-if="run.phase === 'explanation'">
      <button class="primary" @click="advance">{{ current.reflection ? t('stage4.toReflection') : t('stage4.toReveal') }}</button>
    </p>
  </template>

  <template v-if="reached('reflection') && current.reflection">
    <ReflectionForm :prompt="current.reflection.prompt" :follow-up="current.reflection.followUp" :text="run.reflection" @update="(text) => save({ ...run, reflection: text })" />
    <p v-if="run.phase === 'reflection'">
      <button class="primary" @click="advance">{{ t('stage4.toReveal') }}</button>
    </p>
  </template>

  <template v-if="run.phase === 'reveal'">
    <MethodReveal :mc-case="current" />
    <div class="row">
      <button v-if="isMain && secondCase" class="primary" @click="switchCase(secondCase)">{{ t('stage4.second') }}</button>
      <button v-if="!isMain" @click="switchCase(mainCase)">{{ t('stage4.backToMain') }}</button>
      <RouterLink to="/summary" class="btn">{{ t('stage4.toSummary') }}</RouterLink>
    </div>
  </template>
</template>
