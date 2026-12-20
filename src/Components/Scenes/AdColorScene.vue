<!-- Scene: a search page whose ads at the top have the current (A) or a different (B) background colour. -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="18" y="16" width="164" height="40" rx="4" :fill="variant === 'A' ? '#eef3fb' : '#fdf0d5'" />
    <text x="24" y="26" font-size="8" :fill="variant === 'A' ? '#1f5fbf' : '#b45309'">{{ t('scene.ad') }}</text>
    <rect x="24" y="31" width="90" height="7" rx="3" fill="#1f5fbf" />
    <rect x="24" y="43" width="140" height="6" rx="3" fill="#cfd6df" />
    <rect x="24" y="64" width="80" height="7" rx="3" fill="#1f5fbf" />
    <rect x="24" y="75" width="140" height="6" rx="3" fill="#cfd6df" />
    <rect x="24" y="87" width="110" height="6" rx="3" fill="#cfd6df" />
  </g>
</template>
