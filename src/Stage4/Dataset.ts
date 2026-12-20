// Shape of the preprocessed Many Labs 1 dataset and the six effects Stage 4 uses.

/** Effect identifiers (Many Labs 1 effect names). */
export type EffectId = 'sunk' | 'scales' | 'quote' | 'reciprocity' | 'allowedforbidden' | 'framing';

/** All effects in display order. */
export const EFFECT_IDS: EffectId[] = ['sunk', 'scales', 'quote', 'reciprocity', 'allowedforbidden', 'framing'];

/** How an effect is measured: difference in percentage points or on a 1–9 rating scale. */
export type EffectUnit = 'points' | 'scale';

/** Unit of each effect. */
export const EFFECT_UNITS: Record<EffectId, EffectUnit> = {
  sunk: 'scale',
  scales: 'points',
  quote: 'scale',
  reciprocity: 'points',
  allowedforbidden: 'points',
  framing: 'points',
};

/** Multiplier from the stored outcome (0/1 or 1–9) to the display unit. */
export function findUnitScale(effect: EffectId): number {
  return EFFECT_UNITS[effect] === 'points' ? 100 : 1;
}

/** Columnar dataset written by `Scripts/PreprocessManyLabs1.mjs`; row i is one participant. */
export type ManyLabsDataset = {
  venues: { id: string[]; us: number[]; online: number[] };
  columns: {
    venue: number[];
    sex: (number | null)[]; // 0 = female, 1 = male
    age: (number | null)[];
  } & Record<`${EffectId}Group`, number[]> & // 1 = treatment, 0 = comparison
    Record<`${EffectId}Outcome`, (number | null)[]>;
};

/** Number of participants (rows). */
export function countRows(dataset: ManyLabsDataset): number {
  return dataset.columns.venue.length;
}
