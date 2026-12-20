// Pure logic of Stage 4: judging estimates against a criterion fixed in advance, and the player's run state.
import type { Locale } from '../I18n/Locale';
import { messagesEn, type MessageKey } from '../I18n/MessagesEn';
import { messagesJa } from '../I18n/MessagesJa';
import type { Estimate, MethodComparisonCase, PredictionBin } from '../Types';

/** Whether an estimate reaches the criterion (`meets`, e.g. continue) or not (`fails`, e.g. stop). */
export type Verdict = 'meets' | 'fails';

/** Judges one estimate: at or above the criterion meets it. */
export function judgeEstimate(value: number, criterion: number): Verdict {
  return value >= criterion ? 'meets' : 'fails';
}

/** Judges every estimate of a case, in reveal order. */
export function judgeAll(c: MethodComparisonCase, criterion: number): Verdict[] {
  return c.estimates.map((e) => judgeEstimate(e.value, criterion));
}

/** True when the verdicts are not all the same, i.e. the measuring method changed the decision. */
export function hasVerdictFlip(verdicts: Verdict[]): boolean {
  return new Set(verdicts).size > 1;
}

/** True when the criterion lies inside the estimate's confidence interval (bounds included). */
export function isInsideInterval(criterion: number, estimate: Estimate): boolean {
  if (estimate.ciLow === undefined || estimate.ciHigh === undefined) return false;
  return criterion >= estimate.ciLow && criterion <= estimate.ciHigh;
}

/** Index of the bin a value falls in: [min, max), the first bin also takes values below it, the last one has no top. */
export function findBinIndex(bins: PredictionBin[], value: number): number {
  const i = bins.findIndex((b) => value >= b.min && (b.max === null || value < b.max));
  if (i >= 0) return i;
  return value < bins[0].min ? 0 : bins.length - 1;
}

/** Ids of the estimates whose bin is nearest to the predicted bin (several on a tie). */
export function findClosestEstimates(c: MethodComparisonCase, predictedBinId: string): string[] {
  const bins = c.predictionBins ?? [];
  const predicted = bins.findIndex((b) => b.id === predictedBinId);
  if (predicted < 0) return [];
  const distances = c.estimates.map((e) => Math.abs(findBinIndex(bins, e.value) - predicted));
  const best = Math.min(...distances);
  return c.estimates.filter((_, i) => distances[i] === best).map((e) => e.id);
}

/** Share (%) of the first count among the two, rounded to one decimal place. */
export function computeTwoPartyShare(votes: number, otherVotes: number): number {
  return Math.round((votes / (votes + otherVotes)) * 1000) / 10;
}

/** Formats a percentage with thousands separators and a true minus sign, e.g. "−63%", "4,173%". */
export function formatPercent(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 1 });
  return `${value < 0 ? '−' : ''}${abs}%`;
}

const catalogs: Record<Locale, Record<MessageKey, string>> = { en: messagesEn, ja: messagesJa };

/** Fills `{name}` placeholders of a message in the given language. */
function fill(lang: Locale, key: MessageKey, params: Record<string, string>): string {
  return catalogs[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => params[name] ?? '');
}

/** Joins quoted method names: "A", "B" and "C" / 「A」「B」と「C」. */
export function joinMethodNames(lang: Locale, names: string[]): string {
  const quoted = names.map((n) => (lang === 'ja' ? `「${n}」` : `"${n}"`));
  if (quoted.length < 2) return quoted.join('');
  const sep = lang === 'ja' ? '、' : ', ';
  const last = lang === 'ja' ? 'と' : ' and ';
  return `${quoted.slice(0, -1).join(sep)}${last}${quoted[quoted.length - 1]}`;
}

