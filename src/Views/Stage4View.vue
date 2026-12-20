<!-- Stage 4: build a comparison plan from cards, run it on real Many Labs 1 data and see what the result is made of. -->
<script setup lang="ts">
import { computed, nextTick } from 'vue';
import rawData from '../Data/ManyLabs1.json';
import { countRows, type ManyLabsDataset } from '../Stage4/Dataset.ts';
import { findMedianAge } from '../Stage4/Targets.ts';
import { countChangedSlots, createPlanKey, runPlan, type Plan } from '../Stage4/Plan.ts';
import { MISSION_IDS, MISSIONS, judgeMission } from '../Stage4/Missions.ts';
import { progress, type Stage4Mode } from '../Store/Progress';
import { t } from '../I18n/Translate';
import CardSlots from '../Components/Stage4/CardSlots.vue';
import EffectInfo from '../Components/Stage4/EffectInfo.vue';
import RunResult from '../Components/Stage4/RunResult.vue';
import DotPlot from '../Components/Stage4/DotPlot.vue';
import BreakdownWaterfall from '../Components/Stage4/BreakdownWaterfall.vue';
import MissionBrief from '../Components/Stage4/MissionBrief.vue';
import NotesPanel from '../Components/Stage4/NotesPanel.vue';

const dataset = rawData as unknown as ManyLabsDataset;
const medianAge = findMedianAge(dataset);
const people = countRows(dataset).toLocaleString('en-US');
const MODES: Stage4Mode[] = ['free', ...MISSION_IDS];
const SLOTS = ['effect', 'comparison', 'target', 'size'] as const;
const HISTORY_LIMIT = 60;
const bossPlan = MISSIONS.fix.bossPlan;
const bossRun = runPlan(dataset, bossPlan, MISSIONS.fix.bossSeed);

const state = progress.stage4;
const mode = computed(() => state.mode);
const mission = computed(() => (mode.value === 'free' ? null : MISSIONS[mode.value]));
const plan = computed(() => state.plans[mode.value]);
const shown = computed(() => state.shown[mode.value]);
const isShownCurrent = computed(() => !!shown.value && createPlanKey(shown.value.run.plan) === createPlanKey(plan.value));
const history = computed(() => state.history[createPlanKey(plan.value)] ?? []);
const isRevealed = computed(() => mode.value === 'free' || !!shown.value?.judged);
const changedCount = computed(() => countChangedSlots(plan.value, bossPlan));
const canRun = computed(() => mode.value !== 'fix' || changedCount.value === 1);

/** Missions fix the effect; mission 3 also freezes the other slots once one card has been swapped. */
const lockedSlots = computed<(keyof Plan)[]>(() => {
  if (!mission.value) return [];
  if (mission.value.id !== 'fix' || changedCount.value === 0) return ['effect'];
  return SLOTS.filter((slot) => slot === 'effect' || plan.value[slot] === bossPlan[slot]);
});

/** Moves keyboard focus to a section heading once it is rendered. */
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
/** Runs the current plan with a fresh seed and records it. */
function run() {
  const result = runPlan(dataset, plan.value, state.nextSeed++);
  if (!result) return;
  const key = createPlanKey(result.plan);
  state.history[key] = (state.history[key] ?? []).concat(result.estimate).slice(-HISTORY_LIMIT);
  if (!state.triedPlans.includes(key)) state.triedPlans.push(key);
  state.shown[mode.value] = { run: result, judged: false, passed: null };
  state.lastRun = result;
  focusHeading('s4-result');
}
/** Judges the shown run against the current mission and reveals the breakdown. */
function judge() {
  if (!mission.value || !shown.value) return;
  const passed = judgeMission(mission.value, shown.value.run);
  state.shown[mode.value] = { ...shown.value, judged: true, passed };
  if (passed && !state.cleared.includes(mission.value.id)) state.cleared.push(mission.value.id);
  focusHeading('s4-mission');
}
</script>

<template>
  <h1>{{ t('stage4.title') }}</h1>
  <p>{{ t('stage4.intro.1') }}</p>
  <p>{{ t('stage4.intro.2', { venues: dataset.venues.id.length, people }) }}</p>

  <div class="row tabs" role="group" :aria-label="t('stage4.tabs')">
    <button v-for="m in MODES" :key="m" class="choice" :aria-pressed="mode === m" @click="selectMode(m)">
      {{ t(`stage4.tab.${m}`) }}<span v-if="m !== 'free' && state.cleared.includes(m)" class="muted"> {{ t('stage4.tab.cleared') }}</span>
    </button>
  </div>

  <div v-if="mission" id="s4-mission" tabindex="-1">
    <MissionBrief :mission="mission" :boss-run="bossRun" :median-age="medianAge" :judged-run="shown?.judged ? shown.run : null" :passed="shown?.judged ? shown.passed : null" :cleared="state.cleared.includes(mission.id)" />
  </div>
  <p v-else class="muted">{{ t('stage4.free.lead') }}</p>

  <h2>{{ t('stage4.cards.title') }}</h2>
  <CardSlots :plan="plan" :median-age="medianAge" :locked-slots="lockedSlots" @change="changePlan" />
  <div v-if="mode === 'fix'" class="row swap">
    <p :class="changedCount === 1 ? 'ok' : 'muted'" role="status">{{ t('stage4.fix.changed', { n: changedCount }) }}</p>
    <button v-if="changedCount > 0" type="button" class="quiet" @click="restoreBossPlan">{{ t('stage4.fix.restore') }}</button>
  </div>

  <EffectInfo :effect="plan.effect" />

  <p>
    <button class="primary" :disabled="!canRun" @click="run">{{ isShownCurrent ? t('stage4.runAgain') : t('stage4.run') }}</button>
  </p>

  <template v-if="shown && isShownCurrent">
    <h2 id="s4-result" tabindex="-1">{{ t('stage4.result.heading') }}</h2>
    <RunResult :run="shown.run" :dataset="dataset" />
    <p v-if="mission && !shown.judged">
      <button class="primary" @click="judge">{{ t('stage4.judge') }}</button>
    </p>
    <div class="card">
      <h3 style="margin-top: 0">{{ t('stage4.dots.title') }}</h3>
      <DotPlot :values="history" :effect="plan.effect" :truth="isRevealed ? shown.run.breakdown.trueEffect : null" />
    </div>
    <div v-if="isRevealed" class="card">
      <h3 style="margin-top: 0">{{ t('stage4.part.title') }}</h3>
      <BreakdownWaterfall :breakdown="shown.run.breakdown" :estimate="shown.run.estimate" :effect="plan.effect" />
    </div>
    <p v-else class="muted">{{ t('stage4.part.hidden') }}</p>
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
</style>
