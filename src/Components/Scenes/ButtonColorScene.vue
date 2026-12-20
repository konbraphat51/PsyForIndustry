<!-- Scene: a product page whose purchase button is green (A) or red (B). -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="20" y="20" width="50" height="50" rx="4" fill="#e3e7ec" />
    <rect x="80" y="22" width="90" height="8" rx="3" fill="#cfd6df" />
    <rect x="80" y="36" width="60" height="8" rx="3" fill="#cfd6df" />
    <rect x="80" y="62" width="100" height="26" rx="6" :fill="variant === 'A' ? '#2f7d4f' : '#d0242b'" />
    <text x="130" y="79" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">{{ t('scene.buy') }}</text>
  </g>
</template>
