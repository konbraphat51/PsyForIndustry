<!-- Scene: a search page with a site block at the top, followed by 10 (A) or 4 (B) results. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ variant: 'A' | 'B' }>();
const rows = computed(() => (props.variant === 'A' ? 10 : 4));
</script>

<template>
  <g>
    <rect x="10" y="6" width="180" height="98" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="18" y="12" width="164" height="30" rx="4" fill="#e8eef8" stroke="#1f5fbf" />
    <rect x="24" y="17" width="70" height="7" rx="3" fill="#1f5fbf" />
    <rect v-for="i in 4" :key="`l${i}`" :x="24 + (i - 1) * 39" y="30" width="33" height="6" rx="3" fill="#7da0d8" />
    <g v-for="i in rows" :key="i">
      <rect x="22" :y="47 + (i - 1) * 5.4" :width="i % 2 ? 110 : 90" height="3.4" rx="1.5" fill="#9aa5b4" />
    </g>
  </g>
</template>
