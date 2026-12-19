<script setup lang="ts">
defineProps<{ no: string; title: string; to?: string; minutes?: string; planned?: boolean }>();
</script>

<template>
  <div class="card stage">
    <div class="no">{{ no }}</div>
    <div class="body">
      <h3>{{ title }} <span v-if="planned" class="badge dummy">本番版で追加予定</span></h3>
      <div class="muted"><slot /></div>
      <div v-if="minutes" class="muted">目安：{{ minutes }}</div>
      <RouterLink v-if="to" :to="to" class="btn primary go">はじめる</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.stage { display: flex; gap: 14px; }
.no { font-size: 1.6rem; font-weight: 700; color: var(--primary); min-width: 2ch; }
.go { margin-top: 8px; }
h3 { margin: 0 0 4px; }
</style>
