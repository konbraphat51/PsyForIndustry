<!-- Always-visible notes: where the data comes from, who the participants were, and how to read C2/C3 and the true effect. -->
<script setup lang="ts">
import SourceList from '../SourceList.vue';
import { t } from '../../I18n/Translate';

const SOURCES = ['Klein, R. A., et al. (2014). Investigating variation in replicability: A "Many Labs" replication project. Social Psychology, 45(3), 142–152. https://doi.org/10.1027/1864-9335/a000178', 'Klein, R. A., et al. (2014). Data from Investigating Variation in Replicability. Journal of Open Psychology Data, 2(1), e4. (License: CC0)'];
</script>

<template>
  <section class="card notes" aria-labelledby="s4-notes">
    <h2 id="s4-notes" style="margin-top: 0">{{ t('stage4.notes.title') }}</h2>
    <dl>
      <dt>{{ t('stage4.notes.participants.title') }}</dt>
      <dd>{{ t('stage4.notes.participants') }}</dd>
      <dt>{{ t('stage4.notes.comparison.title') }}</dt>
      <dd>{{ t('stage4.notes.comparison') }}</dd>
      <dt>{{ t('stage4.notes.truth.title') }}</dt>
      <dd>{{ t('stage4.notes.truth') }}</dd>
    </dl>
    <SourceList :items="SOURCES" />
  </section>
</template>

<style scoped>
dt {
  font-weight: 700;
}
dd {
  margin: 0 0 8px 1em;
}
</style>
