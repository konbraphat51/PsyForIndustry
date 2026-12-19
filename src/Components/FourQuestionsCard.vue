<!-- The printable "four questions" card. -->
<script setup lang="ts">
import { t } from '../I18n/Translate';
</script>

<template>
  <section class="card fq" aria-labelledby="fq-title">
    <h2 id="fq-title" style="margin-top: 0">{{ t('fq.title') }}</h2>
    <ol>
      <li>
        <strong>{{ t('question.comparison') }}</strong
        >{{ t('punct.colon') }}{{ t('fq.comparison') }}
      </li>
      <li>
        <strong>{{ t('question.target') }}</strong
        >{{ t('punct.colon') }}{{ t('fq.target') }}
      </li>
      <li>
        <strong>{{ t('question.metric') }}</strong
        >{{ t('punct.colon') }}{{ t('fq.metric') }}
      </li>
      <li>
        <strong>{{ t('question.trials') }}</strong
        >{{ t('punct.colon') }}{{ t('fq.trials') }}
      </li>
    </ol>
    <p class="muted">{{ t('fq.footer') }}</p>
  </section>
</template>

<style scoped>
.fq {
  border: 3px solid var(--primary);
}
li {
  margin: 6px 0;
  font-size: 1.05rem;
}
</style>
