<!-- Stage 3 briefing: the disguised name, era and memo of a case, plus the "rebuilt from real records" note. -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { RealCase } from '../../Types';

const props = defineProps<{ realCase: RealCase }>();

const stars = computed(() => '☆'.repeat(props.realCase.difficulty));
</script>

<template>
  <section class="card" aria-labelledby="s3-briefing">
    <p class="muted meta">{{ t('stage3.difficulty', { stars }) }} · {{ localize(realCase.era) }}</p>
    <h2 id="s3-briefing" class="name">{{ localize(realCase.disguisedName) }}</h2>
    <p class="rebuilt">{{ t('stage3.reconstructed') }}</p>
    <h3>{{ t('stage3.memo') }}</h3>
    <blockquote class="memo">{{ localize(realCase.memo) }}</blockquote>
    <p class="prompt">{{ localize(realCase.decisionPrompt) }}</p>
  </section>
</template>

<style scoped>
.meta {
  margin: 0;
}
.name {
  margin-top: 0;
}
.rebuilt {
  font-size: 0.88rem;
  background: var(--notice-bg);
  border-radius: 6px;
  padding: 4px 10px;
  display: inline-block;
  margin: 0;
}
.memo {
  margin: 0;
  padding: 10px 14px;
  border-left: 4px solid var(--border);
  background: #f8f9fb;
}
.prompt {
  font-weight: 700;
  margin-bottom: 0;
}
</style>
