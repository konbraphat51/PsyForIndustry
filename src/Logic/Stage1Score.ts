// Pure scoring functions for Stage 1 (prediction game).

import type { Prediction, Winner } from '../Types';

/** Absolute difference between a predicted and the actual effect. */
export function calculateAbsError(predicted: number, actual: number): number {
  return Math.abs(predicted - actual);
}

/** Arithmetic mean; 0 for an empty list. */
export function calculateMean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

/** Aggregated crowd opinion for one case. */
export type CrowdSummary = { meanEffect: number; winner: Winner };

/** Average effect plus the most common winner (ties resolve in A, B, none order). */
export function summarizeCrowd(preds: Prediction[]): CrowdSummary {
  const counts: Record<Winner, number> = { A: 0, B: 0, none: 0 };
  for (const p of preds) counts[p.winner]++;
  const winner = (['A', 'B', 'none'] as Winner[]).reduce((best, w) => (counts[w] > counts[best] ? w : best), 'A');
  return { meanEffect: calculateMean(preds.map((p) => p.effectPct)), winner };
}

/** Errors of one participant and the crowd for one case. */
export type CaseResult = {
  myError: number;
  crowdError: number;
  avgIndividualCrowdError: number; // mean error of each crowd member
  winnerCorrect: boolean;
};

/** Scores one participant's prediction against the truth and the crowd. */
export function scoreCase(
  truth: { winner: Winner; effectPct: number },
  mine: Prediction,
  crowdPreds: Prediction[],
): CaseResult {
  const c = summarizeCrowd(crowdPreds);
  return {
    myError: calculateAbsError(mine.effectPct, truth.effectPct),
    crowdError: calculateAbsError(c.meanEffect, truth.effectPct),
    avgIndividualCrowdError: calculateMean(crowdPreds.map((p) => calculateAbsError(p.effectPct, truth.effectPct))),
    winnerCorrect: mine.winner === truth.winner,
  };
}

/** Stage 1 totals over all answered cases. */
export type Stage1Summary = {
  myMeanError: number;
  crowdMeanError: number;
  crowdIndividualMeanError: number;
  winnersCorrect: number;
  total: number;
};

/** Aggregates per-case results into Stage 1 totals. */
export function summarizeStage1(results: CaseResult[]): Stage1Summary {
  return {
    myMeanError: calculateMean(results.map((r) => r.myError)),
    crowdMeanError: calculateMean(results.map((r) => r.crowdError)),
    crowdIndividualMeanError: calculateMean(results.map((r) => r.avgIndividualCrowdError)),
    winnersCorrect: results.filter((r) => r.winnerCorrect).length,
    total: results.length,
  };
}
