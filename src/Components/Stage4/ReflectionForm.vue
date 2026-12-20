<!-- Stage 4 reflection: a free-text answer, saved as it is typed. -->
<script setup lang="ts">
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';
import type { LocalizedText } from '../../I18n/LocalizedText';

defineProps<{ prompt: LocalizedText; followUp: LocalizedText; text: string }>();
const emit = defineEmits<{ update: [text: string] }>();
</script>

<template>
  <section class="card" aria-labelledby="s4-reflection">
    <h2 id="s4-reflection" tabindex="-1" class="head">{{ t('stage4.reflection.title') }}</h2>
    <p class="prompt">{{ localize(prompt) }}</p>
    <label for="s4-reflection-text" class="muted">{{ t('stage4.reflection.label') }}</label>
    <textarea id="s4-reflection-text" :value="text" @input="emit('update', ($event.target as HTMLTextAreaElement).value)"></textarea>
    <p>{{ localize(followUp) }}</p>
  </section>
</template>

<style scoped>
.head {
  margin-top: 0;
}
.prompt {
  font-weight: 700;
}
</style>
