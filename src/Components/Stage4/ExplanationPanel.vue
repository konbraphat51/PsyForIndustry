<!-- Stage 4 explanation: why the measuring methods disagreed. -->
<script setup lang="ts">
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { MethodComparisonCase } from '../../Types';

defineProps<{ mcCase: MethodComparisonCase }>();
</script>

<template>
  <section class="card" aria-labelledby="s4-explanation">
    <h2 id="s4-explanation" tabindex="-1" class="head">{{ t('stage4.explanation.title') }}</h2>
    <ul>
      <li v-for="(e, i) in mcCase.explanation" :key="i">{{ localize(e) }}</li>
    </ul>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
li {
  margin: 6px 0;
}
</style>
