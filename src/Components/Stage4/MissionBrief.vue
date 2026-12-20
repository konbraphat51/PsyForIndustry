<!-- Mission instructions, and after judging, the pass/fail result with the numbers it was based on. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { Mission } from '../../Stage4/Missions.ts';
import type { PlanRun } from '../../Stage4/Plan.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { formatPlan, formatValue } from './Stage4Format';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

const props = defineProps<{ mission: Mission; bossRun: PlanRun | null; medianAge: number; judgedRun: PlanRun | null; passed: boolean | null; cleared: boolean }>();

const effect = computed(() => (props.mission.id === 'fix' ? props.mission.bossPlan.effect : props.mission.effect));
const effectName = computed(() => localize(stage4Effects[effect.value].name));

/** The numbers behind the verdict. */
const detail = computed(() => {
  const run = props.judgedRun;
  if (!run) return '';
  const e = effect.value;
  const b = run.breakdown;
  switch (props.mission.id) {
    case 'hit':
      return t('stage4.mission.hit.detail', { estimate: formatValue(run.estimate, e), truth: formatValue(b.trueEffect, e), gap: formatValue(Math.abs(run.estimate - b.trueEffect), e, false), tolerance: formatValue(props.mission.tolerance, e, false) });
    case 'fool':
      return t('stage4.mission.fool.detail', { estimate: formatValue(run.estimate, e), truth: formatValue(b.trueEffect, e) });
    case 'fix':
      return t('stage4.mission.fix.detail', { bias: formatValue(b.comparisonBias, e), venue: formatValue(b.venueShift, e), sum: formatValue(Math.abs(b.comparisonBias) + Math.abs(b.venueShift), e, false), max: formatValue(props.mission.maxError, e, false) });
  }
  return '';
});
</script>

<template>
  <div class="card mission">
    <h2 style="margin-top: 0">
      {{ t(`stage4.mission.${mission.id}.title`) }} <span v-if="cleared" class="badge real">{{ t('stage4.mission.clearedBadge') }}</span>
    </h2>
    <p v-if="mission.id === 'hit'">{{ t('stage4.mission.hit.body', { effect: effectName, tolerance: formatValue(mission.tolerance, effect, false) }) }}</p>
    <p v-else-if="mission.id === 'fool'">{{ t('stage4.mission.fool.body', { effect: effectName }) }}</p>
    <template v-else>
      <p>{{ t('stage4.mission.fix.body', { max: formatValue(mission.maxError, effect, false) }) }}</p>
      <blockquote class="boss">
        <p>{{ t('stage4.mission.fix.boss') }}</p>
        <p>
          <strong>{{ t('stage4.mission.fix.bossPlan') }}</strong>{{ t('punct.colon') }}{{ formatPlan(mission.bossPlan, medianAge) }}
        </p>
        <p v-if="bossRun">
          <strong>{{ t('stage4.mission.fix.bossEstimate') }}</strong>{{ t('punct.colon') }}{{ formatValue(bossRun.estimate, effect) }}
        </p>
      </blockquote>
    </template>
    <p class="muted">{{ t('stage4.mission.hidden') }}</p>
    <div v-if="judgedRun" class="verdict" role="status">
      <p :class="passed ? 'ok' : 'ng'">{{ passed ? t('stage4.mission.pass') : t('stage4.mission.fail') }}</p>
      <p>{{ detail }}</p>
    </div>
  </div>
</template>

<style scoped>
.boss {
  margin: 8px 0;
  padding: 8px 12px;
  border-left: 4px solid var(--border);
  background: #f3f5f8;
}
.boss p {
  margin: 4px 0;
}
.verdict p {
  margin: 4px 0;
}
.verdict .ok,
.verdict .ng {
  font-size: 1.2rem;
}
</style>
