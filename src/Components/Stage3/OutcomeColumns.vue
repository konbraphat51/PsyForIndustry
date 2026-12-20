<!-- Stage 3 result phase: what the player knew vs. what came out later, then feedback on the chosen decision. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { Confidence, RealCase } from '../../Types';
import QuestionAnswer from './QuestionAnswer.vue';

const props = defineProps<{ realCase: RealCase; openedIds: string[]; decisionId: string; confidence: Confidence }>();

const opened = computed(() => props.realCase.questions.filter((q) => props.openedIds.includes(q.id)));
const chosen = computed(() => props.realCase.options.find((o) => o.id === props.decisionId));
const others = computed(() => props.realCase.options.filter((o) => o.id !== props.decisionId));
</script>

<template>
  <section class="card" aria-labelledby="s3-outcome">
    <h2 id="s3-outcome" tabindex="-1" class="head">{{ t('stage3.outcome.title') }}</h2>
    <p v-if="chosen">{{ t('stage3.outcome.yourChoice', { decision: localize(chosen.label), confidence: t(`confidence.${confidence}`) }) }}</p>
    <div class="cols">
      <div>
        <h3>{{ t('stage3.outcome.known') }}</h3>
        <ul v-if="opened.length" class="plain">
          <li v-for="q in opened" :key="q.id"><QuestionAnswer :question="q" /></li>
        </ul>
        <p v-else class="muted">{{ t('stage3.outcome.knownNone') }}</p>
      </div>
      <div>
        <h3>{{ t('stage3.outcome.later') }}</h3>
        <p class="outcome">{{ localize(realCase.outcome) }}</p>
        <ol class="facts">
          <li v-for="(f, i) in realCase.hindsightFacts" :key="i">{{ localize(f.text) }}</li>
        </ol>
      </div>
    </div>
    <div v-if="chosen" class="feedback">
      <h3>{{ t('stage3.outcome.feedback') }}</h3>
      <p>{{ localize(chosen.feedback) }}</p>
    </div>
    <details>
      <summary>{{ t('stage3.outcome.otherOptions') }}</summary>
      <dl>
        <template v-for="o in others" :key="o.id">
          <dt>{{ localize(o.label) }}</dt>
          <dd>{{ localize(o.feedback) }}</dd>
        </template>
      </dl>
    </details>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
@media (max-width: 600px) {
  .cols {
    grid-template-columns: 1fr;
  }
}
.plain {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 8px;
}
.outcome {
  font-weight: 700;
}
.facts li {
  margin: 6px 0;
}
.feedback {
  border-top: 1px solid var(--border);
}
summary {
  cursor: pointer;
  min-height: var(--tap);
  display: flex;
  align-items: center;
  color: var(--primary);
}
dt {
  font-weight: 700;
}
dd {
  margin: 0 0 8px 1em;
}
</style>
