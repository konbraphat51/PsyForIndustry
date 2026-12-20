<!-- Stage 4: choose how to compare, try it on real Many Labs 1 data and see how far the result is from the true effect. -->
<script setup lang="ts">
import { computed, nextTick } from 'vue';
import rawData from '../Data/ManyLabs1.json';
import { countRows, type ManyLabsDataset } from '../Stage4/Dataset.ts';
import { findMedianAge } from '../Stage4/Targets.ts';
import { countChangedSlots, createPlanKey, runPlan, type Plan } from '../Stage4/Plan.ts';
import { MISSION_IDS, MISSIONS, judgeMission } from '../Stage4/Missions.ts';
import { progress, type Stage4Mode } from '../Store/Progress';
import { formatPlan } from '../Components/Stage4/Stage4Format';
import { t } from '../I18n/Translate';
import CardSlots from '../Components/Stage4/CardSlots.vue';
import EffectInfo from '../Components/Stage4/EffectInfo.vue';
import RunResult from '../Components/Stage4/RunResult.vue';
import DotPlot from '../Components/Stage4/DotPlot.vue';
import BreakdownWaterfall from '../Components/Stage4/BreakdownWaterfall.vue';
import MissionBrief from '../Components/Stage4/MissionBrief.vue';
import MissionVerdict from '../Components/Stage4/MissionVerdict.vue';
import NotesPanel from '../Components/Stage4/NotesPanel.vue';

const dataset = rawData as unknown as ManyLabsDataset;
const medianAge = findMedianAge(dataset);
const people = countRows(dataset).toLocaleString('en-US');
const MODES: Stage4Mode[] = [...MISSION_IDS, 'free'];
const SLOTS = ['effect', 'comparison', 'target', 'size'] as const;
const HISTORY_LIMIT = 60;
const BATCH_SIZE = 10;
const bossPlan = MISSIONS.fix.bossPlan;
const bossRun = runPlan(dataset, bossPlan, MISSIONS.fix.bossSeed);

const state = progress.stage4;
const mode = computed(() => state.mode);
const mission = computed(() => (mode.value === 'free' ? null : MISSIONS[mode.value]));
const plan = computed(() => state.plans[mode.value]);
const shown = computed(() => state.shown[mode.value]);
const isShownCurrent = computed(() => !!shown.value && createPlanKey(shown.value.run.plan) === createPlanKey(plan.value));
const history = computed(() => state.history[createPlanKey(plan.value)] ?? []);
const changedCount = computed(() => countChangedSlots(plan.value, bossPlan));
const canRun = computed(() => mode.value !== 'fix' || changedCount.value === 1);
const nextMode = computed(() => MODES[MODES.indexOf(mode.value) + 1] ?? null);

/** Challenges fix the effect; challenge 3 also freezes the other choices once one has been changed. */
const lockedSlots = computed<(keyof Plan)[]>(() => {
  if (!mission.value) return [];
  if (mission.value.id !== 'fix' || changedCount.value === 0) return ['effect'];
  return SLOTS.filter((slot) => slot === 'effect' || plan.value[slot] === bossPlan[slot]);
});

/** Moves keyboard focus to an element once it is rendered. */
async function focusHeading(id: string) {
  await nextTick();
  document.getElementById(id)?.focus();
}

function selectMode(next: Stage4Mode) {
  state.mode = next;
}
function changePlan(next: Plan) {
  state.plans[mode.value] = next;
}
function restoreBossPlan() {
  state.plans.fix = { ...bossPlan };
}
/** Runs the current plan `times` times with fresh seeds, records them and judges the last one in a challenge. */
function run(times = 1) {
  let result = null;
  for (let i = 0; i < times; i++) {
    result = runPlan(dataset, plan.value, state.nextSeed++);
    if (!result) return;
    const key = createPlanKey(result.plan);
    state.history[key] = (state.history[key] ?? []).concat(result.estimate).slice(-HISTORY_LIMIT);
    if (!state.triedPlans.includes(key)) state.triedPlans.push(key);
  }
  if (!result) return;
  const passed = mission.value ? judgeMission(mission.value, result) : null;
  state.shown[mode.value] = { run: result, judged: true, passed };
  state.lastRun = result;
  if (mission.value && passed && !state.cleared.includes(mission.value.id)) state.cleared.push(mission.value.id);
  focusHeading('s4-result');
}
</script>

