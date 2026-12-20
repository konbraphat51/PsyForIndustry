<!-- Stage 4 reveal: the real case name, the names hidden during play, and the sources. -->
<script setup lang="ts">
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { MethodComparisonCase } from '../../Types';
import SourceList from '../SourceList.vue';

defineProps<{ mcCase: MethodComparisonCase }>();
</script>

<template>
  <section class="card" aria-labelledby="s4-reveal">
    <p class="muted label">{{ t('stage4.reveal.title') }}</p>
    <h2 id="s4-reveal" tabindex="-1" class="head">{{ localize(mcCase.realName) }}</h2>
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
          <td>{{ localize(mcCase.disguisedName) }}</td>
          <td>{{ localize(mcCase.realName) }}</td>
        </tr>
        <tr v-for="(n, i) in mcCase.maskedNames" :key="i">
          <td>{{ localize(n.masked) }}</td>
          <td>{{ localize(n.real) }}</td>
        </tr>
      </tbody>
    </table>
    <SourceList :items="mcCase.sources" />
    <p v-if="mcCase.sourceNote" class="muted">{{ localize(mcCase.sourceNote) }}</p>
  </section>
</template>

<style scoped>
.label {
  margin: 0;
}
.head {
  margin-top: 0;
}
</style>
