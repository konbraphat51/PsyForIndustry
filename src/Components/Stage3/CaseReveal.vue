<!-- Stage 3 reveal: the real name, hidden names, which key questions were asked, the checks each card mainly relates to, and sources. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import { countOpenedKeys } from '../../Logic/Stage3';
import type { CaseQuestion, RealCase } from '../../Types';
import SourceList from '../SourceList.vue';

const props = defineProps<{ realCase: RealCase; openedIds: string[] }>();

const keys = computed(() => props.realCase.questions.filter((q) => q.isKey));
const others = computed(() => props.realCase.questions.filter((q) => !q.isKey));
const keyCount = computed(() => countOpenedKeys(props.realCase, props.openedIds));
const describeMainly = (q: CaseQuestion) => t('stage3.reveal.mainly', { questions: q.relatedQuestions.map((x) => t(`question.${x}`)).join(' / ') });
const groups = computed(() => [
  { id: 'keys', title: t('stage3.reveal.keys'), questions: keys.value },
  { id: 'others', title: t('stage3.reveal.others'), questions: others.value },
]);
</script>

<template>
  <section class="card" aria-labelledby="s3-reveal">
    <p class="muted label">{{ t('stage3.reveal.title') }}</p>
    <h2 id="s3-reveal" tabindex="-1" class="head">{{ localize(realCase.realName) }}</h2>

    <h3>{{ t('stage3.reveal.names') }}</h3>
    <table>
      <thead>
        <tr>
          <th>{{ t('stage3.reveal.hidden') }}</th>
          <th>{{ t('stage3.reveal.real') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ localize(realCase.disguisedName) }}</td>
          <td>{{ localize(realCase.realName) }}</td>
        </tr>
        <tr v-for="(n, i) in realCase.maskedNames" :key="i">
          <td>{{ localize(n.masked) }}</td>
          <td>{{ localize(n.real) }}</td>
        </tr>
      </tbody>
    </table>

    <template v-for="g in groups" :key="g.id">
      <h3>{{ g.title }}</h3>
      <p v-if="g.id === 'keys'" class="ok">{{ t('stage3.reveal.keysCount', { opened: keyCount.opened, total: keyCount.total }) }}</p>
      <ul class="plain">
        <li v-for="q in g.questions" :key="q.id" class="item">
          <div>
            <strong>{{ localize(q.label) }}</strong>
            <span :class="openedIds.includes(q.id) ? 'asked' : 'notasked'">{{ openedIds.includes(q.id) ? t('stage3.reveal.asked') : t('stage3.reveal.notAsked') }}</span>
          </div>
          <div class="muted">{{ localize(q.answer) }}</div>
          <div class="mainly">{{ describeMainly(q) }}</div>
          <div v-if="q.revealNote">→ {{ localize(q.revealNote) }}</div>
          <div v-if="q.source" class="muted">{{ q.source }}</div>
        </li>
      </ul>
    </template>

    <h3>{{ t('stage3.reveal.factSources') }}</h3>
    <ol class="muted">
      <li v-for="(f, i) in realCase.hindsightFacts" :key="i">{{ f.source }}</li>
    </ol>
    <SourceList :items="realCase.sources" />
  </section>
</template>

<style scoped>
.label {
  margin: 0;
}
.head {
  margin-top: 0;
}
.plain {
  list-style: none;
  padding: 0;
}
.item {
  border-left: 3px solid var(--border);
  padding: 4px 10px;
  margin: 8px 0;
}
.asked,
.notasked {
  font-size: 0.82rem;
  margin-left: 6px;
  white-space: nowrap;
}
.asked {
  color: var(--ok);
  font-weight: 700;
}
.notasked {
  color: var(--muted);
}
.mainly {
  font-size: 0.88rem;
  color: var(--primary);
}
</style>
