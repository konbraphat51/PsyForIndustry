<!-- Scene: a sign-up form with 5 (A) or 9 (B) input fields. -->
<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ variant: 'A' | 'B' }>();
const rows = computed(() => (props.variant === 'A' ? 5 : 9));
const step = computed(() => 72 / rows.value);
</script>

<template>
  <g>
    <rect x="10" y="6" width="180" height="98" rx="6" fill="#fff" stroke="#cfd6df" />
    <g v-for="i in rows" :key="i">
      <rect x="22" :y="12 + (i - 1) * step" width="30" :height="step * 0.45" rx="2" fill="#cfd6df" />
      <rect x="58" :y="12 + (i - 1) * step" width="120" :height="step * 0.7" rx="2" fill="#fff" stroke="#9aa5b4" />
    </g>
    <rect x="70" y="88" width="60" height="11" rx="4" fill="#1f5fbf" />
  </g>
</template>
