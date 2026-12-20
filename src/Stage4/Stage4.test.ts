import { describe, expect, it } from 'vitest';
import { EFFECT_IDS, type ManyLabsDataset } from './Dataset.ts';
import { createTargetFilter, findMedianAge, TARGET_IDS } from './Targets.ts';
import { groupArmsByVenue } from './VenueArms.ts';
import { createSeededRandom, drawWithoutReplacement } from './Sampling.ts';
import { COMPARISON_IDS, computeTrueEffect, countChangedSlots, findLargestCause, runPlan, SIZE_IDS, sumBreakdown, type Plan, type PlanRun } from './Plan.ts';
import { judgeFix, judgeFool, judgeHit } from './Missions.ts';
import realData from '../Data/ManyLabs1.json';

type FixtureRow = { venue: number; sex: number | null; age: number | null; group: number; outcome: number | null };

/** Builds a dataset where every effect has the same group/outcome columns. */
function createFixture(rows: FixtureRow[]): ManyLabsDataset {
  const columns: Record<string, unknown[]> = {
    venue: rows.map((r) => r.venue),
    sex: rows.map((r) => r.sex),
    age: rows.map((r) => r.age),
  };
  for (const id of EFFECT_IDS) {
    columns[`${id}Group`] = rows.map((r) => r.group);
    columns[`${id}Outcome`] = rows.map((r) => r.outcome);
  }
  // v0 = US online, v1 = US in-lab, v2 = international in-lab
  return { venues: { id: ['v0', 'v1', 'v2'], us: [1, 1, 0], online: [1, 0, 0] }, columns } as unknown as ManyLabsDataset;
}

const row = (venue: number, group: number, outcome: number | null, sex: number | null = 0, age: number | null = 20): FixtureRow => ({ venue, sex, age, group, outcome });

// Rating effect ('sunk', unit = 1). Venue differences: v0 = 7 − 4 = 3 (n 4), v1 = 0 (n 6), v2 = 3 − 1 = 2 (n 4).
const fixture = createFixture([
  row(0, 1, 6, 0, 18),
  row(0, 1, 8, 1, 30),
  row(0, 0, 4, 0, 19),
  row(0, 0, 4, 1, 40),
  row(1, 1, 5, 0, 22),
  row(1, 1, 5, 1, 23),
  row(1, 1, 5, null, null),
  row(1, 0, 5, 0, 25),
  row(1, 0, 5, 1, 26),
  row(1, 0, 5, 0, 27),
  row(1, 0, null, 1, 28), // missing outcome: excluded
  row(2, 1, 3, 0, 20),
  row(2, 1, 3, 1, 21),
  row(2, 0, 1, 0, 50),
  row(2, 0, 1, 1, 60),
]);
const basePlan: Plan = { effect: 'sunk', comparison: 'c1', target: 'all', size: 'allVenues20' };
const dataset = realData as unknown as ManyLabsDataset;

describe('targets', () => {
  it('splits age at the median and drops missing values', () => {
    expect(findMedianAge(fixture)).toBe(25.5); // 14 known ages; the middle two are 25 and 26
    const isYounger = createTargetFilter(fixture, 'younger');
    const isFemale = createTargetFilter(fixture, 'female');
    expect(isYounger(6)).toBe(false); // age missing
    expect(isFemale(6)).toBe(false); // sex missing
    expect(isYounger(0)).toBe(true);
  });
});

describe('venue arms', () => {
  it('drops rows with a missing outcome and caches the result', () => {
    const arms = groupArmsByVenue(fixture, 'sunk', 'all');
    expect(arms[1].comparison).toEqual([7, 8, 9]);
    expect(groupArmsByVenue(fixture, 'sunk', 'all')).toBe(arms);
  });
});

describe('sampling', () => {
  it('is reproducible with the same seed', () => {
    const items = Array.from({ length: 50 }, (_, i) => i);
    expect(drawWithoutReplacement(items, 20, createSeededRandom(7))).toEqual(drawWithoutReplacement(items, 20, createSeededRandom(7)));
    expect(new Set(drawWithoutReplacement(items, 20, createSeededRandom(7))).size).toBe(20);
  });
  it('returns everyone when there are fewer than asked', () => {
    expect(drawWithoutReplacement([1, 2, 3], 20, createSeededRandom(1)).sort()).toEqual([1, 2, 3]);
  });
});

