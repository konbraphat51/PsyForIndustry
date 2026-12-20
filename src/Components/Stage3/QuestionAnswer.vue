<!-- The answer of an opened question card; "not on record" answers are greyed out with a hint. -->
<script setup lang="ts">
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { CaseQuestion } from '../../Types';

defineProps<{ question: CaseQuestion }>();
</script>

<template>
  <div class="qa" :class="{ norecord: question.availability === 'no-record' }">
    <div class="q">{{ localize(question.label) }}</div>
    <div class="a">
      <span v-if="question.availability === 'no-record'" class="tag">{{ t('stage3.noRecord') }}</span>
      {{ localize(question.answer) }}
    </div>
    <div v-if="question.availability === 'no-record'" class="hint">{{ t('stage3.noRecordHint') }}</div>
  </div>
</template>

<style scoped>
.qa {
  border: 2px solid var(--primary);
  border-radius: 8px;
  padding: 8px 12px;
  background: #f3f7fd;
}
.q {
  font-weight: 700;
}
.norecord {
  border-color: #9aa3ae;
  border-style: dashed;
  background: #eceef1;
  color: #4a525c;
}
.tag {
  display: inline-block;
  font-size: 0.78rem;
  padding: 0 8px;
  border-radius: 999px;
  background: #9aa3ae;
  color: #fff;
}
.hint {
  font-size: 0.82rem;
  color: var(--muted);
}
</style>
