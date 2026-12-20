<!-- Challenge instructions: the goal in plain words, a hint, and for challenge 3 the boss's plan with its result next to the true effect. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { Mission } from '../../Stage4/Missions.ts';
import { findMissionEffect } from '../../Stage4/Missions.ts';
import type { PlanRun } from '../../Stage4/Plan.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { formatPlan, formatValue } from './Stage4Format';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

const props = defineProps<{ mission: Mission; bossRun: PlanRun | null; medianAge: number; cleared: boolean }>();

const effect = computed(() => findMissionEffect(props.mission));
const effectName = computed(() => localize(stage4Effects[effect.value].name));
const bodyParams = computed(() => ({ effect: effectName.value, tolerance: props.mission.id === 'hit' ? formatValue(props.mission.tolerance, effect.value, false) : '', max: props.mission.id === 'fix' ? formatValue(props.mission.maxError, effect.value, false) : '' }));
</script>

<template>
  <div class="card mission">
    <h2 style="margin-top: 0">
      {{ t(`stage4.mission.${mission.id}.title`) }} <span v-if="cleared" class="badge real">{{ t('stage4.mission.clearedBadge') }}</span>
    </h2>
    <p>{{ t(`stage4.mission.${mission.id}.body`, bodyParams) }}</p>
    <p class="muted">{{ t(`stage4.mission.${mission.id}.hint`) }}</p>
    <blockquote v-if="mission.id === 'fix' && bossRun" class="boss">
      <p>{{ t('stage4.mission.fix.boss') }}</p>
      <p>
        <strong>{{ t('stage4.mission.fix.bossPlan') }}</strong>{{ t('punct.colon') }}{{ formatPlan(mission.bossPlan, medianAge) }}
      </p>
      <p>
        <strong>{{ t('stage4.mission.fix.bossEstimate') }}</strong>{{ t('punct.colon') }}{{ formatValue(bossRun.estimate, effect) }}
      </p>
      <p>
        <strong>{{ t('stage4.mission.fix.bossTruth') }}</strong>{{ t('punct.colon') }}{{ formatValue(bossRun.breakdown.trueEffect, effect) }}
      </p>
    </blockquote>
  </div>
</template>

<style scoped>
.boss {
  margin: 8px 0 0;
  padding: 8px 12px;
  border-left: 4px solid var(--border);
  background: #f3f5f8;
}
.boss p {
  margin: 4px 0;
}
</style>
