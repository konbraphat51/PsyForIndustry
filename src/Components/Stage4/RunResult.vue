<!-- One run: your result in large type, next to the true effect, with the biggest cause of the gap and (folded) the venues and group sizes used. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { ManyLabsDataset } from '../../Stage4/Dataset.ts';
import { CLOSE_RATIO, findLargestCause, SAMPLE_PER_GROUP, type PlanRun } from '../../Stage4/Plan.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { formatValue, formatVenue } from './Stage4Format';
import TruthCompare from './TruthCompare.vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

const props = defineProps<{ run: PlanRun; dataset: ManyLabsDataset }>();

/** Venue line: a single venue, one venue per side, or counts when all venues are used. */
const venueLines = computed(() => {
  const { run, dataset } = props;
  if (run.plan.size === 'allVenues20') {
    if (run.plan.comparison === 'c1') return [t('stage4.result.allVenues', { n: run.treatmentVenues.length })];
    return [t('stage4.result.sideVenues', { side: t('stage4.effect.treatment'), n: run.treatmentVenues.length, which: t(`stage4.comparison.${run.plan.comparison}.treatmentSide`) }), t('stage4.result.sideVenues', { side: t('stage4.effect.comparison'), n: run.comparisonVenues.length, which: t(`stage4.comparison.${run.plan.comparison}.comparisonSide`) })];
  }
  if (run.plan.comparison === 'c1') return [t('stage4.result.venue', { venue: formatVenue(dataset, run.treatmentVenues[0]) })];
  return [t('stage4.result.sideVenue', { side: t('stage4.effect.treatment'), venue: formatVenue(dataset, run.treatmentVenues[0]) }), t('stage4.result.sideVenue', { side: t('stage4.effect.comparison'), venue: formatVenue(dataset, run.comparisonVenues[0]) })];
});

/** True when some venue had fewer than 20 people in a group, so everyone there was used. */
const cause = computed(() => {
  const b = props.run.breakdown;
  const id = findLargestCause(b);
  return Math.abs(b[id]) < CLOSE_RATIO * Math.abs(b.trueEffect) ? null : id;
});

const isShort = computed(() => {
  const { run } = props;
  if (run.plan.size === 'oneVenueAll') return false;
  return run.treatmentCount < SAMPLE_PER_GROUP * run.treatmentVenues.length || run.comparisonCount < SAMPLE_PER_GROUP * run.comparisonVenues.length;
});
</script>

<template>
  <div class="card result">
    <p class="label">{{ t('stage4.result.title') }}</p>
    <p class="big">{{ formatValue(run.estimate, run.plan.effect) }}</p>
    <p class="muted">{{ t('stage4.result.meaning', { outcome: localize(stage4Effects[run.plan.effect].outcome) }) }}</p>
    <TruthCompare :estimate="run.estimate" :truth="run.breakdown.trueEffect" :effect="run.plan.effect" />
    <h3>{{ t('stage4.why.title') }}</h3>
    <p v-if="cause">{{ t('stage4.why.body', { part: t(`stage4.part.${cause}`), value: formatValue(run.breakdown[cause], run.plan.effect), meaning: t(`stage4.part.${cause}.meaning`) }) }}</p>
    <p v-else>{{ t('stage4.why.close') }}</p>
    <details>
      <summary>{{ t('stage4.more.used') }}</summary>
      <ul>
        <li v-for="line in venueLines" :key="line">{{ line }}</li>
        <li>{{ t('stage4.result.counts', { treatment: run.treatmentCount, comparison: run.comparisonCount }) }}</li>
      </ul>
      <p v-if="isShort" class="muted">{{ t('stage4.result.short') }}</p>
    </details>
  </div>
</template>

<style scoped>
.label {
  margin: 0;
  font-weight: 700;
}
.big {
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}
</style>
