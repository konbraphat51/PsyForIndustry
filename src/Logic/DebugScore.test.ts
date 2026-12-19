import { describe, expect, it } from 'vitest';
import { combineScores, scoreMemo } from './DebugScore';
import { memos } from '../Data/Memos';

const chat = memos[0];

describe('debugScore', () => {
  it('gives full marks for the perfect answer', () => {
    const r = scoreMemo(chat, { S2: ['comparison', 'trials'], S4: ['target', 'metric'] });
    expect(r.hitBugIds).toHaveLength(4);
    expect(r.score).toBe(1);
  });

  it('accepts the comparison bug on either S2 or S3', () => {
    const r = scoreMemo(chat, { S3: ['comparison'] });
    expect(r.hitBugIds).toEqual(['chat-compare']);
    expect(r.missedBugIds).toHaveLength(3);
  });

  it('counts tags on clean sentences as false positives', () => {
    const r = scoreMemo(chat, { S1: ['comparison'], S5: ['trials'] });
    expect(r.falsePositives).toHaveLength(2);
    expect(r.numerator).toBe(0);
    expect(r.denominator).toBe(6);
  });

  it('gives half credit for the right sentence with the wrong question', () => {
    const r = scoreMemo(chat, { S4: ['target', 'trials'] });
    expect(r.hitBugIds).toEqual(['chat-target']);
    expect(r.partialBugIds).toEqual(['chat-metric']);
    expect(r.falsePositives).toHaveLength(0);
    expect(r.numerator).toBe(1.5);
  });

  it('treats an extra wrong tag with nothing left to absorb it as a false positive', () => {
    const r = scoreMemo(chat, { S4: ['target', 'metric', 'comparison'] });
    expect(r.falsePositives).toEqual([{ sentenceId: 'S4', question: 'comparison' }]);
  });

  it('returns 0 for no tags and combines scores', () => {
    const a = scoreMemo(chat, {});
    expect(a.score).toBe(0);
    const b = scoreMemo(memos[1], { T2: ['target', 'metric'], T3: ['trials'], T4: ['comparison'] });
    expect(b.score).toBe(1);
    expect(combineScores([a, b])).toBeCloseTo(4 / 8);
  });
});
