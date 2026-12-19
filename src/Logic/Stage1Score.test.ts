import { describe, expect, it } from 'vitest';
import { calculateAbsError, calculateMean, scoreCase, summarizeCrowd, summarizeStage1 } from './Stage1Score';
import type { Prediction } from '../Types';

const p = (winner: Prediction['winner'], effectPct: number): Prediction => ({ winner, effectPct, confidence: 2 });

describe('stage1Score', () => {
  it('computes absolute error and mean', () => {
    expect(calculateAbsError(-3, 5)).toBe(8);
    expect(calculateMean([])).toBe(0);
    expect(calculateMean([2, 4])).toBe(3);
  });

  it('summarizes the crowd by mean effect and plurality winner', () => {
    const s = summarizeCrowd([p('B', 10), p('B', 6), p('none', 0)]);
    expect(s.winner).toBe('B');
    expect(s.meanEffect).toBeCloseTo(16 / 3);
  });

  it('scores a case against the truth', () => {
    const r = scoreCase({ winner: 'B', effectPct: 12 }, p('A', -4), [p('B', 8), p('B', 16)]);
    expect(r.myError).toBe(16);
    expect(r.crowdError).toBe(0);
    expect(r.avgIndividualCrowdError).toBe(4);
    expect(r.winnerCorrect).toBe(false);
  });

  it('summarizes across cases', () => {
    const s = summarizeStage1([
      { myError: 10, crowdError: 2, avgIndividualCrowdError: 8, winnerCorrect: true },
      { myError: 6, crowdError: 4, avgIndividualCrowdError: 6, winnerCorrect: false },
    ]);
    expect(s).toMatchObject({ myMeanError: 8, crowdMeanError: 3, crowdIndividualMeanError: 7, winnersCorrect: 1, total: 2 });
  });
});
