// Mission rules and their pass/fail checks.

import type { EffectId } from './Dataset.ts';
import type { Plan, PlanRun } from './Plan.ts';

/** Mission identifiers: hit the true effect, fool with a misleading plan, fix the boss's plan. */
export type MissionId = 'hit' | 'fool' | 'fix';

/** All missions in display order. */
export const MISSION_IDS: MissionId[] = ['hit', 'fool', 'fix'];

/** "Hit": get within `tolerance` of the true effect. */
export type HitMission = { id: 'hit'; effect: EffectId; tolerance: number };
/** "Fool": show the opposite sign, or at least `factor` times the true effect. */
export type FoolMission = { id: 'fool'; effect: EffectId; goal: 'opposite' | 'multiple'; factor: number };
/** "Fix": change one card of `bossPlan` so that |comparison bias| + |venue shift| ≤ `maxError`. */
export type FixMission = { id: 'fix'; bossPlan: Plan; bossSeed: number; maxError: number };
/** Any mission. */
export type Mission = HitMission | FoolMission | FixMission;

/** The three missions; numbers chosen from the analysis in `Docs/ManyLabs1Analysis.md` (units: percentage points). */
export const MISSIONS: { hit: HitMission; fool: FoolMission; fix: FixMission } = {
  hit: { id: 'hit', effect: 'scales', tolerance: 5 },
  fool: { id: 'fool', effect: 'reciprocity', goal: 'opposite', factor: 2 },
  fix: { id: 'fix', bossPlan: { effect: 'allowedforbidden', comparison: 'c2', target: 'all', size: 'allVenues20' }, bossSeed: 1, maxError: 2 },
};

/** The effect a mission is fixed to. */
export function findMissionEffect(mission: Mission): EffectId {
  return mission.id === 'fix' ? mission.bossPlan.effect : mission.effect;
}

/** True when the estimate is within `tolerance` of the true effect (inclusive). */
export function judgeHit(run: PlanRun, tolerance: number): boolean {
  return Math.abs(run.estimate - run.breakdown.trueEffect) <= tolerance;
}

/** True when the estimate points the other way from the true effect, or is at least `factor` times it in the same direction. */
export function judgeFool(run: PlanRun, goal: 'opposite' | 'multiple', factor: number): boolean {
  const truth = run.breakdown.trueEffect;
  if (goal === 'opposite') return run.estimate * truth < 0;
  return run.estimate * truth > 0 && Math.abs(run.estimate) >= factor * Math.abs(truth);
}

/** True when the parts that do not shrink with more people are small enough (inclusive). */
export function judgeFix(run: PlanRun, maxError: number): boolean {
  return Math.abs(run.breakdown.comparisonBias) + Math.abs(run.breakdown.venueShift) <= maxError;
}

/** Judges a run against a mission. */
export function judgeMission(mission: Mission, run: PlanRun): boolean {
  switch (mission.id) {
    case 'hit':
      return judgeHit(run, mission.tolerance);
    case 'fool':
      return judgeFool(run, mission.goal, mission.factor);
    case 'fix':
      return judgeFix(run, mission.maxError);
  }
}
