<!-- Scene: a search-result ad with a short (A) or long (B) headline. -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="20" y="20" width="26" height="12" rx="3" fill="#e8eef8" />
    <text x="33" y="29.5" text-anchor="middle" font-size="8" fill="#1f5fbf">{{ t('scene.ad') }}</text>
    <template v-if="variant === 'A'">
      <rect x="20" y="40" width="70" height="10" rx="3" fill="#1f5fbf" />
      <rect x="20" y="60" width="160" height="7" rx="3" fill="#cfd6df" />
      <rect x="20" y="74" width="130" height="7" rx="3" fill="#cfd6df" />
    </template>
    <template v-else>
      <rect x="20" y="40" width="160" height="10" rx="3" fill="#b45309" />
      <rect x="20" y="54" width="90" height="10" rx="3" fill="#b45309" />
      <rect x="20" y="74" width="130" height="7" rx="3" fill="#cfd6df" />
    </template>
  </g>
</template>
