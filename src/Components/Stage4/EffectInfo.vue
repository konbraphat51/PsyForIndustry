<!-- Describes the chosen effect: business framing, summary of the original study, the two groups, what is measured and the source. -->
<script setup lang="ts">
import { computed } from 'vue';
import type { EffectId } from '../../Stage4/Dataset.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

const props = defineProps<{ effect: EffectId }>();
const content = computed(() => stage4Effects[props.effect]);
</script>

<template>
  <div class="card">
    <h3 style="margin-top: 0">{{ localize(content.scene) }}</h3>
    <p>{{ localize(content.summary) }}</p>
    <ul>
      <li>{{ t('stage4.effect.treatment') }}{{ t('punct.colon') }}{{ localize(content.treatment) }}</li>
      <li>{{ t('stage4.effect.comparison') }}{{ t('punct.colon') }}{{ localize(content.comparison) }}</li>
      <li>{{ t('stage4.effect.outcome') }}{{ t('punct.colon') }}{{ localize(content.outcome) }}</li>
    </ul>
    <p class="muted">{{ t('stage4.effect.direction') }}</p>
    <p class="source">{{ t('stage4.effect.source') }}{{ t('punct.colon') }}{{ content.source }}</p>
  </div>
</template>
