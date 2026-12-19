import type { Prediction, Winner } from '../types';

export function absError(predicted: number, actual: number): number {
  return Math.abs(predicted - actual);
}

export function mean(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

export type CrowdSummary = { meanEffect: number; winner: Winner };

// Average effect plus the most common winner (ties resolve A, B, none order).
export function summarizeCrowd(preds: Prediction[]): CrowdSummary {
  const counts: Record<Winner, number> = { A: 0, B: 0, none: 0 };
  for (const p of preds) counts[p.winner]++;
  const winner = (['A', 'B', 'none'] as Winner[]).reduce((best, w) => (counts[w] > counts[best] ? w : best), 'A');
  return { meanEffect: mean(preds.map((p) => p.effectPct)), winner };
}

export type CaseResult = {
  myError: number;
  crowdError: number;
  avgIndividualCrowdError: number; // mean error of each crowd member
  winnerCorrect: boolean;
};

export function scoreCase(
  truth: { winner: Winner; effectPct: number },
  mine: Prediction,
  crowdPreds: Prediction[],
): CaseResult {
  const c = summarizeCrowd(crowdPreds);
  return {
    myError: absError(mine.effectPct, truth.effectPct),
    crowdError: absError(c.meanEffect, truth.effectPct),
    avgIndividualCrowdError: mean(crowdPreds.map((p) => absError(p.effectPct, truth.effectPct))),
    winnerCorrect: mine.winner === truth.winner,
  };
}

export type Stage1Summary = {
  myMeanError: number;
  crowdMeanError: number;
  crowdIndividualMeanError: number;
  winnersCorrect: number;
  total: number;
};

export function summarizeStage1(results: CaseResult[]): Stage1Summary {
  return {
    myMeanError: mean(results.map((r) => r.myError)),
    crowdMeanError: mean(results.map((r) => r.crowdError)),
    crowdIndividualMeanError: mean(results.map((r) => r.avgIndividualCrowdError)),
    winnersCorrect: results.filter((r) => r.winnerCorrect).length,
    total: results.length,
  };
}