describe('runPlan', () => {
  it('weights each venue difference by its number of participants', () => {
    expect(computeTrueEffect(fixture, 'sunk')).toBeCloseTo((4 * 3 + 6 * 0 + 4 * 2) / 14, 10);
  });

  it('reports the real group sizes when a venue has fewer than 20', () => {
    const run = runPlan(fixture, { ...basePlan, comparison: 'c2' }, 1)!;
    expect(run.treatmentVenues).toEqual([0, 1]);
    expect(run.comparisonVenues).toEqual([2]);
    expect(run.treatmentCount).toBe(5);
    expect(run.comparisonCount).toBe(2);
    // US treatment mean (4·7 + 6·5) / 10 = 5.8, international comparison mean 1.
    expect(run.estimate).toBeCloseTo(4.8, 10);
    expect(run.breakdown.chance).toBeCloseTo(0, 10);
    expect(run.breakdown.venueShift).toBeCloseTo(0, 10);
    expect(run.breakdown.comparisonBias).toBeCloseTo(4.8 - 20 / 14, 10);
  });

  it('has no chance part when everyone at the venue is used', () => {
    for (let seed = 0; seed < 10; seed++) expect(runPlan(fixture, { ...basePlan, size: 'oneVenueAll' }, seed)!.breakdown.chance).toBe(0);
  });

  it('puts the gap between one venue and all venues into the venue part', () => {
    const run = runPlan(fixture, { ...basePlan, size: 'oneVenueAll' }, 3)!;
    const venueEffect = [3, 0, 2][run.treatmentVenues[0]];
    expect(run.breakdown.venueShift).toBeCloseTo(venueEffect - 20 / 14, 10);
    expect(run.estimate).toBeCloseTo(venueEffect, 10);
  });

  it('gives the same result for the same seed', () => {
    const plan: Plan = { ...basePlan, comparison: 'c3', size: 'oneVenue20' };
    expect(runPlan(fixture, plan, 42)).toEqual(runPlan(fixture, plan, 42));
  });

  it('adds up the five parts to the estimate for every card combination (fixture)', () => {
    for (const comparison of COMPARISON_IDS)
      for (const target of TARGET_IDS)
        for (const size of SIZE_IDS)
          for (let seed = 0; seed < 5; seed++) {
            const run = runPlan(fixture, { effect: 'sunk', comparison, target, size }, seed);
            if (run) expect(sumBreakdown(run.breakdown)).toBeCloseTo(run.estimate, 9);
          }
  });

  it('adds up the five parts to the estimate for every card combination (real data)', () => {
    for (const effect of EFFECT_IDS)
      for (const comparison of COMPARISON_IDS)
        for (const target of TARGET_IDS)
          for (const size of SIZE_IDS)
            for (const seed of [1, 2]) {
              const run = runPlan(dataset, { effect, comparison, target, size }, seed)!;
              expect(Number.isFinite(run.estimate)).toBe(true);
              expect(Math.abs(sumBreakdown(run.breakdown) - run.estimate)).toBeLessThan(1e-9);
            }
  });

  it('is reproducible on the real data and changes with the seed', () => {
    const plan: Plan = { effect: 'quote', comparison: 'c2', target: 'all', size: 'oneVenue20' };
    expect(runPlan(dataset, plan, 5)).toEqual(runPlan(dataset, plan, 5));
    const estimates = new Set(Array.from({ length: 10 }, (_, s) => runPlan(dataset, plan, s)!.estimate));
    expect(estimates.size).toBeGreaterThan(1);
  });
});

describe('missions', () => {
  const makeRun = (estimate: number, trueEffect: number, comparisonBias = 0, venueShift = 0): PlanRun => ({
    plan: basePlan,
    seed: 0,
    treatmentVenues: [],
    comparisonVenues: [],
    treatmentCount: 0,
    comparisonCount: 0,
    estimate,
    breakdown: { trueEffect, targetShift: 0, venueShift, comparisonBias, chance: estimate - trueEffect - comparisonBias - venueShift },
  });

  it('hit: inside the tolerance (inclusive)', () => {
    expect(judgeHit(makeRun(12, 10), 2)).toBe(true);
    expect(judgeHit(makeRun(8, 10), 2)).toBe(true);
    expect(judgeHit(makeRun(12.01, 10), 2)).toBe(false);
  });

  it('fool: opposite sign, or at least K times in the same direction', () => {
    expect(judgeFool(makeRun(-0.1, 10), 'opposite', 2)).toBe(true);
    expect(judgeFool(makeRun(0, 10), 'opposite', 2)).toBe(false);
    expect(judgeFool(makeRun(20, 10), 'multiple', 2)).toBe(true);
    expect(judgeFool(makeRun(19.99, 10), 'multiple', 2)).toBe(false);
    expect(judgeFool(makeRun(-30, 10), 'multiple', 2)).toBe(false);
  });

  it('fix: |bias| + |venue shift| at most B (inclusive)', () => {
    expect(judgeFix(makeRun(0, 10, 1, -2), 3)).toBe(true);
    expect(judgeFix(makeRun(0, 10, 1.5, -1.6), 3)).toBe(false);
  });

  it('counts changed card slots', () => {
    expect(countChangedSlots(basePlan, basePlan)).toBe(0);
    expect(countChangedSlots(basePlan, { ...basePlan, comparison: 'c2', size: 'oneVenue20' })).toBe(2);
  });
});

describe('findLargestCause', () => {
  it('picks the part with the largest absolute value, ignoring the true effect', () => {
    expect(findLargestCause({ trueEffect: 50, targetShift: 1, venueShift: -3, comparisonBias: 2, chance: 0.5 })).toBe('venueShift');
    expect(findLargestCause({ trueEffect: 0, targetShift: 0, venueShift: 0, comparisonBias: -9, chance: 8 })).toBe('comparisonBias');
  });
});
