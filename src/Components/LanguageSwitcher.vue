<!-- Buttons to switch the UI language. -->
<script setup lang="ts">
import { LOCALES, locale } from '../I18n/Locale';
import { t } from '../I18n/Translate';

const names = { en: 'English', ja: '日本語' } as const;
</script>

<template>
  <div class="lang" role="group" :aria-label="t('lang.label')">
    <button v-for="l in LOCALES" :key="l" class="choice" :lang="l" :aria-pressed="locale === l" @click="locale = l">{{ names[l] }}</button>
  </div>
</template>

<style scoped>
.lang {
  display: flex;
  gap: 6px;
}
.lang button {
  white-space: nowrap;
}
</style>
