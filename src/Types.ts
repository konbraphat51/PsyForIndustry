// Domain types shared by data, logic, store and views.
import type { LocalizedText } from './I18n/LocalizedText';

/** Which variant won an experiment (`none` = no meaningful difference). */
export type Winner = 'A' | 'B' | 'none';
/** Self-rated confidence, 1 (low) to 3 (high). */
export type Confidence = 1 | 2 | 3;

/** Which picture is drawn for the two variants of a case. */
export type CaseScene = 'adHeadline' | 'buttonColor' | 'emailSubject' | 'formFields' | 'popup';

/** One case of the Stage 1 prediction game. */
export type Case = {
  id: string;
  title: LocalizedText; // phrased as a question to the player
  context: LocalizedText; // the situation: who tried what, without revealing the result
  scene: CaseScene;
  nameA: LocalizedText; // short name of variant A
  nameB: LocalizedText;
  variantA: LocalizedText; // description
  variantB: LocalizedText;
  metric: LocalizedText; // e.g. "ad revenue"
  winner: Winner;
  effectPct: number; // B relative to A
  story: LocalizedText; // reveal text
  source: string | null; // citation; null if dummy
  verified: boolean; // false = dummy for demo
};

/** A single participant's prediction for a case. */
export type Prediction = {
  winner: Winner;
  effectPct: number;
  confidence: Confidence;
};

/** The four questions to ask of any decision memo. */
export const QUESTIONS = ['comparison', 'target', 'metric', 'trials'] as const;
/** One of the four questions. */
export type Question = (typeof QUESTIONS)[number];

/** A planted flaw: a question the memo fails to answer. */
export type MemoBug = {
  id: string;
  sentenceIds: string[]; // the bug counts as found if the tag is on any of these
  question: Question;
  explanation: LocalizedText;
};

/** One sentence of a memo. */
export type MemoSentence = { id: string; text: LocalizedText };

/** A decision memo with planted bugs (Stage 3). */
export type Memo = {
  id: string;
  title: LocalizedText;
  level: string;
  sentences: MemoSentence[];
  bugs: MemoBug[];
  note: LocalizedText; // extra commentary shown on reveal
};
