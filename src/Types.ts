// Domain types shared by data, logic, store and views.
import type { LocalizedText } from './I18n/LocalizedText';

/** Which variant won an experiment (`none` = no meaningful difference). */
export type Winner = 'A' | 'B' | 'none';
/** Self-rated confidence, 1 (low) to 3 (high). */
export type Confidence = 1 | 2 | 3;

/** Which picture is drawn for the two variants of a case. */
export type CaseScene = 'adHeadline' | 'adColor' | 'resultCount' | 'newTab' | 'appBanner';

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
  source: string; // citation of the published result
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

/** Whether an answer was known when the decision was made, or simply not on record. */
export type QuestionAvailability = 'decision-time' | 'no-record';

/** One question card of a Stage 3 case. */
export type CaseQuestion = {
  id: string;
  label: LocalizedText; // the question shown on the card
  availability: QuestionAvailability;
  answer: LocalizedText; // shown once the card is opened
  isKey: boolean; // a question that mattered most in this case
  relatedQuestions: Question[]; // the checks it mainly relates to; shown only in the reveal
  revealNote: LocalizedText | null; // extra comment shown in the reveal (used for non-key cards)
  source: string | null; // citation for the answer, if any
};

/** One of the decisions the player can make in a Stage 3 case. */
export type CaseOption = { id: string; label: LocalizedText; feedback: LocalizedText };

/** Something learned only after the decision, with its citation (shown in the reveal). */
export type HindsightFact = { text: LocalizedText; source: string };

/** A stand-in used during play and the real name it hides; listed in the reveal. */
export type MaskedName = { masked: LocalizedText; real: LocalizedText };

/** A real, documented decision replayed with a disguised name in Stage 3. */
export type RealCase = {
  id: string;
  difficulty: 1 | 2 | 3;
  disguisedName: LocalizedText;
  realName: LocalizedText; // shown only in the reveal
  era: LocalizedText;
  memo: LocalizedText;
  decisionPrompt: LocalizedText;
  questions: CaseQuestion[]; // exactly 6
  tickets: number; // how many cards the player may open
  options: CaseOption[]; // exactly 3
  outcome: LocalizedText;
  hindsightFacts: HindsightFact[];
  maskedNames: MaskedName[];
  sources: string[];
};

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