/** Builds the comparison message: verdict per method, whether it flipped, and a note when the criterion is inside a CI band. */
export function buildComparisonMessage(c: MethodComparisonCase, criterion: number, lang: Locale): string[] {
  const verdicts = judgeAll(c, criterion);
  const criterionText = `${c.criterionName[lang]} ${formatPercent(criterion)}`;
  const namesOf = (v: Verdict) =>
    joinMethodNames(
      lang,
      c.estimates.filter((_, i) => verdicts[i] === v).map((e) => e.label[lang]),
    );
  const lines = hasVerdictFlip(verdicts) ? [fill(lang, 'stage4.msg.flipped', { criterion: criterionText, meetsMethods: namesOf('meets'), meets: c.verdictLabels.meets[lang], failsMethods: namesOf('fails'), fails: c.verdictLabels.fails[lang] })] : [fill(lang, 'stage4.msg.same', { criterion: criterionText, verdict: c.verdictLabels[verdicts[0]][lang] })];
  if (c.estimates.some((e) => e.showBand && isInsideInterval(criterion, e))) lines.push(fill(lang, 'stage4.msg.insideCi', {}));
  return lines;
}

/** Screens of a Stage 4 case, in order. */
export type Stage4Phase = 'intro' | 'criterion' | 'steps' | 'comparison' | 'explanation' | 'reflection' | 'reveal';

/** The decision recorded when the player pressed "decide with this result". */
export type Stage4Decision = { estimateId: string; verdict: Verdict };

/** One player's run through a Stage 4 case, saved in progress. */
export type Stage4Run = {
  phase: Stage4Phase;
  criterion: number;
  locked: boolean; // once true, criterion and prediction never change
  prediction: string | null; // prediction bin id
  shownCount: number; // estimates revealed so far
  decision: Stage4Decision | null;
  reflection: string;
};

/** Creates a fresh run with the case's initial criterion. */
export function createStage4Run(c: MethodComparisonCase): Stage4Run {
  return { phase: 'intro', criterion: c.criterionRange.initial, locked: false, prediction: null, shownCount: 0, decision: null, reflection: '' };
}

/** Sets the criterion, snapped to the step and clamped to the range; ignored once locked. */
export function setCriterion(c: MethodComparisonCase, run: Stage4Run, value: number): Stage4Run {
  if (run.locked) return run;
  const { min, max, step } = c.criterionRange;
  const snapped = Math.round((value - min) / step) * step + min;
  return { ...run, criterion: Math.min(max, Math.max(min, snapped)) };
}

/** Sets the prediction bin; ignored once locked or for an unknown bin. */
export function setPrediction(c: MethodComparisonCase, run: Stage4Run, binId: string): Stage4Run {
  if (run.locked || !c.predictionBins?.some((b) => b.id === binId)) return run;
  return { ...run, prediction: binId };
}

/** True when the criterion can be fixed (a prediction is required when the case asks for one). */
export function canLockCriterion(c: MethodComparisonCase, run: Stage4Run): boolean {
  return !run.locked && (c.predictionBins === null || run.prediction !== null);
}

/** Fixes the criterion and shows the first estimate. */
export function lockCriterion(c: MethodComparisonCase, run: Stage4Run): Stage4Run {
  if (!canLockCriterion(c, run)) return run;
  return { ...run, locked: true, phase: 'steps', shownCount: 1 };
}

/** Records the decision on the latest shown estimate; only the first decision counts. */
export function decideAtCurrent(c: MethodComparisonCase, run: Stage4Run): Stage4Run {
  if (!run.locked || run.decision || run.shownCount === 0) return run;
  const estimate = c.estimates[run.shownCount - 1];
  return { ...run, decision: { estimateId: estimate.id, verdict: judgeEstimate(estimate.value, run.criterion) } };
}

/** Reveals the next estimate, if any. */
export function showNextEstimate(c: MethodComparisonCase, run: Stage4Run): Stage4Run {
  if (!run.locked || run.shownCount >= c.estimates.length) return run;
  return { ...run, shownCount: run.shownCount + 1 };
}

/** True when every estimate is shown and a decision is recorded, so the comparison may open. */
export function canCompare(c: MethodComparisonCase, run: Stage4Run): boolean {
  return run.decision !== null && run.shownCount === c.estimates.length;
}

/** The phase after `phase` for this case (the reflection is skipped when the case has none). */
export function findNextPhase(c: MethodComparisonCase, phase: Stage4Phase): Stage4Phase {
  const order: Stage4Phase[] = ['intro', 'criterion', 'steps', 'comparison', 'explanation', 'reflection', 'reveal'];
  const next = order[Math.min(order.indexOf(phase) + 1, order.length - 1)];
  return next === 'reflection' && !c.reflection ? 'reveal' : next;
}