<template>
  <h1>{{ t('stage4.title') }}</h1>
  <p>{{ t('stage4.intro.1') }}</p>
  <p>{{ t('stage4.intro.2', { venues: dataset.venues.id.length, people }) }}</p>
  <div class="card">
    <h2 style="margin-top: 0">{{ t('stage4.how.title') }}</h2>
    <ol>
      <li>{{ t('stage4.how.1') }}</li>
      <li>{{ t('stage4.how.2') }}</li>
      <li>{{ t('stage4.how.3') }}</li>
    </ol>
  </div>

  <div class="row tabs" role="group" :aria-label="t('stage4.tabs')">
    <button v-for="m in MODES" :key="m" class="choice" :aria-pressed="mode === m" @click="selectMode(m)">
      {{ t(`stage4.tab.${m}`) }}<span v-if="m !== 'free' && state.cleared.includes(m)" class="muted"> {{ t('stage4.tab.cleared') }}</span>
    </button>
  </div>

  <MissionBrief v-if="mission" :mission="mission" :boss-run="bossRun" :median-age="medianAge" :cleared="state.cleared.includes(mission.id)" />
  <p v-else class="muted">{{ t('stage4.free.lead') }}</p>

  <h2>{{ t('stage4.step.1') }}</h2>
  <CardSlots v-if="!mission" :plan="plan" :median-age="medianAge" :locked-slots="lockedSlots" :only="['effect']" @change="changePlan" />
  <EffectInfo :effect="plan.effect" />

  <h2>{{ t('stage4.step.2') }}</h2>
  <CardSlots :plan="plan" :median-age="medianAge" :locked-slots="lockedSlots" :only="['comparison', 'size']" @change="changePlan" />
  <details :key="mode" class="more" :open="mode === 'fix'">
    <summary>{{ t('stage4.target.more') }}</summary>
    <CardSlots :plan="plan" :median-age="medianAge" :locked-slots="lockedSlots" :only="['target']" @change="changePlan" />
  </details>
  <div v-if="mode === 'fix'" class="row swap">
    <p :class="changedCount === 1 ? 'ok' : 'muted'" role="status">{{ t('stage4.fix.changed', { n: changedCount }) }}</p>
    <button v-if="changedCount > 0" type="button" class="quiet" @click="restoreBossPlan">{{ t('stage4.fix.restore') }}</button>
  </div>

  <p class="plan-line">
    <strong>{{ t('stage4.plan.label') }}</strong>{{ t('punct.colon') }}{{ formatPlan(plan, medianAge) }}
  </p>
  <p class="row">
    <button class="primary" :disabled="!canRun" @click="run()">{{ isShownCurrent ? t('stage4.runAgain') : t('stage4.run') }}</button>
    <button v-if="!mission && isShownCurrent" type="button" @click="run(BATCH_SIZE)">{{ t('stage4.run10') }}</button>
  </p>

  <template v-if="shown && isShownCurrent">
    <h2 id="s4-result" tabindex="-1">{{ t('stage4.step.3') }}</h2>
    <MissionVerdict v-if="mission && shown.passed !== null" :mission="mission" :run="shown.run" :passed="shown.passed" />
    <p v-if="mission && shown.passed && nextMode">
      <button class="primary" type="button" @click="selectMode(nextMode)">{{ t('stage4.nextChallenge') }}</button>
    </p>
    <RunResult :run="shown.run" :dataset="dataset" />
    <div class="card">
      <h3 style="margin-top: 0">{{ t('stage4.dots.title') }}</h3>
      <p class="muted">{{ t('stage4.dots.lead') }}</p>
      <DotPlot :values="history" :effect="plan.effect" :truth="shown.run.breakdown.trueEffect" />
    </div>
    <details class="card more">
      <summary>{{ t('stage4.more.breakdown') }}</summary>
      <p class="muted">{{ t('stage4.part.equation') }}</p>
      <BreakdownWaterfall :breakdown="shown.run.breakdown" :estimate="shown.run.estimate" :effect="plan.effect" />
    </details>
  </template>

  <p>
    <RouterLink to="/summary" class="btn">{{ t('stage4.toSummary') }}</RouterLink>
  </p>

  <NotesPanel />
</template>

<style scoped>
.tabs {
  margin: 12px 0;
}
.tabs .choice {
  flex: 1 1 140px;
}
.swap {
  align-items: center;
  margin-top: 8px;
}
.swap p {
  margin: 0;
}
.more {
  margin: 10px 0;
}
.more summary {
  cursor: pointer;
  font-weight: 600;
}
.plan-line {
  margin: 14px 0 8px;
}
</style>
