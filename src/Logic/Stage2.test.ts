import { describe, expect, it } from 'vitest';
import { planSwaps, scoreDetection } from './Stage2';
import { createMulberry32 } from '../Crowd/Rng';

describe('stage2', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  it('plans distinct trials with the requested number of swaps', () => {
    const t = planSwaps(ids, 3, 2, createMulberry32(1));
    expect(t).toHaveLength(3);
    expect(new Set(t.map((x) => x.pairId)).size).toBe(3);
    expect(t.filter((x) => x.swapped)).toHaveLength(2);
  });

  it('is reproducible with the same seed', () => {
    expect(planSwaps(ids, 3, 2, createMulberry32(7))).toEqual(planSwaps(ids, 3, 2, createMulberry32(7)));
  });

  it('counts detections and false alarms', () => {
    const trials = [
      { pairId: 'a', swapped: true },
      { pairId: 'b', swapped: true },
      { pairId: 'c', swapped: false },
    ];
    expect(scoreDetection(trials, { a: true, b: false, c: true })).toEqual({ swaps: 2, detected: 1, falseAlarms: 1 });
  });
});
