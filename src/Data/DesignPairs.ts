// Fictional app UI variations for Stage 2. Each pair changes one or two visual attributes.
import type { LocalizedText } from '../I18n/LocalizedText';

/** Visual attributes of the mock app screen. */
export type MockSpec = {
  color: 'blue' | 'orange' | 'green';
  layout: 'list' | 'grid';
  icon: boolean;
  gap: 'tight' | 'loose';
  dark: boolean;
  round: boolean;
  cta: 'bottom' | 'inline';
  header: 'big' | 'small';
};

/** Attributes used when a pair does not override them. */
export const baseSpec: MockSpec = { color: 'blue', layout: 'list', icon: true, gap: 'loose', dark: false, round: true, cta: 'bottom', header: 'small' };

/** Two screen designs; `hint` names what differs (it must not reveal which is which). */
export type DesignPair = { id: string; hint: LocalizedText; A: Partial<MockSpec>; B: Partial<MockSpec> };

/** The eight pairs shown in phase 1. */
export const designPairs: DesignPair[] = [
  { id: 'p1', hint: { en: 'Button colours', ja: 'ボタンの配色' }, A: { color: 'blue' }, B: { color: 'orange' } },
  { id: 'p2', hint: { en: 'Card layout', ja: 'カードの配置' }, A: { layout: 'list' }, B: { layout: 'grid' } },
  { id: 'p3', hint: { en: 'Icons or no icons', ja: 'アイコンの有無' }, A: { icon: true }, B: { icon: false } },
  { id: 'p4', hint: { en: 'Spacing', ja: '余白' }, A: { gap: 'tight' }, B: { gap: 'loose' } },
  { id: 'p5', hint: { en: 'Brightness', ja: '明るさ' }, A: { dark: false }, B: { dark: true } },
  { id: 'p6', hint: { en: 'Corner rounding', ja: '角の丸み' }, A: { round: true, color: 'green' }, B: { round: false, color: 'green' } },
  { id: 'p7', hint: { en: 'Button position', ja: 'ボタンの位置' }, A: { cta: 'bottom' }, B: { cta: 'inline' } },
  { id: 'p8', hint: { en: 'Header size', ja: 'ヘッダーの大きさ' }, A: { header: 'big', layout: 'grid' }, B: { header: 'small', layout: 'grid' } },
];
