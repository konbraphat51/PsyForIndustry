<!-- Top page: tool overview and entry points to each stage. -->
<script setup lang="ts">
import StageCard from '../Components/StageCard.vue';
import { TOOL_NAME } from '../Config';
import { QUESTIONS } from '../Types';
import { t } from '../I18n/Translate';
</script>

<template>
  <h1>{{ TOOL_NAME }}</h1>
  <p>{{ t('home.tagline') }}</p>
  <p class="muted">{{ t('home.time') }}</p>

  <StageCard no="1" :title="t('home.stage1.title')" to="/stage1" :minutes="t('home.stage1.minutes')">{{ t('home.stage1.body') }}</StageCard>
  <StageCard no="2" :title="t('home.stage2.title')" to="/stage2" :minutes="t('home.stage2.minutes')">{{ t('home.stage2.body') }}</StageCard>
  <StageCard no="3" :title="t('home.stage3.title')" to="/stage3" :minutes="t('home.stage3.minutes')">{{ t('home.stage3.body') }}</StageCard>

  <div class="row" style="margin: 14px 0">
    <RouterLink to="/stage1" class="btn primary">{{ t('home.startAll') }}</RouterLink>
    <RouterLink to="/summary" class="btn">{{ t('home.viewSummary') }}</RouterLink>
  </div>

  <div class="card">
    <h3>{{ t('fq.title') }}</h3>
    <ul>
      <li v-for="q in QUESTIONS" :key="q">
        <strong>{{ t(`question.${q}`) }}</strong>{{ t('punct.colon') }}{{ t(`fq.short.${q}`) }}
      </li>
    </ul>
  </div>

  <StageCard no="0" :title="t('home.stage0.title')" planned>{{ t('home.planned') }}</StageCard>
  <StageCard no="4" :title="t('home.stage4.title')" planned>{{ t('home.planned') }}</StageCard>
</template>
