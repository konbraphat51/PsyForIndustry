// Target (who is included) filters: everyone, by sex, or by age split at the median.

import type { ManyLabsDataset } from './Dataset.ts';

/** Target card identifiers. */
export type TargetId = 'all' | 'female' | 'male' | 'younger' | 'older';

/** All targets in display order. */
export const TARGET_IDS: TargetId[] = ['all', 'female', 'male', 'younger', 'older'];

/** Median of the known ages (mean of the two middle values when the count is even). */
export function findMedianAge(dataset: ManyLabsDataset): number {
  const ages = dataset.columns.age.filter((a): a is number => a !== null).sort((a, b) => a - b);
  if (ages.length === 0) return NaN;
  const mid = Math.floor(ages.length / 2);
  return ages.length % 2 === 1 ? ages[mid] : (ages[mid - 1] + ages[mid]) / 2;
}

/** Returns a predicate telling whether row `i` belongs to `target`; rows with the needed field missing are excluded. */
export function createTargetFilter(dataset: ManyLabsDataset, target: TargetId): (i: number) => boolean {
  const { sex, age } = dataset.columns;
  switch (target) {
    case 'all':
      return () => true;
    case 'female':
      return (i) => sex[i] === 0;
    case 'male':
      return (i) => sex[i] === 1;
    case 'younger': {
      const median = findMedianAge(dataset);
      return (i) => age[i] !== null && (age[i] as number) < median;
    }
    case 'older': {
      const median = findMedianAge(dataset);
      return (i) => age[i] !== null && (age[i] as number) >= median;
    }
  }
}
