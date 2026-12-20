<!-- Scene: a browser where Hotmail replaces the MSN tab (A) or opens beside it in a new tab (B). -->
<script setup lang="ts">
defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#f3f5f8" stroke="#cfd6df" />
    <template v-if="variant === 'A'">
      <rect x="16" y="15" width="50" height="16" rx="3" fill="none" stroke="#9aa5b4" stroke-dasharray="3 2" />
      <text x="41" y="26.5" text-anchor="middle" font-size="9" fill="#9aa5b4">MSN</text>
      <line x1="28" y1="23" x2="54" y2="23" stroke="#9aa5b4" stroke-width="1.2" />
      <text x="75" y="27" text-anchor="middle" font-size="10" fill="#5b6676">→</text>
      <rect x="84" y="15" width="62" height="16" rx="3" fill="#fff" stroke="#1f5fbf" />
      <text x="115" y="26.5" text-anchor="middle" font-size="9" font-weight="700" fill="#1f5fbf">Hotmail</text>
    </template>
    <template v-else>
      <rect x="16" y="15" width="62" height="16" rx="3" fill="#e3e7ec" stroke="#9aa5b4" />
      <text x="47" y="26.5" text-anchor="middle" font-size="9" fill="#5b6676">MSN</text>
      <rect x="82" y="15" width="62" height="16" rx="3" fill="#fff" stroke="#b45309" />
      <text x="113" y="26.5" text-anchor="middle" font-size="9" font-weight="700" fill="#b45309">Hotmail</text>
    </template>
    <rect x="16" y="31" width="168" height="63" rx="3" fill="#fff" stroke="#cfd6df" />
    <rect x="24" y="40" width="20" height="14" rx="2" fill="#e8eef8" />
    <rect x="50" y="42" width="110" height="7" rx="3" fill="#cfd6df" />
    <rect x="24" y="62" width="20" height="14" rx="2" fill="#e8eef8" />
    <rect x="50" y="64" width="90" height="7" rx="3" fill="#cfd6df" />
    <rect x="50" y="80" width="120" height="7" rx="3" fill="#cfd6df" />
  </g>
</template>
