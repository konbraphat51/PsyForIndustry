<!-- Lists the citations backing a claim. -->
<script setup lang="ts">
import { t } from '../I18n/Translate';

defineProps<{ items: string[] }>();
</script>

<template>
  <aside class="source">
    <div>{{ t('source.title') }}</div>
    <ul>
      <li v-for="s in items" :key="s">{{ s }}</li>
    </ul>
  </aside>
</template>
