<!-- Fake app screen built from a MockSpec (the Stage 2 stimulus). -->
<script setup lang="ts">
import { computed } from 'vue';
import { localize } from '../I18n/LocalizedText';
import { t } from '../I18n/Translate';
import { baseSpec, type MockSpec } from '../Data/DesignPairs';

const props = defineProps<{ spec: Partial<MockSpec> }>();
const s = computed<MockSpec>(() => ({ ...baseSpec, ...props.spec }));
const colors = { blue: '#1f5fbf', orange: '#d9600b', green: '#1b7f4d' };
const items = [
  { icon: '☀', title: { en: 'Morning stretch', ja: '朝のストレッチ' }, time: '7:00' },
  { icon: '✎', title: { en: 'Proposal review', ja: '企画書レビュー' }, time: '10:30' },
  { icon: '☕', title: { en: 'Meeting', ja: '打ち合わせ' }, time: '14:00' },
  { icon: '★', title: { en: 'Weekly retrospective', ja: '週次ふりかえり' }, time: '17:00' },
];
</script>

<template>
  <div class="mock" :class="{ dark: s.dark, sharp: !s.round }" :style="{ '--c': colors[s.color] }" aria-hidden="true">
    <div class="hd" :class="s.header">{{ t('mock.title') }}</div>
    <div class="list" :class="[s.layout, s.gap]">
      <div v-for="i in items" :key="i.time" class="item">
        <span v-if="s.icon" class="ic">{{ i.icon }}</span>
        <span class="tx"
          >{{ localize(i.title) }}<small>{{ i.time }}</small></span
        >
      </div>
      <button v-if="s.cta === 'inline'" class="cta" tabindex="-1">{{ t('mock.add') }}</button>
    </div>
    <button v-if="s.cta === 'bottom'" class="cta wide" tabindex="-1">{{ t('mock.add') }}</button>
  </div>
</template>

<style scoped>
.mock {
  --bg: #fff;
  --fg: #1c2430;
  --card: #f0f3f7;
  border: 2px solid #8893a3;
  border-radius: 16px;
  background: var(--bg);
  color: var(--fg);
  padding: 0 0 8px;
  min-height: 250px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-size: 12px;
  text-align: left;
}
.mock.dark {
  --bg: #1d2330;
  --fg: #eef1f6;
  --card: #2b3345;
}
.mock.sharp,
.mock.sharp * {
  border-radius: 0 !important;
}
.hd {
  background: var(--c);
  color: #fff;
  font-weight: 700;
  padding: 6px 10px;
}
.hd.big {
  padding: 18px 10px;
  font-size: 16px;
}
.list {
  padding: 8px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.list.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-content: start;
}
.list.tight {
  gap: 3px;
}
.list.loose {
  gap: 10px;
  padding: 12px;
}
.item {
  background: var(--card);
  border-radius: 8px;
  padding: 6px 8px;
  display: flex;
  gap: 6px;
  align-items: center;
}
.ic {
  color: var(--c);
  font-size: 16px;
}
.tx {
  display: flex;
  flex-direction: column;
}
small {
  opacity: 0.7;
}
.cta {
  background: var(--c);
  color: #fff;
  border: 0;
  border-radius: 8px;
  min-height: 30px;
  padding: 0 10px;
  font-size: 12px;
}
.cta.wide {
  margin: 0 8px;
}
</style>
