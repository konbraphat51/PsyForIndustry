<!-- Stage 3 question phase: the question cards, the ticket counter and the button to move on. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { canOpenQuestion, countRemainingTickets } from '../../Logic/Stage3';
import type { RealCase } from '../../Types';
import QuestionAnswer from './QuestionAnswer.vue';

const props = defineProps<{ realCase: RealCase; openedIds: string[]; locked: boolean }>();
const emit = defineEmits<{ open: [questionId: string]; proceed: [] }>();

const remaining = computed(() => countRemainingTickets(props.realCase, props.openedIds));
</script>

<template>
  <section class="card" aria-labelledby="s3-questions">
    <h2 id="s3-questions" tabindex="-1" class="head">{{ t('stage3.questions.title') }}</h2>
    <p class="muted">{{ t('stage3.questions.intro') }}</p>
    <p class="tickets" aria-live="polite">
      <span aria-hidden="true">{{ '🎟'.repeat(remaining) }}</span>
      {{ t('stage3.tickets', { n: remaining, total: realCase.tickets }) }}
    </p>
    <ul class="cards">
      <li v-for="q in realCase.questions" :key="q.id">
        <QuestionAnswer v-if="openedIds.includes(q.id)" :question="q" />
        <button v-else class="closed" :disabled="locked || !canOpenQuestion(realCase, openedIds, q.id)" @click="emit('open', q.id)">
          <span>{{ localize(q.label) }}</span>
          <span class="cost">{{ t('stage3.cost') }}</span>
        </button>
      </li>
    </ul>
    <p v-if="remaining === 0" class="ok" role="status">{{ t('stage3.ticketsUsedUp') }}</p>
    <button v-else-if="!locked" class="primary" @click="emit('proceed')">{{ t('stage3.toDecision') }}</button>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.tickets {
  font-weight: 700;
}
.cards {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
@media (max-width: 520px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
.closed {
  width: 100%;
  height: 100%;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 8px 12px;
  border-color: var(--border);
  color: var(--text);
}
.cost {
  font-size: 0.8rem;
  color: var(--primary);
}
</style>
