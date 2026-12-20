// Runs a comparison plan on the real data and splits the result into five additive parts.

import { findUnitScale, type EffectId, type ManyLabsDataset } from './Dataset.ts';
import type { TargetId } from './Targets.ts';
import { findVenueWeight, groupArmsByVenue, type VenueArms } from './VenueArms.ts';
import { createSeededRandom, drawWithoutReplacement, pickOne } from './Sampling.ts';

/** Comparison card: c1 = random split inside the same venue, c2 = US vs other countries, c3 = online vs in-lab. */
export type ComparisonId = 'c1' | 'c2' | 'c3';
/** Size card: 20 per group from one venue, everyone at one venue, or 20 per group from every venue. */
export type SizeId = 'oneVenue20' | 'oneVenueAll' | 'allVenues20';

/** All comparison cards in display order. */
export const COMPARISON_IDS: ComparisonId[] = ['c1', 'c2', 'c3'];
/** All size cards in display order. */
export const SIZE_IDS: SizeId[] = ['oneVenue20', 'oneVenueAll', 'allVenues20'];
/** People drawn per group per venue for the "20" size cards. */
export const SAMPLE_PER_GROUP = 20;

/** One card from each of the four slots. */
export type Plan = { effect: EffectId; comparison: ComparisonId; target: TargetId; size: SizeId };

/** The five parts; they always add up to the estimate. */
export type Breakdown = {
  trueEffect: number; // all venues, everyone, c1
  targetShift: number; // (all venues, chosen target, c1) − trueEffect
  venueShift: number; // (used venues, chosen target, c1) − (all venues, chosen target, c1)
  comparisonBias: number; // (used venues, chosen target, chosen comparison, everyone there) − (used venues, chosen target, c1)
  chance: number; // estimate − (used venues, chosen target, chosen comparison, everyone there)
};

/** Result of one run. */
export type PlanRun = {
  plan: Plan;
  seed: number;
  treatmentVenues: number[];
  comparisonVenues: number[];
  treatmentCount: number; // people actually used in the treatment group
  comparisonCount: number;
  estimate: number;
  breakdown: Breakdown;
};

/** Stable key of a plan, used to group repeated runs. */
export function createPlanKey(plan: Plan): string {
  return `${plan.effect}|${plan.comparison}|${plan.target}|${plan.size}`;
}

/** Number of slots in which two plans differ. */
export function countChangedSlots(a: Plan, b: Plan): number {
  return (['effect', 'comparison', 'target', 'size'] as const).filter((slot) => a[slot] !== b[slot]).length;
}

/** One venue's contribution to one side of a comparison. */
type SidePart = { rows: number[]; weight: number };

/** Weighted mean over venues of each venue's mean outcome (venues without rows are skipped). */
function computeSideMean(outcome: (number | null)[], side: SidePart[]): number {
  let total = 0;
  let weights = 0;
  for (const part of side) {
    if (part.rows.length === 0 || part.weight === 0) continue;
    let sum = 0;
    for (const i of part.rows) sum += outcome[i] as number;
    total += part.weight * (sum / part.rows.length);
    weights += part.weight;
  }
  return weights === 0 ? NaN : total / weights;
}

/** Treatment-side mean minus comparison-side mean, in display units. */
export function computeDifference(dataset: ManyLabsDataset, effect: EffectId, treatment: SidePart[], comparison: SidePart[]): number {
  const outcome = dataset.columns[`${effect}Outcome`];
  return (computeSideMean(outcome, treatment) - computeSideMean(outcome, comparison)) * findUnitScale(effect);
}

/** Within-venue random comparison over `venues`, using everyone (the c1 population value). */
export function computeWithinVenueEffect(dataset: ManyLabsDataset, effect: EffectId, arms: VenueArms[], venues: number[]): number {
  const usable = venues.filter((v) => arms[v].treatment.length > 0 && arms[v].comparison.length > 0);
  const treatment = usable.map((v) => ({ rows: arms[v].treatment, weight: findVenueWeight(arms[v]) }));
  const comparison = usable.map((v) => ({ rows: arms[v].comparison, weight: findVenueWeight(arms[v]) }));
  return computeDifference(dataset, effect, treatment, comparison);
}

/** The "true effect": all venues, everyone, within-venue random comparison. */
export function computeTrueEffect(dataset: ManyLabsDataset, effect: EffectId): number {
  const arms = groupArmsByVenue(dataset, effect, 'all');
  return computeWithinVenueEffect(
    dataset,
    effect,
    arms,
    arms.map((a) => a.venue),
  );
}

