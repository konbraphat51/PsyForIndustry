// Fictional app UI variations for stage 2. Each pair changes one or two visual attributes.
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

export const baseSpec: MockSpec = { color: 'blue', layout: 'list', icon: true, gap: 'loose', dark: false, round: true, cta: 'bottom', header: 'small' };

export type DesignPair = { id: string; hint: string; A: Partial<MockSpec>; B: Partial<MockSpec> };

export const designPairs: DesignPair[] = [
  { id: 'p1', hint: 'ボタンの配色', A: { color: 'blue' }, B: { color: 'orange' } },
  { id: 'p2', hint: 'カードの配置', A: { layout: 'list' }, B: { layout: 'grid' } },
  { id: 'p3', hint: 'アイコンの有無', A: { icon: true }, B: { icon: false } },
  { id: 'p4', hint: '余白', A: { gap: 'tight' }, B: { gap: 'loose' } },
  { id: 'p5', hint: '明るさ', A: { dark: false }, B: { dark: true } },
  { id: 'p6', hint: '角の丸み', A: { round: true, color: 'green' }, B: { round: false, color: 'green' } },
  { id: 'p7', hint: 'ボタンの位置', A: { cta: 'bottom' }, B: { cta: 'inline' } },
  { id: 'p8', hint: 'ヘッダーの大きさ', A: { header: 'big', layout: 'grid' }, B: { header: 'small', layout: 'grid' } },
];
