<!-- Pass/fail of the latest run in a challenge, with the numbers the verdict is based on. -->
<script setup lang="ts">
import { computed } from 'vue';
import { findMissionEffect, type Mission } from '../../Stage4/Missions.ts';
import type { PlanRun } from '../../Stage4/Plan.ts';
import { formatValue } from './Stage4Format';
import { t } from '../../I18n/Translate';

const props = defineProps<{ mission: Mission; run: PlanRun; passed: boolean }>();

/** The numbers behind the verdict. */
const detail = computed(() => {
  const { run, mission } = props;
  const e = findMissionEffect(mission);
  const b = run.breakdown;
  switch (mission.id) {
    case 'hit':
      return t('stage4.mission.hit.detail', { estimate: formatValue(run.estimate, e), truth: formatValue(b.trueEffect, e), gap: formatValue(Math.abs(run.estimate - b.trueEffect), e, false), tolerance: formatValue(mission.tolerance, e, false) });
    case 'fool':
      return t('stage4.mission.fool.detail', { estimate: formatValue(run.estimate, e), truth: formatValue(b.trueEffect, e) });
    case 'fix':
      return t('stage4.mission.fix.detail', { bias: formatValue(b.comparisonBias, e), venue: formatValue(b.venueShift, e), sum: formatValue(Math.abs(b.comparisonBias) + Math.abs(b.venueShift), e, false), max: formatValue(mission.maxError, e, false) });
  }
  return '';
});
</script>

<template>
  <div class="card verdict" role="status">
    <p :class="passed ? 'ok' : 'ng'">{{ passed ? t('stage4.mission.pass') : t('stage4.mission.fail') }}</p>
    <p>{{ detail }}</p>
  </div>
</template>

<style scoped>
.verdict p {
  margin: 4px 0;
}
.verdict .ok,
.verdict .ng {
  font-size: 1.2rem;
  font-weight: 700;
}
</style>
