import { describe, expect, it } from 'vitest';
import { canOpenQuestion, countOpenedKeys, countRemainingTickets, openQuestion } from './Stage3';
import { realCases } from '../Data/RealCases';
import type { RealCase } from '../Types';

const poll = realCases[0];

describe('stage3 tickets', () => {
  it('spends one ticket per opened card', () => {
    expect(countRemainingTickets(poll, [])).toBe(3);
    expect(countRemainingTickets(poll, ['q1', 'q2'])).toBe(1);
    expect(countRemainingTickets(poll, ['q1', 'q2', 'q3', 'q4'])).toBe(0);
  });

  it('refuses unknown, already opened or ticketless cards', () => {
    expect(canOpenQuestion(poll, [], 'q1')).toBe(true);
    expect(canOpenQuestion(poll, [], 'nope')).toBe(false);
    expect(canOpenQuestion(poll, ['q1'], 'q1')).toBe(false);
    expect(canOpenQuestion(poll, ['q1', 'q2', 'q3'], 'q4')).toBe(false);
  });

  it('opens cards without mutating the input', () => {
    const before = ['q1'];
    expect(openQuestion(poll, before, 'q5')).toEqual(['q1', 'q5']);
    expect(openQuestion(poll, before, 'q1')).toEqual(['q1']);
    expect(before).toEqual(['q1']);
  });
});

describe('countOpenedKeys', () => {
  it('counts only key cards', () => {
    expect(countOpenedKeys(poll, [])).toEqual({ opened: 0, total: 4 });
    expect(countOpenedKeys(poll, ['q1', 'q5', 'q4'])).toEqual({ opened: 2, total: 4 });
    expect(countOpenedKeys(poll, ['q5', 'q6'])).toEqual({ opened: 0, total: 4 });
  });

  it('ignores ids that are not in the case', () => {
    expect(countOpenedKeys(poll, ['q1', 'x'])).toEqual({ opened: 1, total: 4 });
  });
});

// Words that would give away the real case; must not appear in anything shown before the reveal.
const spoilers: Record<string, string[]> = {
  'mail-poll-1936': ['Literary', 'Digest', 'Roosevelt', 'Landon', 'Gallup', 'ルーズベルト', 'ランドン', 'ギャラップ', 'Lusinchi', 'Squire', 'Cahalan'],
  'search-ads-2012': ['eBay', 'Blake', 'Nosko', 'Tadelis', 'Econometrica'],
};

/** Every text a player can see before the reveal. */
function collectPlayTexts(c: RealCase): string[] {
  const texts = [c.disguisedName, c.era, c.memo, c.decisionPrompt, c.outcome, ...c.questions.flatMap((q) => [q.label, q.answer]), ...c.options.flatMap((o) => [o.label, o.feedback]), ...c.hindsightFacts.map((f) => f.text), ...c.maskedNames.map((m) => m.masked)];
  return texts.flatMap((x) => [x.en, x.ja]);
}

/** Every text Stage 3 can show, reveal included. */
function collectAllTexts(c: RealCase): string[] {
  const localized = [c.realName, ...c.questions.flatMap((q) => (q.revealNote ? [q.revealNote] : [])), ...c.maskedNames.map((m) => m.real)].flatMap((x) => [x.en, x.ja]);
  return [...collectPlayTexts(c), ...localized, ...c.sources, ...c.hindsightFacts.map((f) => f.source), ...c.questions.flatMap((q) => (q.source ? [q.source] : []))];
}

// Results that belong to Stage 4 and must never appear anywhere in Stage 3.
const stage4Results = ['−63', '-63', '0.66', '4,173', '4173', '1,632', '1632', '新規客', '久しぶりの客', 'new customers'];

describe('real case data', () => {
  it.each(realCases.map((c) => [c.id, c] as const))('%s does not show Stage 4 results', (_, c) => {
    for (const text of collectAllTexts(c)) {
      for (const w of stage4Results) expect(text, `"${w}" leaks`).not.toContain(w);
    }
  });

  it.each(realCases.map((c) => [c.id, c] as const))('%s has the expected shape', (_, c) => {
    expect(c.questions).toHaveLength(6);
    expect(c.options).toHaveLength(3);
    expect(c.tickets).toBe(3);
    expect(new Set(c.questions.map((q) => q.id)).size).toBe(6);
    expect(new Set(c.options.map((o) => o.id)).size).toBe(3);
    expect(c.questions.some((q) => q.isKey)).toBe(true);
    expect(c.questions.every((q) => q.relatedQuestions.length > 0)).toBe(true);
    expect(c.sources.length).toBeGreaterThan(0);
  });

  it.each(realCases.map((c) => [c.id, c] as const))('%s does not reveal its real name during play', (id, c) => {
    const words = spoilers[id];
    expect(words, `add spoiler words for ${id}`).toBeDefined();
    for (const text of collectPlayTexts(c)) {
      for (const w of words) expect(text, `"${w}" leaks`).not.toContain(w);
    }
  });
});
