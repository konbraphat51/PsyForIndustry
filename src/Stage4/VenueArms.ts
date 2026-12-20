// Splits one effect's valid rows into treatment / comparison lists per venue, memoized per dataset.

import type { EffectId, ManyLabsDataset } from './Dataset.ts';
import { createTargetFilter, type TargetId } from './Targets.ts';

/** Row indices of one venue's two arms (only rows with a valid outcome that pass the target filter). */
export type VenueArms = { venue: number; treatment: number[]; comparison: number[] };

const cache = new WeakMap<ManyLabsDataset, Map<string, VenueArms[]>>();

/** Returns the arms of every venue (index = venue code) for `effect` and `target`, computed once per dataset. */
export function groupArmsByVenue(dataset: ManyLabsDataset, effect: EffectId, target: TargetId): VenueArms[] {
  let byKey = cache.get(dataset);
  if (!byKey) {
    byKey = new Map();
    cache.set(dataset, byKey);
  }
  const key = `${effect}|${target}`;
  const hit = byKey.get(key);
  if (hit) return hit;

  const arms: VenueArms[] = dataset.venues.id.map((_, venue) => ({ venue, treatment: [], comparison: [] }));
  const group = dataset.columns[`${effect}Group`];
  const outcome = dataset.columns[`${effect}Outcome`];
  const isIncluded = createTargetFilter(dataset, target);
  for (let i = 0; i < group.length; i++) {
    if (outcome[i] === null || !isIncluded(i)) continue;
    const venueArms = arms[dataset.columns.venue[i]];
    (group[i] === 1 ? venueArms.treatment : venueArms.comparison).push(i);
  }
  byKey.set(key, arms);
  return arms;
}

/** Weight of a venue in every "all venues" average: its number of valid, included participants. */
export function findVenueWeight(arms: VenueArms): number {
  return arms.treatment.length + arms.comparison.length;
}
