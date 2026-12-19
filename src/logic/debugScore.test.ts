import { describe, expect, it } from 'vitest';
import { combinedScore, scoreMemo } from './debugScore';
import { memos } from '../data/memos';

const chat = memos[0];

describe('debugScore', () => {
  it('gives full marks for the perfect answer', () => {
    const r = scoreMemo(chat, { S2: ['比較', '回数'], S4: ['対象', '指標'] });
    expect(r.hitBugIds).toHaveLength(4);
    expect(r.score).toBe(1);
  });

  it('accepts the comparison bug on either S2 or S3', () => {
    const r = scoreMemo(chat, { S3: ['比較'] });
    expect(r.hitBugIds).toEqual(['chat-compare']);
    expect(r.missedBugIds).toHaveLength(3);
  });

  it('counts tags on clean sentences as false positives', () => {
    const r = scoreMemo(chat, { S1: ['比較'], S5: ['回数'] });
    expect(r.falsePositives).toHaveLength(2);
    expect(r.numerator).toBe(0);
    expect(r.denominator).toBe(6);
  });

  it('gives half credit for the right sentence with the wrong question', () => {
    const r = scoreMemo(chat, { S4: ['対象', '回数'] });
    expect(r.hitBugIds).toEqual(['chat-target']);
    expect(r.partialBugIds).toEqual(['chat-metric']);
    expect(r.falsePositives).toHaveLength(0);
    expect(r.numerator).toBe(1.5);
  });

  it('treats an extra wrong tag with nothing left to absorb it as a false positive', () => {
    const r = scoreMemo(chat, { S4: ['対象', '指標', '比較'] });
    expect(r.falsePositives).toEqual([{ sentenceId: 'S4', question: '比較' }]);
  });

  it('returns 0 for no tags and combines scores', () => {
    const a = scoreMemo(chat, {});
    expect(a.score).toBe(0);
    const b = scoreMemo(memos[1], { T2: ['対象', '指標'], T3: ['回数'], T4: ['比較'] });
    expect(b.score).toBe(1);
    expect(combinedScore([a, b])).toBeCloseTo(4 / 8);
  });
});
