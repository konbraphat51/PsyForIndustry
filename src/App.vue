<!-- App shell: permanent prototype notice, navigation, language switch and the routed view. -->
<script setup lang="ts">
import { TOOL_NAME } from './Config';
import LanguageSwitcher from './Components/LanguageSwitcher.vue';
import { t } from './I18n/Translate';
</script>

<template>
  <div class="notice" role="note" v-html="t('notice.html')"></div>
  <header class="topbar">
    <RouterLink to="/" class="brand">{{ TOOL_NAME }}</RouterLink>
    <nav :aria-label="t('nav.label')">
      <RouterLink to="/stage1">{{ t('nav.stage1') }}</RouterLink>
      <RouterLink to="/stage2">{{ t('nav.stage2') }}</RouterLink>
      <RouterLink to="/stage3">{{ t('nav.stage3') }}</RouterLink>
      <RouterLink to="/stage4">{{ t('nav.stage4') }}</RouterLink>
      <RouterLink to="/summary">{{ t('nav.summary') }}</RouterLink>
    </nav>
    <LanguageSwitcher class="no-print" />
  </header>
  <main class="container">
    <RouterView />
  </main>
</template>
