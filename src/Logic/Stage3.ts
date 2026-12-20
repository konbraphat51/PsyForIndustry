// Pure rules for Stage 3 (ask, then decide): question tickets and key-question counting. There is no right/wrong grading.

import type { Confidence, RealCase } from '../Types';

/** How many of a case's key questions the player opened. */
export type KeyQuestionCount = { opened: number; total: number };

/** Tickets left after opening `openedIds`; never negative. */
export function countRemainingTickets(realCase: RealCase, openedIds: readonly string[]): number {
  return Math.max(0, realCase.tickets - openedIds.length);
}

/** Whether the card `questionId` exists, is still closed and a ticket is left. */
export function canOpenQuestion(realCase: RealCase, openedIds: readonly string[], questionId: string): boolean {
  const exists = realCase.questions.some((q) => q.id === questionId);
  return exists && !openedIds.includes(questionId) && countRemainingTickets(realCase, openedIds) > 0;
}

/** Returns the opened ids after spending a ticket on `questionId`, or the same ids if that is not allowed. */
export function openQuestion(realCase: RealCase, openedIds: readonly string[], questionId: string): string[] {
  return canOpenQuestion(realCase, openedIds, questionId) ? [...openedIds, questionId] : [...openedIds];
}

/** Counts the key questions among the opened cards, e.g. 2 of 4. */
export function countOpenedKeys(realCase: RealCase, openedIds: readonly string[]): KeyQuestionCount {
  const keys = realCase.questions.filter((q) => q.isKey);
  return { opened: keys.filter((q) => openedIds.includes(q.id)).length, total: keys.length };
}

/** The steps of one case, in order. */
export type Stage3Phase = 'briefing' | 'questions' | 'decision' | 'outcome' | 'reveal';

/** What the player has done in one case. */
export type Stage3Answer = {
  phase: Stage3Phase;
  openedIds: string[];
  decisionId: string | null;
  confidence: Confidence | null;
};

/** A case that has not been started yet. */
export function createStage3Answer(): Stage3Answer {
  return { phase: 'briefing', openedIds: [], decisionId: null, confidence: null };
}
