<!-- Schematic picture and caption of one variant. -->
<script setup lang="ts">
import { t } from '../I18n/Translate';

defineProps<{ label: 'A' | 'B'; text: string }>();
</script>

<template>
  <figure class="v">
    <svg viewBox="0 0 120 70" role="img" :aria-label="t('variant.diagram', { variant: t(`variant.${label}`) })">
      <rect x="2" y="2" width="116" height="66" rx="8" fill="#fff" stroke="#1f5fbf" stroke-width="2" />
      <circle cx="22" cy="22" r="13" :fill="label === 'A' ? '#1f5fbf' : '#b45309'" />
      <text x="22" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">{{ label }}</text>
      <rect x="44" y="14" width="64" height="7" rx="3" fill="#cfd6df" />
      <rect x="44" y="27" :width="label === 'A' ? 40 : 58" height="7" rx="3" fill="#cfd6df" />
      <rect x="14" y="46" :width="label === 'A' ? 50 : 78" height="12" rx="4" :fill="label === 'A' ? '#1f5fbf' : '#b45309'" />
    </svg>
    <figcaption>
      <strong>{{ t(`variant.${label}`) }}</strong
      >{{ t('punct.colon') }}{{ text }}
    </figcaption>
  </figure>
</template>

<style scoped>
.v {
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 8px;
  background: var(--surface);
}
svg {
  width: 100%;
  max-width: 200px;
  display: block;
  margin: 0 auto 6px;
}
figcaption {
  font-size: 0.92rem;
}
</style>
