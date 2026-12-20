<!-- Scene: an inbox where the highlighted email has a plain (A) or emoji-prefixed (B) subject. -->
<script setup lang="ts">
defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="18" y="18" width="164" height="22" rx="4" fill="#e8eef8" stroke="#1f5fbf" />
    <template v-if="variant === 'B'">
      <circle cx="32" cy="29" r="7" fill="#f5c518" />
      <circle cx="29.5" cy="27.5" r="1.1" fill="#4a3800" />
      <circle cx="34.5" cy="27.5" r="1.1" fill="#4a3800" />
      <path d="M28.5 31 Q32 34 35.5 31" stroke="#4a3800" stroke-width="1.2" fill="none" />
      <rect x="44" y="25" width="110" height="8" rx="3" fill="#1f5fbf" />
    </template>
    <rect v-else x="26" y="25" width="110" height="8" rx="3" fill="#1f5fbf" />
    <rect x="26" y="52" width="120" height="7" rx="3" fill="#cfd6df" />
    <rect x="26" y="68" width="100" height="7" rx="3" fill="#cfd6df" />
    <rect x="26" y="84" width="130" height="7" rx="3" fill="#cfd6df" />
  </g>
</template>
