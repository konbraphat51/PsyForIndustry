<script setup lang="ts">
defineProps<{ items: string[] }>();
</script>

<template>
  <aside class="source">
    <div>出典</div>
    <ul>
      <li v-for="s in items" :key="s">{{ s }}</li>
    </ul>
  </aside>
</template>
