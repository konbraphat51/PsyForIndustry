<!-- Scene: a shop page without (A) or with (B) a registration pop-up on top. -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="10" y="10" width="180" height="90" rx="6" fill="#fff" stroke="#cfd6df" />
    <rect x="20" y="20" width="45" height="35" rx="4" fill="#e3e7ec" />
    <rect x="77" y="20" width="45" height="35" rx="4" fill="#e3e7ec" />
    <rect x="134" y="20" width="45" height="35" rx="4" fill="#e3e7ec" />
    <rect x="20" y="64" width="160" height="7" rx="3" fill="#cfd6df" />
    <rect x="20" y="78" width="120" height="7" rx="3" fill="#cfd6df" />
    <template v-if="variant === 'B'">
      <rect x="10" y="10" width="180" height="90" rx="6" fill="#1c2430" opacity="0.45" />
      <rect x="40" y="26" width="120" height="58" rx="6" fill="#fff" stroke="#b45309" stroke-width="2" />
      <text x="100" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="#b45309">{{ t('scene.popup') }}</text>
      <rect x="70" y="60" width="60" height="14" rx="4" fill="#b45309" />
      <text x="148" y="38" text-anchor="middle" font-size="10" fill="#5b6676">×</text>
    </template>
  </g>
</template>
