<!-- Picture and caption of one variant, drawn with the scene that matches the case. -->
<script setup lang="ts">
import type { Component } from 'vue';
import type { CaseScene } from '../Types';
import { t } from '../I18n/Translate';
import AdHeadlineScene from './Scenes/AdHeadlineScene.vue';
import AdColorScene from './Scenes/AdColorScene.vue';
import AppBannerScene from './Scenes/AppBannerScene.vue';
import NewTabScene from './Scenes/NewTabScene.vue';
import ResultCountScene from './Scenes/ResultCountScene.vue';

defineProps<{ scene: CaseScene; label: 'A' | 'B'; name: string; text: string }>();

const scenes: Record<CaseScene, Component> = {
  adHeadline: AdHeadlineScene,
  adColor: AdColorScene,
  resultCount: ResultCountScene,
  newTab: NewTabScene,
  appBanner: AppBannerScene,
};
</script>

<template>
  <figure class="v">
    <div class="head">
      <span class="tag" :class="label">{{ label }}</span>
      <strong>{{ name }}</strong>
    </div>
    <svg viewBox="0 0 200 110" role="img" :aria-label="t('variant.diagram', { variant: t(`variant.${label}`) })">
      <component :is="scenes[scene]" :variant="label" />
    </svg>
    <figcaption>{{ text }}</figcaption>
  </figure>
</template>

<style scoped>
.v {
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 10px;
  background: var(--surface);
}
.head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #fff;
  font-weight: 700;
  background: #1f5fbf;
}
.tag.B {
  background: #b45309;
}
svg {
  width: 100%;
  max-width: 240px;
  display: block;
  margin: 0 auto 6px;
}
figcaption {
  font-size: 0.92rem;
}
</style>
