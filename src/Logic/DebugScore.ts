// Pure grading for Stage 3 (decision memo debugging).

import type { Memo, Question } from '../Types';

/** Tagged questions per sentence id. */
export type Tags = Record<string, Question[]>;

/** Grading outcome for one memo. */
export type DebugResult = {
  hitBugIds: string[];
  partialBugIds: string[]; // right sentence, wrong question (half credit)
  missedBugIds: string[]; // no credit at all
  falsePositives: { sentenceId: string; question: Question }[];
  numerator: number;
  denominator: number;
  score: number; // 0..1
};

/** Grades tags against planted bugs: hit = 1, right sentence but wrong tag = 0.5, extra tags count as false positives. */
export function scoreMemo(memo: Memo, tags: Tags): DebugResult {
  const bugSentences = new Set(memo.bugs.flatMap((b) => b.sentenceIds));
  const hit = new Set<string>();
  const usedTags = new Set<string>(); // "sentence|question" consumed by a hit

  for (const bug of memo.bugs) {
    const sid = bug.sentenceIds.find((s) => tags[s]?.includes(bug.question));
    if (sid) {
      hit.add(bug.id);
      usedTags.add(`${sid}|${bug.question}`);
    }
  }

  // Wrong tags on bug sentences may earn half credit for one unhit bug each.
  const partial = new Set<string>();
  const falsePositives: DebugResult['falsePositives'] = [];
  for (const [sentenceId, qs] of Object.entries(tags)) {
    for (const question of qs) {
      if (usedTags.has(`${sentenceId}|${question}`)) continue;
      // A tag that matches a hit bug's question on another listed sentence is a harmless duplicate.
      const duplicate = memo.bugs.some((b) => hit.has(b.id) && b.question === question && b.sentenceIds.includes(sentenceId));
      if (duplicate) continue;
      if (bugSentences.has(sentenceId)) {
        const target = memo.bugs.find((b) => !hit.has(b.id) && !partial.has(b.id) && b.sentenceIds.includes(sentenceId));
        if (target) {
          partial.add(target.id);
          continue;
        }
      }
      falsePositives.push({ sentenceId, question });
    }
  }

  const missed = memo.bugs.filter((b) => !hit.has(b.id) && !partial.has(b.id)).map((b) => b.id);
  const numerator = hit.size + partial.size * 0.5;
  const denominator = memo.bugs.length + falsePositives.length;
  return {
    hitBugIds: [...hit],
    partialBugIds: [...partial],
    missedBugIds: missed,
    falsePositives,
    numerator,
    denominator,
    score: denominator === 0 ? 0 : numerator / denominator,
  };
}

/** Combined accuracy (0..1) over several memos. */
export function combineScores(results: DebugResult[]): number {
  const n = results.reduce((a, r) => a + r.numerator, 0);
  const d = results.reduce((a, r) => a + r.denominator, 0);
  return d === 0 ? 0 : n / d;
}
