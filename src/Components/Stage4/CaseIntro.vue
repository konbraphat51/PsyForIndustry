<!-- Stage 4 intro: the disguised case name and the situation. -->
<script setup lang="ts">
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { MethodComparisonCase } from '../../Types';

defineProps<{ mcCase: MethodComparisonCase }>();
</script>

<template>
  <section class="card" aria-labelledby="s4-intro">
    <h2 id="s4-intro" tabindex="-1" class="head">{{ localize(mcCase.disguisedName) }}</h2>
    <p class="muted">{{ t('stage4.reconstructed') }}</p>
    <p>{{ localize(mcCase.intro) }}</p>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
</style>
