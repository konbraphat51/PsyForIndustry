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

  <div class="card">
    <h3 style="margin-top: 0">{{ t('home.learn.title') }}</h3>
    <ol>
      <li>{{ t('home.learn.1') }}</li>
      <li>{{ t('home.learn.2') }}</li>
      <li>{{ t('home.learn.3') }}</li>
      <li>{{ t('home.learn.4') }}</li>
    </ol>
  </div>

  <StageCard no="1" :title="t('home.stage1.title')" to="/stage1" :minutes="t('home.stage1.minutes')">{{ t('home.stage1.body') }}</StageCard>
  <StageCard no="2" :title="t('home.stage2.title')" to="/stage2" :minutes="t('home.stage2.minutes')">{{ t('home.stage2.body') }}</StageCard>
  <StageCard no="3" :title="t('home.stage3.title')" to="/stage3" :minutes="t('home.stage3.minutes')">{{ t('home.stage3.body') }}</StageCard>
  <StageCard no="4" :title="t('home.stage4.title')" to="/stage4" :minutes="t('home.stage4.minutes')">{{ t('home.stage4.body') }}</StageCard>

  <div class="row" style="margin: 14px 0">
    <RouterLink to="/stage1" class="btn primary">{{ t('home.startAll') }}</RouterLink>
    <RouterLink to="/summary" class="btn">{{ t('home.viewSummary') }}</RouterLink>
  </div>

  <div class="card">
    <h3 style="margin-top: 0">{{ t('fq.title') }}</h3>
    <ol>
      <li v-for="q in QUESTIONS" :key="q">
        <strong>{{ t(`question.${q}`) }}</strong> <span class="muted">{{ t(`fq.${q}`) }}</span>
      </li>
    </ol>
  </div>

  <StageCard no="0" :title="t('home.stage0.title')" planned>{{ t('home.planned') }}</StageCard>
  <StageCard no="+" :title="t('home.plan.title')" planned>{{ t('home.planned') }}</StageCard>
</template>