/** Venues that may serve the treatment side and the comparison side; every listed venue has both groups. */
export function listEligibleVenues(dataset: ManyLabsDataset, arms: VenueArms[], comparison: ComparisonId): { treatment: number[]; comparison: number[] } {
  const usable = arms.filter((a) => a.treatment.length > 0 && a.comparison.length > 0).map((a) => a.venue);
  if (comparison === 'c1') return { treatment: usable, comparison: usable };
  const flag = comparison === 'c2' ? dataset.venues.us : dataset.venues.online;
  return { treatment: usable.filter((v) => flag[v] === 1), comparison: usable.filter((v) => flag[v] === 0) };
}

/** Chooses the venues for each side according to the size card. */
export function chooseVenues(pools: { treatment: number[]; comparison: number[] }, comparison: ComparisonId, size: SizeId, random: () => number): { treatment: number[]; comparison: number[] } {
  if (size === 'allVenues20') return { treatment: pools.treatment.slice(), comparison: pools.comparison.slice() };
  if (comparison === 'c1') {
    const venue = pickOne(pools.treatment, random);
    return { treatment: [venue], comparison: [venue] };
  }
  return { treatment: [pickOne(pools.treatment, random)], comparison: [pickOne(pools.comparison, random)] };
}

/** Runs `plan` with `seed`; null when no venue has data for the chosen target. */
export function runPlan(dataset: ManyLabsDataset, plan: Plan, seed: number): PlanRun | null {
  const { effect, comparison, target, size } = plan;
  const arms = groupArmsByVenue(dataset, effect, target);
  const pools = listEligibleVenues(dataset, arms, comparison);
  if (pools.treatment.length === 0 || pools.comparison.length === 0) return null;

  const random = createSeededRandom(seed);
  const chosen = chooseVenues(pools, comparison, size, random);
  const usedVenues = [...new Set([...chosen.treatment, ...chosen.comparison])];

  // Everyone at the chosen venues, split the way the comparison card says.
  const fullTreatment = chosen.treatment.map((v) => ({ rows: arms[v].treatment, weight: findVenueWeight(arms[v]) }));
  const fullComparison = chosen.comparison.map((v) => ({ rows: arms[v].comparison, weight: findVenueWeight(arms[v]) }));
  const drawn = (side: SidePart[]) => (size === 'oneVenueAll' ? side : side.map((p) => ({ rows: drawWithoutReplacement(p.rows, SAMPLE_PER_GROUP, random), weight: p.weight })));
  const sampleTreatment = drawn(fullTreatment);
  const sampleComparison = drawn(fullComparison);

  const trueEffect = computeTrueEffect(dataset, effect);
  const targetAll = computeWithinVenueEffect(
    dataset,
    effect,
    arms,
    arms.map((a) => a.venue),
  );
  const targetUsed = computeWithinVenueEffect(dataset, effect, arms, usedVenues);
  const planEveryone = computeDifference(dataset, effect, fullTreatment, fullComparison);
  const estimate = computeDifference(dataset, effect, sampleTreatment, sampleComparison);

  return {
    plan,
    seed,
    treatmentVenues: chosen.treatment,
    comparisonVenues: chosen.comparison,
    treatmentCount: sampleTreatment.reduce((n, p) => n + p.rows.length, 0),
    comparisonCount: sampleComparison.reduce((n, p) => n + p.rows.length, 0),
    estimate,
    breakdown: {
      trueEffect,
      targetShift: targetAll - trueEffect,
      venueShift: targetUsed - targetAll,
      comparisonBias: planEveryone - targetUsed,
      chance: estimate - planEveryone,
    },
  };
}

/** Sum of the five parts (equals the estimate up to rounding). */
export function sumBreakdown(b: Breakdown): number {
  return b.trueEffect + b.targetShift + b.venueShift + b.comparisonBias + b.chance;
}

/** The parts of a result that can push it away from the true effect. */
export type CauseId = 'targetShift' | 'venueShift' | 'comparisonBias' | 'chance';

/** Ratio of the largest cause to the true effect below which a result counts as close to it. */
export const CLOSE_RATIO = 0.1;

/** The part with the largest absolute size among the four that move a result away from the true effect. */
export function findLargestCause(b: Breakdown): CauseId {
  const causes: CauseId[] = ['targetShift', 'venueShift', 'comparisonBias', 'chance'];
  return causes.reduce((best, id) => (Math.abs(b[id]) > Math.abs(b[best]) ? id : best));
}
