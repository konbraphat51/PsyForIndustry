import { describe, expect, it } from 'vitest';
import { methodComparisonCases } from '../Data/MethodComparison';
import type { MethodComparisonCase } from '../Types';
import {
  buildComparisonMessage,
  canCompare,
  computeTwoPartyShare,
  createStage4Run,
  decideAtCurrent,
  findBinIndex,
  findClosestEstimates,
  findNextPhase,
  formatPercent,
  hasVerdictFlip,
  isInsideInterval,
  judgeAll,
  judgeEstimate,
  lockCriterion,
  setCriterion,
  setPrediction,
  showNextEstimate,
} from './Stage4';

const ads = methodComparisonCases[0];
const poll = methodComparisonCases[1];
const experiment = ads.estimates[2];

describe('judging against the criterion', () => {
  it('continues at or above the criterion and stops below it', () => {
    expect(judgeEstimate(10, 0)).toBe('meets');
    expect(judgeEstimate(0, 0)).toBe('meets');
    expect(judgeEstimate(-63, 0)).toBe('fails');
  });

  it('detects whether the methods disagree', () => {
    expect(judgeAll(ads, 0)).toEqual(['meets', 'meets', 'fails']);
    expect(hasVerdictFlip(judgeAll(ads, 0))).toBe(true);
    expect(hasVerdictFlip(judgeAll(ads, -100))).toBe(false);
    expect(hasVerdictFlip(['fails', 'fails'])).toBe(false);
  });

  it('checks whether the criterion is inside a confidence interval', () => {
    expect(isInsideInterval(-50, experiment)).toBe(true);
    expect(isInsideInterval(-124, experiment)).toBe(true);
    expect(isInsideInterval(0, experiment)).toBe(false);
    expect(isInsideInterval(-130, experiment)).toBe(false);
    expect(isInsideInterval(0, poll.estimates[0])).toBe(false);
  });
});

describe('prediction bins', () => {
  const bins = ads.predictionBins!;

  it('puts each value in its bin', () => {
    expect(findBinIndex(bins, -63)).toBe(0);
    expect(findBinIndex(bins, 0)).toBe(1);
    expect(findBinIndex(bins, 1632)).toBe(3);
    expect(findBinIndex(bins, 4173)).toBe(4);
    expect(findBinIndex(bins, -500)).toBe(0);
  });

  it('finds the estimate whose bin is closest to the guess', () => {
    expect(findClosestEstimates(ads, 'below-0')).toEqual(['experiment']);
    expect(findClosestEstimates(ads, '0-100')).toEqual(['experiment']);
    expect(findClosestEstimates(ads, '100-500')).toEqual(['adjusted']);
    expect(findClosestEstimates(ads, '500-2000')).toEqual(['adjusted']);
    expect(findClosestEstimates(ads, 'over-2000')).toEqual(['raw-data']);
    expect(findClosestEstimates(ads, 'nope')).toEqual([]);
  });

  it('returns every estimate on a tie', () => {
    const tied: MethodComparisonCase = { ...ads, estimates: [{ ...experiment, id: 'low', value: -50 }, { ...experiment, id: 'high', value: 300 }] };
    expect(findClosestEstimates(tied, '0-100')).toEqual(['low', 'high']);
  });
});

describe('numbers', () => {
  it('computes the two-party share of the mail-in poll', () => {
    expect(computeTwoPartyShare(1293669, 972897)).toBe(57.1);
    expect(poll.estimates[0].value).toBe(57.1);
  });

  it('formats percentages', () => {
    expect(formatPercent(4173)).toBe('4,173%');
    expect(formatPercent(-63)).toBe('−63%');
    expect(formatPercent(57.1)).toBe('57.1%');
  });

  it('keeps the round-2 explanation consistent with the figures', () => {
    expect(Math.round((100 - poll.actual!.value - (100 - poll.estimates[1].value)) * 10) / 10).toBe(6.8);
  });
});

describe('buildComparisonMessage', () => {
  it('reports a flip', () => {
    expect(buildComparisonMessage(ads, 2000, 'ja')[0]).toContain('「手元のデータで見る」なら継続、「分析を工夫する」と「実際に止めて比べる」なら停止');
    expect(buildComparisonMessage(ads, 0, 'ja')).toEqual(['あなたが先に決めた基準（ROI 0%）では、「手元のデータで見る」と「分析を工夫する」なら継続、「実際に止めて比べる」なら停止になります。測り方を変えただけで、同じ基準から逆の判断が出ました。']);
    expect(buildComparisonMessage(ads, 0, 'en')[0]).toContain('"Look at the data you have" and "Refine the analysis"');
  });

  it('reports when every method agrees', () => {
    expect(buildComparisonMessage(ads, -150, 'ja')).toEqual(['あなたが先に決めた基準（ROI −150%）では、どの測り方でも継続になります。この基準では、測り方を変えても判断は変わりませんでした。']);
    const lines = buildComparisonMessage(poll, 60, 'ja');
    expect(lines).toEqual(['あなたが先に決めた基準（挑戦者Bの得票率 60%）では、どの測り方でも載せないになります。この基準では、測り方を変えても判断は変わりませんでした。']);
  });

  it('adds the uncertainty note when the criterion is inside the band', () => {
    const lines = buildComparisonMessage(ads, -50, 'ja');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('ROI −50%');
    expect(lines[1]).toBe('あなたの基準は実験結果の不確かさの幅の中にあるため、この実験だけでは判断が確定しません。');
    expect(buildComparisonMessage(ads, -150, 'en')).toHaveLength(1);
  });
});

