<!-- One stage entry on the top page; `planned` marks stages only in the full version. -->
<script setup lang="ts">
import { t } from '../I18n/Translate';

defineProps<{ no: string; title: string; to?: string; minutes?: string; planned?: boolean }>();
</script>

<template>
  <div class="card stage">
    <div class="no">{{ no }}</div>
    <div class="body">
      <h3>
        {{ title }} <span v-if="planned" class="badge dummy">{{ t('badge.planned') }}</span>
      </h3>
      <div class="muted"><slot /></div>
      <div v-if="minutes" class="muted">{{ t('common.estimate', { minutes }) }}</div>
      <RouterLink v-if="to" :to="to" class="btn primary go">{{ t('common.start') }}</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.stage {
  display: flex;
  gap: 14px;
}
.no {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--primary);
  min-width: 2ch;
}
.go {
  margin-top: 8px;
}
h3 {
  margin: 0 0 4px;
}
</style>
