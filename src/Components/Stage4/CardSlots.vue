<!-- Choice groups for the plan (effect, comparison, target, size); `only` picks which ones to show. One toggle per choice, keyboard operable. -->
<script setup lang="ts">
import { EFFECT_IDS } from '../../Stage4/Dataset.ts';
import { TARGET_IDS } from '../../Stage4/Targets.ts';
import { COMPARISON_IDS, SIZE_IDS, type Plan } from '../../Stage4/Plan.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

type Slot = keyof Plan;

const props = defineProps<{ plan: Plan; medianAge: number; lockedSlots: Slot[]; only: Slot[] }>();
const emit = defineEmits<{ change: [plan: Plan] }>();

/** Cards of each slot with their labels and optional hints. */
const slots: { slot: Slot; cards: { id: string; label: () => string; hint?: () => string }[] }[] = [
  { slot: 'effect', cards: EFFECT_IDS.map((id) => ({ id, label: () => localize(stage4Effects[id].name) })) },
  { slot: 'comparison', cards: COMPARISON_IDS.map((id) => ({ id, label: () => t(`stage4.comparison.${id}`), hint: () => t(`stage4.comparison.${id}.hint`) })) },
  { slot: 'target', cards: TARGET_IDS.map((id) => ({ id, label: () => t(`stage4.target.${id}`, { age: props.medianAge }) })) },
  { slot: 'size', cards: SIZE_IDS.map((id) => ({ id, label: () => t(`stage4.size.${id}`), hint: () => t(`stage4.size.${id}.hint`) })) },
];

/** Selects a card in a slot. */
function choose(slot: Slot, id: string) {
  emit('change', { ...props.plan, [slot]: id } as Plan);
}
</script>

<template>
  <div class="slots">
    <fieldset v-for="s in slots.filter((x) => only.includes(x.slot))" :key="s.slot" class="slot" :disabled="lockedSlots.includes(s.slot)">
      <legend>
        {{ t(`stage4.slot.${s.slot}`) }}<span v-if="lockedSlots.includes(s.slot)" class="muted"> {{ t('stage4.slot.locked') }}</span>
      </legend>
      <button v-for="c in s.cards" :key="c.id" type="button" class="choice card-toggle" :aria-pressed="plan[s.slot] === c.id" @click="choose(s.slot, c.id)">
        <span>
          {{ c.label() }}
          <span v-if="c.hint" class="hint">{{ c.hint() }}</span>
        </span>
      </button>
    </fieldset>
  </div>
</template>

<style scoped>
.slots {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 560px) {
  .slots {
    grid-template-columns: 1fr;
  }
}
.slot {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 8px 10px 10px;
  margin: 0;
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.slot[disabled] {
  opacity: 0.75;
}
legend {
  font-weight: 700;
  padding: 0 4px;
}
.card-toggle {
  flex: none;
  justify-content: flex-start;
  text-align: left;
  width: 100%;
  padding: 6px 12px;
}
.hint {
  display: block;
  font-size: 0.82rem;
  color: var(--muted);
}
</style>