describe('stage 4 run', () => {
  it('locks the criterion and prediction for good', () => {
    let run = createStage4Run(ads);
    expect(run.criterion).toBe(0);
    run = setCriterion(ads, run, 47);
    expect(run.criterion).toBe(45);
    run = setCriterion(ads, run, 999);
    expect(run.criterion).toBe(300);
    expect(lockCriterion(ads, run)).toBe(run); // prediction still missing
    run = lockCriterion(ads, setPrediction(ads, run, '0-100'));
    expect(run).toMatchObject({ locked: true, phase: 'steps', shownCount: 1 });
    expect(setCriterion(ads, run, 0)).toBe(run);
    expect(setPrediction(ads, run, 'below-0')).toBe(run);
  });

  it('does not need a prediction when the case has none', () => {
    expect(lockCriterion(poll, createStage4Run(poll)).locked).toBe(true);
  });

  it('records only the first decision and still shows every estimate', () => {
    let run = lockCriterion(ads, setPrediction(ads, createStage4Run(ads), 'over-2000'));
    run = decideAtCurrent(ads, run);
    expect(run.decision).toEqual({ estimateId: 'raw-data', verdict: 'meets' });
    expect(canCompare(ads, run)).toBe(false);
    run = decideAtCurrent(ads, showNextEstimate(ads, run));
    expect(run.decision?.estimateId).toBe('raw-data');
    run = showNextEstimate(ads, showNextEstimate(ads, run));
    expect(run.shownCount).toBe(3);
    expect(canCompare(ads, run)).toBe(true);
  });

  it('skips the reflection when the case has none', () => {
    expect(findNextPhase(ads, 'explanation')).toBe('reflection');
    expect(findNextPhase(poll, 'explanation')).toBe('reveal');
    expect(findNextPhase(ads, 'reveal')).toBe('reveal');
  });
});

// Words that would give away the real case; must not appear in anything shown before the reveal.
const spoilers: Record<string, string[]> = {
  'general-search-ads-2012': ['eBay', 'Blake', 'Nosko', 'Tadelis', 'Econometrica'],
  'mail-poll-1936': ['Literary', 'Digest', 'Roosevelt', 'Landon', 'Gallup', 'ルーズベルト', 'ランドン', 'ギャラップ', 'Lusinchi', 'Squire'],
};

/** Every text a player can see before the reveal. */
function collectPlayTexts(c: MethodComparisonCase): string[] {
  const texts = [
    c.disguisedName,
    c.intro,
    c.criterionName,
    c.criterionPrompt,
    ...(c.criterionHelp ? [c.criterionHelp] : []),
    c.verdictLabels.meets,
    c.verdictLabels.fails,
    ...(c.predictionPrompt ? [c.predictionPrompt] : []),
    ...(c.predictionBins ?? []).map((b) => b.label),
    ...c.estimates.flatMap((e) => [e.label, e.description, ...(e.effortText ? [e.effortText] : [])]),
    ...(c.actual ? [c.actual.label, c.actual.description] : []),
    ...c.explanation,
    ...c.notes,
    ...(c.reflection ? [c.reflection.prompt, c.reflection.followUp] : []),
    ...c.maskedNames.map((m) => m.masked),
  ];
  return texts.flatMap((x) => [x.en, x.ja]);
}

describe('method comparison data', () => {
  it.each(methodComparisonCases.map((c) => [c.id, c] as const))('%s has a valid shape', (_, c) => {
    expect(c.estimates.length).toBeGreaterThanOrEqual(2);
    expect(new Set(c.estimates.map((e) => e.id)).size).toBe(c.estimates.length);
    const { min, max, step, initial } = c.criterionRange;
    expect(min).toBeLessThan(max);
    expect((initial - min) % step).toBe(0);
    expect(c.sources.length).toBeGreaterThan(0);
  });

  it.each(methodComparisonCases.map((c) => [c.id, c] as const))('%s does not reveal its real name during play', (id, c) => {
    const words = spoilers[id];
    expect(words, `add spoiler words for ${id}`).toBeDefined();
    for (const text of collectPlayTexts(c)) {
      for (const w of words) expect(text, `"${w}" leaks`).not.toContain(w);
    }
  });

  it('has the four mandatory notes in the main case', () => {
    expect(ads.notes).toHaveLength(4);
  });
});
