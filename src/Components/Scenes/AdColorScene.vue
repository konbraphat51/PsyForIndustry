<!-- Scene: a search page whose ads have the current background (A) or a changed one whose colour was never published (B). -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect v-if="variant === 'A'" x="18" y="16" width="164" height="40" rx="4" fill="#eef3fb" />
    <rect v-else x="18" y="16" width="164" height="40" rx="4" fill="#f3f4f6" stroke="#6b7280" stroke-dasharray="4 3" />
    <text x="24" y="26" font-size="8" fill="#1f5fbf">{{ t('scene.ad') }}</text>
    <rect x="24" y="31" width="90" height="7" rx="3" fill="#1f5fbf" />
    <rect x="24" y="43" width="100" height="6" rx="3" fill="#cfd6df" />
    <g v-if="variant === 'B'">
      <text x="160" y="38" font-size="18" font-weight="bold" text-anchor="middle" fill="#6b7280">?</text>
      <text x="176" y="51" font-size="6" text-anchor="end" fill="#6b7280">{{ t('scene.colorUnknown') }}</text>
    </g>
    <rect x="24" y="64" width="80" height="7" rx="3" fill="#1f5fbf" />
    <rect x="24" y="75" width="140" height="6" rx="3" fill="#cfd6df" />
    <rect x="24" y="87" width="110" height="6" rx="3" fill="#cfd6df" />
  </g>
</template>
