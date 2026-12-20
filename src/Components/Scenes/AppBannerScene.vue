<!-- Scene: a mobile page covered by a full-screen "get the app" ad (A) or with a small banner on top (B). -->
<script setup lang="ts">
import { t } from '../../I18n/Translate';

defineProps<{ variant: 'A' | 'B' }>();
</script>

<template>
  <g>
    <rect x="60" y="4" width="80" height="102" rx="8" fill="#fff" stroke="#9aa5b4" stroke-width="1.5" />
    <template v-if="variant === 'A'">
      <rect x="64" y="10" width="72" height="90" rx="4" fill="#fdf0d5" />
      <rect x="86" y="22" width="28" height="28" rx="6" fill="#b45309" />
      <rect x="70" y="60" width="60" height="16" rx="4" fill="#b45309" />
      <text x="100" y="71" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff">{{ t('scene.getApp') }}</text>
      <text x="100" y="90" text-anchor="middle" font-size="6.5" fill="#5b6676">{{ t('scene.notNow') }}</text>
    </template>
    <template v-else>
      <rect x="64" y="10" width="72" height="16" rx="3" fill="#fdf0d5" stroke="#b45309" />
      <rect x="67" y="13" width="10" height="10" rx="2" fill="#b45309" />
      <text x="106" y="21" text-anchor="middle" font-size="7" font-weight="700" fill="#b45309">{{ t('scene.getApp') }}</text>
      <rect x="66" y="32" width="68" height="26" rx="3" fill="#e3e7ec" />
      <rect x="66" y="64" width="60" height="6" rx="3" fill="#cfd6df" />
      <rect x="66" y="76" width="50" height="6" rx="3" fill="#cfd6df" />
      <rect x="66" y="88" width="64" height="6" rx="3" fill="#cfd6df" />
    </template>
  </g>
</template>
